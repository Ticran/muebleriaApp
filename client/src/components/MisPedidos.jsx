import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { obtenerMisPedidos } from "../services/pedidos.js";

function formatearFecha(fecha) {
    if (!fecha) return "-";
    return new Date(fecha).toLocaleString("es-AR");
}

function formatearMonto(monto) {
    return `$${Number(monto).toLocaleString("es-AR")}`;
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
            <div className="perfil-card">
                <p className="admin-kicker">Mi cuenta</p>

                <div className="perfil-cabecera">
                    <h1 id="mis-pedidos-titulo">Mis pedidos</h1>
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
                            <article className="carrito-producto" key={pedido._id}>
                                <div className="carrito-producto-info">
                                    <h2>Pedido {pedido._id}</h2>

                                    <p>Fecha: {formatearFecha(pedido.createdAt)}</p>
                                    <p>Estado: {pedido.estado}</p>

                                    <ul>
                                        {pedido.productos.map((item, indice) => (
                                            <li key={`${item.producto}-${indice}`}>
                                                {item.nombre} — Cantidad: {item.cantidad} — Precio
                                                unitario: {formatearMonto(item.precioUnitario)}
                                            </li>
                                        ))}
                                    </ul>

                                    <p className="carrito-total">
                                        Total: {formatearMonto(pedido.total)}
                                    </p>
                                </div>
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
