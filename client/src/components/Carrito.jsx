import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/useCart";
import { useAuth } from "../context/AuthContext.js";

function resolverImagen(producto) {
    const ruta = producto.imagenUrl ?? producto.imagen ?? "";
    if (!ruta) return "/imagenes/logo.svg";
    if (ruta.startsWith("http://") || ruta.startsWith("https://") || ruta.startsWith("/")) {
        return ruta;
    }
    return `/${ruta}`;
}

function Carrito() {
    const { carrito, eliminarDelCarrito, comprarProducto, comprando } = useCart();
    const { usuario } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mensaje, setMensaje] = useState(null);

    // Calculamos el total de la compra
    const total = carrito.reduce(
        (acumulado, producto) => acumulado + producto.precio * producto.cantidad,
        0
    );

    async function manejarCompra(producto) {
        setMensaje(null);

        if (!usuario) {
            setMensaje({
                tipo: "error",
                texto: "Iniciá sesión para finalizar la compra."
            });
            navigate("/login", { state: { from: location } });
            return;
        }

        try {
            const pedido = await comprarProducto(producto);
            setMensaje({
                tipo: "exito",
                texto: `Pedido ${pedido._id} registrado correctamente.`
            });
        } catch (err) {
            setMensaje({
                tipo: "error",
                texto: err.message || "No se pudo registrar el pedido."
            });
        }
    }

    const mensajeVisible = mensaje ? (
        <p
            className={`mensaje-${mensaje.tipo}`}
            role={mensaje.tipo === "error" ? "alert" : "status"}
        >
            {mensaje.texto}
        </p>
    ) : null;

    const indicadorCarga = comprando ? (
        <p className="mensaje-carga" role="status">
            Procesando compra...
        </p>
    ) : null;

    // Si el carrito está vacío
    if (carrito.length === 0) {
        return (
            <section className="carrito-pagina">
                <h1>Mi carrito</h1>

                {mensajeVisible}
                {indicadorCarga}

                <div className="carrito-vacio">
                    <p>Tu carrito está vacío.</p>
                    <p>Agregá algún mueble para verlo acá.</p>
                </div>
            </section>
        );
    }

    return (
        <section className="carrito-pagina">
            <h1>Mi carrito</h1>

            {mensajeVisible}
            {indicadorCarga}

            <div className="carrito-contenido">
                <div className="carrito-productos">
                    {carrito.map((producto) => (
                        <article className="carrito-producto" key={producto._id}>
                            <img src={resolverImagen(producto)} alt={producto.nombre} loading="lazy" />

                            <div className="carrito-producto-info">
                                <h2>{producto.nombre}</h2>

                                <p className="carrito-precio">
                                    ${producto.precio.toLocaleString("es-AR")}
                                </p>

                                <p>Cantidad: {producto.cantidad}</p>

                                <p>
                                    Subtotal: $
                                    {(producto.precio * producto.cantidad).toLocaleString("es-AR")}
                                </p>

                                <div className="carrito-acciones">
                                    <button
                                        className="btn-comprar"
                                        onClick={() => manejarCompra(producto)}
                                        disabled={comprando}
                                    >
                                        Comprar
                                    </button>

                                    <button
                                        className="btn-eliminar"
                                        onClick={() =>
                                            eliminarDelCarrito(producto._id ?? producto.id)
                                        }
                                        disabled={comprando}
                                    >
                                        Eliminar del carrito
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                <aside className="carrito-resumen">
                    <h2>Resumen de compra</h2>

                    <p>
                        Productos:{" "}
                        {carrito.reduce((total, producto) => total + producto.cantidad, 0)}
                    </p>

                    <p className="carrito-total">Total: ${total.toLocaleString("es-AR")}</p>

                    <button
                        className="btn-comprar-todo"
                        onClick={() => manejarCompra(null)}
                        disabled={comprando}
                    >
                        Comprar todo
                    </button>
                </aside>
            </div>
        </section>
    );
}

export default Carrito;
