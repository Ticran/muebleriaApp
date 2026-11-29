// routes/pedidos.js
// Proceso de compra: creación de pedidos y consulta del historial del usuario.
const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Product = require("../models/Product");
const Pedido = require("../models/Pedido");
const { verificarToken, soloAdmin } = require("../middleware/auth");

function errorDeValidacion(mensaje) {
    const error = new Error(mensaje);
    error.status = 400;
    return error;
}

function errorConEstado(mensaje, status) {
    const error = new Error(mensaje);
    error.status = status;
    return error;
}

// Los estados terminales no tienen transiciones salientes.
const TRANSICIONES_PERMITIDAS = {
    pendiente: ["confirmado", "cancelado"],
    confirmado: ["entregado", "cancelado"],
    entregado: [],
    cancelado: []
};

function validarIdPedido(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw errorDeValidacion(`ID de pedido inválido: ${String(id)}.`);
    }
    return String(id);
}

function validarEstado(estado) {
    if (!Object.keys(TRANSICIONES_PERMITIDAS).includes(estado)) {
        throw errorDeValidacion(`Estado inválido: ${String(estado)}.`);
    }
    return estado;
}

// Acepta [{ producto: "<id>", cantidad: n }]. Los ids repetidos se suman
// para no descontar dos veces el mismo producto dentro de un pedido.
function normalizarProductos(productos) {
    if (!Array.isArray(productos) || productos.length === 0) {
        throw errorDeValidacion("Debe enviar al menos un producto.");
    }

    const cantidades = new Map();

    for (const item of productos) {
        const id = item?.producto ?? item?.productoId ?? item?._id ?? item?.id;
        const cantidad = Number(item?.cantidad);

        if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
            throw errorDeValidacion(`ID de producto inválido: ${String(id)}.`);
        }
        if (!Number.isInteger(cantidad) || cantidad < 1) {
            throw errorDeValidacion(`Cantidad inválida para el producto ${id}.`);
        }

        cantidades.set(id, (cantidades.get(id) || 0) + cantidad);
    }

    return [...cantidades.entries()].map(([id, cantidad]) => ({ id, cantidad }));
}

// Consulta los productos reales, valida existencia y stock y calcula el total.
// Los precios nunca se toman del frontend.
async function prepararCompra(items, session) {
    const productos = await Product.find({ _id: { $in: items.map((item) => item.id) } })
        .select("nombre precio stock")
        .session(session ?? null);

    const porId = new Map(productos.map((producto) => [String(producto._id), producto]));
    const detalle = [];
    let total = 0;

    for (const item of items) {
        const producto = porId.get(item.id);

        if (!producto) {
            throw errorDeValidacion(`No existe el producto con ID ${item.id}.`);
        }
        if (producto.stock < item.cantidad) {
            throw errorDeValidacion(
                `Stock insuficiente para "${producto.nombre}": hay ${producto.stock} disponibles y se solicitaron ${item.cantidad}.`
            );
        }

        detalle.push({
            producto: producto._id,
            nombre: producto.nombre,
            cantidad: item.cantidad,
            precioUnitario: producto.precio
        });
        total += producto.precio * item.cantidad;
    }

    return { detalle, total };
}

let transaccionesDisponibles;

// Se detecta una sola vez. Replica set / mongos permiten transacciones;
// en un standalone se usa la estrategia condicional con reversión.
async function usarTransacciones() {
    if (transaccionesDisponibles !== undefined) {
        return transaccionesDisponibles;
    }

    const session = await mongoose.startSession();
    try {
        await Product.findOne().select("_id").session(session);
        transaccionesDisponibles = true;
    } catch {
        transaccionesDisponibles = false;
    } finally {
        await session.endSession();
    }

    return transaccionesDisponibles;
}

function datosPedido(idUsuario, detalle, total) {
    return {
        usuario: idUsuario,
        productos: detalle,
        total,
        estado: "pendiente"
    };
}

async function descontarStock(items, session) {
    for (const item of items) {
        const resultado = await Product.updateOne(
            { _id: item.producto, stock: { $gte: item.cantidad } },
            { $inc: { stock: -item.cantidad } },
            { session }
        );

        if (resultado.matchedCount !== 1) {
            throw errorDeValidacion(
                `Stock insuficiente para "${item.nombre}" al descontar el pedido.`
            );
        }
    }
}

