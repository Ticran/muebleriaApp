import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { obtenerMisPedidos } from "../services/pedidos.js";

function formatearFecha(fecha) {
    if (!fecha) return "-";
    return new Date(fecha).toLocaleString("es-AR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatearMonto(monto) {
    return `$${Number(monto || 0).toLocaleString("es-AR")}`;
}

function formatearIdCorto(id) {
    const texto = String(id || "");
    return texto.length > 4 ? `#${texto.slice(-4).toUpperCase()}` : `#${texto}`;
}

function MisPedidos() {
    const { token } = useAuth();
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let activo = true;

        async function cargarPedidos() {
            setCargando(true);
            setError(null);

            try {
                const datos = await obtenerMisPedidos(token);
                if (activo) {
                    setPedidos(datos);
                }
            } catch (err) {
                if (activo) {
                    setError(err.message || "No se pudieron cargar tus pedidos.");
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

    return (
        <section className="perfil-pagina contenedor" aria-labelledby="mis-pedidos-titulo">
            <div className="perfil-card perfil-card-amplia">
                <p className="admin-kicker">Mi cuenta</p>

                <div className="perfil-cabecera">
                    <h1 id="mis-pedidos-titulo">Mis pedidos</h1>
                    {!cargando && !error && pedidos.length > 0 && (
                        <span className="mis-pedidos-contador">
                            {pedidos.length} {pedidos.length === 1 ? "compra" : "compras"}
                        </span>
                    )}
                </div>

                {cargando && (
                    <p className="mensaje-carga" role="status">
                        Cargando pedidos...
                    </p>
                )}

                {!cargando && error && (
                    <p className="mensaje-error" role="alert">
                        {error}
                    </p>
                )}

                {!cargando && !error && pedidos.length === 0 && (
                    <div className="carrito-vacio mis-pedidos-vacio" role="status">
                        <p>Todavía no registraste ningún pedido.</p>
                        <p>Cuando hagas una compra, vas a poder consultarla acá.</p>
                    </div>
                )}

                {!cargando && !error && pedidos.length > 0 && (
                    <div className="mis-pedidos-lista">
                        {pedidos.map((pedido) => (
                            <article className="pedido-card" key={pedido._id}>
                                <header className="pedido-card-cabecera">
                                    <div>
                                        <h2 className="pedido-card-titulo" title={pedido._id}>
                                            Pedido {formatearIdCorto(pedido._id)}
                                        </h2>
                                        <p className="pedido-card-fecha">
                                            {formatearFecha(pedido.createdAt)}
                                        </p>
                                    </div>

                                    <span
                                        className={`admin-badge-estado estado-${pedido.estado || "pendiente"}`}
                                    >
                                        {pedido.estado || "pendiente"}
                                    </span>
                                </header>

                                <ul className="pedido-card-items">
                                    {pedido.productos.map((item, indice) => {
                                        const subtotal =
                                            Number(item.cantidad || 0) *
                                            Number(item.precioUnitario || 0);

                                        return (
                                            <li
                                                className="pedido-card-item"
                                                key={`${item.producto}-${indice}`}
                                            >
                                                <div className="pedido-item-detalle">
                                                    <strong>{item.nombre}</strong>
                                                    <span>
                                                        {item.cantidad}{" "}
                                                        {item.cantidad === 1
                                                            ? "unidad"
                                                            : "unidades"}{" "}
                                                        × {formatearMonto(item.precioUnitario)}
                                                    </span>
                                                </div>
                                                <span className="pedido-item-subtotal">
                                                    {formatearMonto(subtotal)}
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>

                                <footer className="pedido-card-pie">
                                    <span>Total del pedido</span>
                                    <strong>{formatearMonto(pedido.total)}</strong>
                                </footer>
                            </article>
                        ))}
                    </div>
                )}

                <div className="perfil-acciones">
                    <Link to="/perfil" className="btn-volver">
                        Volver a mi perfil
                    </Link>
                    <Link to="/productos" className="btn-volver">
                        Ir al catálogo
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default MisPedidos;
