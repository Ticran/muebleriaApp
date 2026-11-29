import { useNavigate } from "react-router-dom";

function ProductCard({ producto }) {
    const navigate = useNavigate();
    const rutaImagen = producto.imagenUrl ?? producto.imagen ?? "";
    const srcImagen =
        rutaImagen.startsWith("http://") ||
        rutaImagen.startsWith("https://") ||
        rutaImagen.startsWith("/")
            ? rutaImagen
            : `/${rutaImagen}`;

    return (
        <article className="product-card">
            {/* Imagen del producto */}
            <div className="product-card-imagen">
                <img src={srcImagen} alt={producto.nombre} loading="lazy" />
            </div>

            {/* Nombre y precio del producto */}
            <div className="product-card-cuerpo">
                {producto.categoria?.nombre && (
                    <p className="product-card-categoria">{producto.categoria.nombre}</p>
                )}

                <h3>{producto.nombre}</h3>

                <p className="precio">${producto.precio.toLocaleString("es-AR")}</p>
            </div>

            {/* Acciones disponibles para cada producto */}
            <div className="acciones-card">
                <button type="button" onClick={() => navigate(`/productos/${producto._id}`)}>
                    Ver Detalle
                </button>
            </div>
        </article>
    );
}

export default ProductCard;