async function crearPedidoTransaccional(items, idUsuario) {
    const session = await mongoose.startSession();

    try {
        let pedidoCreado;

        await session.withTransaction(async () => {
            const { detalle, total } = await prepararCompra(items, session);
            await descontarStock(detalle, session);
            [pedidoCreado] = await Pedido.create([datosPedido(idUsuario, detalle, total)], {
                session
            });
        });

        return pedidoCreado;
    } finally {
        await session.endSession();
    }
}

// Sin transacciones, se serializan las compras del proceso para que la
// reversión no pueda devolver stock descontado por otra compra simultánea.
let colaCompras = Promise.resolve();

function serializar(tarea) {
    const resultado = colaCompras.then(tarea, tarea);
    colaCompras = resultado.then(
        () => undefined,
        () => undefined
    );
    return resultado;
}

async function crearPedidoSinTransaccion(items, idUsuario) {
    return serializar(async () => {
        const { detalle, total } = await prepararCompra(items);
        const descontados = [];

        try {
            for (const item of detalle) {
                await descontarStock([item], null);
                descontados.push(item);
            }

            return await Pedido.create(datosPedido(idUsuario, detalle, total));
        } catch (error) {
            for (const item of descontados.reverse()) {
                await Product.updateOne({ _id: item.producto }, { $inc: { stock: item.cantidad } });
            }
            throw error;
        }
    });
}

// Cambia el estado de un pedido. Las actualizaciones son condicionales al
// estado leído, para que una modificación simultánea no se sobrescriba.
async function cambiarEstadoPedido(id, nuevoEstado) {
    if (!(await usarTransacciones())) {
        throw errorConEstado(
            "La operación requiere transacciones y el servidor no las soporta.",
            500
        );
    }

    const session = await mongoose.startSession();

    try {
        let pedidoActualizado;

        await session.withTransaction(async () => {
            const pedido = await Pedido.findById(id).session(session);
            if (!pedido) {
                throw errorConEstado("Pedido no encontrado.", 404);
            }

            if (!TRANSICIONES_PERMITIDAS[pedido.estado].includes(nuevoEstado)) {
                throw errorConEstado(
                    `No se puede cambiar el estado de "${pedido.estado}" a "${nuevoEstado}".`,
                    409
                );
            }

            pedidoActualizado = await Pedido.findOneAndUpdate(
                { _id: id, estado: pedido.estado },
                { $set: { estado: nuevoEstado } },
                { session, returnDocument: "after", runValidators: true }
            );

            if (!pedidoActualizado) {
                throw errorConEstado(
                    "El pedido fue modificado por otra operación. Reintentá.",
                    409
                );
            }

            // Solo la cancelación devuelve stock. Se verifica cada producto
            // antes de confirmar; si falla uno, la transacción revierte todo.
            if (nuevoEstado === "cancelado") {
                for (const item of pedido.productos) {
                    const resultado = await Product.updateOne(
                        { _id: item.producto },
                        { $inc: { stock: item.cantidad } },
                        { session }
                    );

                    if (resultado.matchedCount !== 1) {
                        throw errorConEstado(
                            `No se puede cancelar: el producto "${item.nombre}" ya no existe.`,
                            404
                        );
                    }
                }
            }
        });

        return pedidoActualizado;
    } finally {
        await session.endSession();
    }
}

// GET /api/pedidos (solo administradores)
router.get("/", verificarToken, soloAdmin, async (req, res) => {
    const pedidos = await Pedido.find().populate("usuario", "nombre email").sort({ createdAt: -1 });

    res.json(pedidos);
});

// POST /api/pedidos
router.post("/", verificarToken, async (req, res) => {
    const items = normalizarProductos(req.body?.productos);
    const pedido = (await usarTransacciones())
        ? await crearPedidoTransaccional(items, req.usuario.id)
        : await crearPedidoSinTransaccion(items, req.usuario.id);

    res.status(201).json(pedido);
});

// GET /api/pedidos/mis-pedidos
router.get("/mis-pedidos", verificarToken, async (req, res) => {
    const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({ createdAt: -1 });
    res.json(pedidos);
});

// PATCH /api/pedidos/:id/estado (solo administradores)
router.patch("/:id/estado", verificarToken, soloAdmin, async (req, res) => {
    const id = validarIdPedido(req.params.id);
    const estado = validarEstado(req.body?.estado);
    const pedido = await cambiarEstadoPedido(id, estado);

    res.json(pedido);
});

module.exports = router;
