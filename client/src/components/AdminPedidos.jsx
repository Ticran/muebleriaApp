import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { actualizarEstadoPedido, obtenerTodosLosPedidos } from "../services/pedidos.js";

// Espejo de la matriz del backend; el servidor vuelve a validar cada cambio.
const TRANSICIONES = {
    pendiente: ["confirmado", "cancelado"],
    confirmado: ["entregado", "cancelado"],
    entregado: [],
    cancelado: []
};

function formatearIdCorto(id) {
    const texto = String(id || "");
    return texto.length > 4 ? `#${texto.slice(-4).toUpperCase()}` : `#${texto}`;
}

function formatearFecha(fecha) {
    if (!fecha) return "-";
    return new Date(fecha).toLocaleString("es-AR");
}

function formatearMonto(monto) {
    return `$${Number(monto).toLocaleString("es-AR")}`;
}

function AdminPedidos() {
    const { token } = useAuth();
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [errorCarga, setErrorCarga] = useState("");
    const [errorAccion, setErrorAccion] = useState("");
    const [mensajeExito, setMensajeExito] = useState("");
    const [actualizandoId, setActualizandoId] = useState(null);
    const [detalleId, setDetalleId] = useState(null);

    useEffect(() => {
        let activo = true;

        async function cargarPedidos() {
            try {
                const datos = await obtenerTodosLosPedidos(token);
                if (activo) {
                    setPedidos(datos);
                    setErrorCarga("");
                }
            } catch (err) {
                if (activo) {
                    setErrorCarga(err.message || "No se pudieron cargar los pedidos.");
                }
            } finally {
                if (activo) {
                    setCargando(false);
                }
            }
        }

        cargarPedidos();

        return () => {
            activo = false;
        };
    }, [token]);

    async function handleCambiarEstado(pedido, estado) {
        const id = String(pedido._id);
        if (actualizandoId) return;

        if (estado === "cancelado") {
            const confirmar = window.confirm(
                `¿Cancelar el pedido ${formatearIdCorto(id)}? Se devolverá el stock de todos sus productos.`
            );
            if (!confirmar) return;
        }

        setActualizandoId(id);
        setErrorAccion("");
        setMensajeExito("");

        try {
            await actualizarEstadoPedido(token, id, estado);
            setMensajeExito(`Pedido ${formatearIdCorto(id)} actualizado a "${estado}".`);

            setCargando(true);
            try {
                const datos = await obtenerTodosLosPedidos(token);
                setPedidos(datos);
                setErrorCarga("");
            } catch (err) {
                setErrorCarga(err.message || "No se pudieron cargar los pedidos.");
            } finally {
                setCargando(false);
            }
        } catch (err) {
            setErrorAccion(err.message || "No se pudo actualizar el pedido.");
        } finally {
            setActualizandoId(null);
        }
    }

    return (
        <section className="admin-panel contenedor">
            <header className="admin-hero">
                <div className="admin-hero-top">
                    <div>
                        <p className="admin-hero-kicker">Gestión de tienda</p>
                        <h1>Pedidos</h1>
                    </div>

                    <Link to="/admin" className="admin-btn-nuevo">
                        Volver a productos
                    </Link>
                </div>
            </header>

            {mensajeExito && (
                <p className="mensaje-exito admin-alerta" role="status">
                    {mensajeExito}
                </p>
            )}

            {errorAccion && (
                <p className="mensaje-error admin-alerta" role="alert">
                    {errorAccion}
                </p>
            )}

            <div className="admin-lista-card">
                <div className="admin-lista-cabecera">
                    <div>
                        <h2>Todos los pedidos</h2>
                        <p className="admin-lista-subtitulo">
                            Historial completo de compras, del más reciente al más antiguo
                        </p>
                    </div>
                </div>

                {cargando ? (
                    <p className="mensaje-carga" role="status">
                        Cargando pedidos...
                    </p>
                ) : errorCarga ? (
                    <p className="mensaje-error" role="alert">
                        {errorCarga}
                    </p>
                ) : pedidos.length === 0 ? (
                    <div className="admin-vacio" role="status">
                        <p>Todavía no hay pedidos registrados.</p>
                    </div>
                ) : (
                    <div className="admin-tabla-wrapper">
                        <table className="admin-tabla">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Cliente</th>
                                    <th>Fecha</th>
                                    <th>Productos</th>
                                    <th>Total</th>
                                    <th>Estado</th>
                                    <th className="admin-col-acciones">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pedidos.map((pedido) => {
                                    const id = String(pedido._id);
                                    const transiciones = TRANSICIONES[pedido.estado] || [];
                                    const estaActualizando = actualizandoId === id;
                                    const abierto = detalleId === id;

                                    return (
                                        <FragmentPedido
                                            key={id}
                                            pedido={pedido}
                                            id={id}
                                            transiciones={transiciones}
                                            estaActualizando={estaActualizando}
                                            abierto={abierto}
                                            onToggleDetalle={() =>
                                                setDetalleId(abierto ? null : id)
                                            }
                                            onCambiarEstado={handleCambiarEstado}
                                        />
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </section>
    );
}

function FragmentPedido({
    pedido,
    id,
    transiciones,
    estaActualizando,
    abierto,
    onToggleDetalle,
    onCambiarEstado
}) {
    return (
        <>
            <tr>
                <td data-label="ID" className="admin-id" title={id}>
                    {formatearIdCorto(id)}
                </td>

                <td data-label="Cliente">
                    <strong className="admin-producto-nombre">
                        {pedido.usuario?.nombre || "Cliente no disponible"}
                    </strong>
                    <span className="admin-cliente-email">{pedido.usuario?.email || "-"}</span>
                </td>

                <td data-label="Fecha">{formatearFecha(pedido.createdAt)}</td>

                <td data-label="Productos">
                    {pedido.productos.map((item) => `${item.nombre} x${item.cantidad}`).join(", ")}
                </td>

                <td data-label="Total" className="admin-precio">
                    {formatearMonto(pedido.total)}
                </td>

                <td data-label="Estado">
                    <span className={`admin-badge-estado estado-${pedido.estado}`}>
                        {pedido.estado}
                    </span>
                </td>

                <td data-label="Acciones" className="admin-col-acciones">
                    <div className="admin-acciones">
                        <button
                            type="button"
                            className="admin-btn-accion admin-btn-ver"
                            onClick={onToggleDetalle}
                        >
                            {abierto ? "Ocultar detalle" : "Ver detalle"}
                        </button>

                        {transiciones.includes("confirmado") && (
                            <button
                                type="button"
                                className="admin-btn-accion admin-btn-editar"
                                disabled={estaActualizando}
                                onClick={() => onCambiarEstado(pedido, "confirmado")}
                            >
                                Confirmar
                            </button>
                        )}

                        {transiciones.includes("entregado") && (
                            <button
                                type="button"
                                className="admin-btn-accion admin-btn-editar"
                                disabled={estaActualizando}
                                onClick={() => onCambiarEstado(pedido, "entregado")}
                            >
                                Entregar
                            </button>
                        )}

                        {transiciones.includes("cancelado") && (
                            <button
                                type="button"
                                className="admin-btn-accion admin-btn-eliminar"
                                disabled={estaActualizando}
                                onClick={() => onCambiarEstado(pedido, "cancelado")}
                            >
                                {estaActualizando ? "..." : "Cancelar"}
                            </button>
                        )}
                    </div>
                </td>
            </tr>

            {abierto && (
                <tr className="admin-detalle-fila">
                    <td colSpan="7">
                        <div className="admin-detalle-contenido">
                            <p>
                                <strong>Pedido:</strong> {id}
                            </p>
                            <p>
                                <strong>Cliente:</strong>{" "}
                                {pedido.usuario?.nombre || "Cliente no disponible"} (
                                {pedido.usuario?.email || "-"})
                            </p>
                            <p>
                                <strong>Fecha:</strong> {formatearFecha(pedido.createdAt)}
                            </p>
                            <p>
                                <strong>Estado:</strong> {pedido.estado}
                            </p>

                            <ul className="admin-detalle-productos">
                                {pedido.productos.map((item, indice) => (
                                    <li key={`${item.producto}-${indice}`}>
                                        {item.nombre} — Cantidad: {item.cantidad} — Precio unitario:{" "}
                                        {formatearMonto(item.precioUnitario)}
                                    </li>
                                ))}
                            </ul>

                            <p className="admin-precio">
                                <strong>Total:</strong> {formatearMonto(pedido.total)}
                            </p>
                        </div>
                    </td>
                </tr>
            )}
        </>
    );
}

export default AdminPedidos;
