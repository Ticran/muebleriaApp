import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";

function ProductDetail({ producto, onAgregar, onEliminar }) {
    const navigate = useNavigate();
    const { usuario } = useAuth();

    const esAdmin = usuario?.rol === "admin";

    const idProducto = producto.id ?? producto._id;
    const rutaImagen = producto.imagenUrl ?? producto.imagen ?? "";
    const stock = Number(producto.stock) || 0;
    const claseStock = stock > 3 ? "dot-ok" : stock > 0 ? "dot-bajo" : "dot-agotado";

    const srcImagen =
        rutaImagen.startsWith("http://") ||
        rutaImagen.startsWith("https://") ||
        rutaImagen.startsWith("/")
            ? rutaImagen
            : `/${rutaImagen}`;

    return (
        <>
            <nav className="migas contenedor" aria-label="Ruta de navegación">
                <Link to="/">Inicio</Link>
                <span aria-hidden="true">/</span>
                <Link to="/productos">Catálogo</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{producto.nombre}</span>
            </nav>

            <section className="producto-detalle">
                <div className="detalle-imagen">
                    <img src={srcImagen} alt={producto.nombre} />
                </div>

                <div className="detalle-info">
                    <p className="detalle-categoria">MUEBLES HERMANOS JOTA</p>

                    <h1>{producto.nombre}</h1>

                    {producto.descripcion && (
                        <p className="detalle-descripcion">{producto.descripcion}</p>
                    )}

                    <p className="detalle-precio">${producto.precio.toLocaleString("es-AR")}</p>

                    <p className="detalle-stock">
                        <span className={`admin-dot ${claseStock}`} aria-hidden="true"></span>
                        Stock disponible: {producto.stock}
                    </p>

                    <div className="detalle-botones">
                        {!esAdmin && (
                            <button className="btn-comprar" onClick={() => onAgregar(producto)}>
                                Agregar al carrito
                            </button>
                        )}

                        <button
                            className="btn-volver"
                            onClick={() => navigate(esAdmin ? "/admin" : "/productos")}
                        >
                            {esAdmin ? "Volver al panel" : "Volver al catálogo"}
                        </button>

                        {esAdmin && (
                            <>
                                <button
                                    className="btn-volver"
                                    disabled={!idProducto}
                                    onClick={() =>
                                        idProducto &&
                                        navigate(
                                            `/admin/editar-producto/${encodeURIComponent(String(idProducto))}`
                                        )
                                    }
                                >
                                    Editar producto
                                </button>

                                <button
                                    className="btn-eliminar"
                                    disabled={!idProducto}
                                    onClick={() => {
                                        if (!idProducto) return;

                                        const confirmar = window.confirm(
                                            "¿Estás seguro de que deseas eliminar este producto?"
                                        );

                                        if (confirmar) {
                                            onEliminar(idProducto);
                                        }
                                    }}
                                >
                                    Eliminar
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </section>
        </>
    );
}

export default ProductDetail;
