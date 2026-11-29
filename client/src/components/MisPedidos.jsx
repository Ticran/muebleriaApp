import { Link } from "react-router-dom";

function MisPedidos() {
    return (
        <section className="perfil-pagina contenedor" aria-labelledby="mis-pedidos-titulo">
            <div className="perfil-card">
                <p className="admin-kicker">Mi cuenta</p>

                <div className="perfil-cabecera">
                    <h1 id="mis-pedidos-titulo">Mis pedidos</h1>
                </div>

                <div className="carrito-vacio mis-pedidos-vacio" role="status">
                    <p>El historial de pedidos todavía no está disponible.</p>
                    <p>Cuando esté listo, vas a poder consultar acá tus compras.</p>
                </div>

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
