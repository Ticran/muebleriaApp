import { useState } from "react";
import ProductCard from "./ProductCard";

function ProductList({ productos }) {
    const [busqueda, setBusqueda] = useState("");

    // Filtramos en tiempo real según lo que escribe el usuario
    const productosFiltrados = productos.filter((producto) =>
        producto.nombre.toLowerCase().includes(busqueda.toLowerCase())
    );

    return (
        <section className="catalogo">
            <header className="catalogo-cabecera">
                <p className="seccion-kicker">Nuestra colección</p>
                <h1>Catálogo</h1>
                <p className="catalogo-intro">
                    Muebles pensados para trascender el tiempo y acompañar tu vida.
                </p>
            </header>

            <div className="catalogo-herramientas">
                {/* Buscador en tiempo real */}
                <div className="buscador">
                    <label htmlFor="buscador">Buscar producto:</label>

                    <input
                        type="text"
                        id="buscador"
                        placeholder="Escribí el nombre de un producto"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>

                <p className="resultados-contador" role="status">
                    {productosFiltrados.length}{" "}
                    {productosFiltrados.length === 1 ? "producto" : "productos"}
                </p>
            </div>

            {/* Mostramos los resultados */}
            {productosFiltrados.length === 0 ? (
                <div className="catalogo-vacio">
                    <p>No se encontraron productos que coincidan con la búsqueda.</p>
                    <button type="button" className="btn-volver" onClick={() => setBusqueda("")}>
                        Limpiar búsqueda
                    </button>
                </div>
            ) : (
                <div className="productos-grid">
                    {productosFiltrados.map((producto) => (
                        <ProductCard key={producto._id} producto={producto} />
                    ))}
                </div>
            )}
        </section>
    );
}

export default ProductList;
