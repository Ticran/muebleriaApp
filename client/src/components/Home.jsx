import ProductCard from "./ProductCard";
import { Link, useNavigate } from "react-router-dom";

const BENEFICIOS = [
    { icono: "/imagenes/calidad.png", titulo: "Calidad" },
    { icono: "/imagenes/diseño.png", titulo: "Diseño" },
    { icono: "/imagenes/envio.png", titulo: "Envíos" },
    { icono: "/imagenes/financiacion.png", titulo: "Financiación" }
];

function Home({ productos, cargando = false, error = null }) {
    // Hook de React Router para navegar entre las distintas rutas
    const navigate = useNavigate();

    // Tomamos los primeros 6 productos para la sección de destacados
    const productosDestacados = productos.slice(0, 6);

    return (
        <>
            {/* Sección Hero de presentación */}
            <section className="hero">
                <div className="hero-contenedor contenedor">
                    <div className="hero-contenido">
                        <p className="hero-eyebrow">Mueblería Hermanos Jota</p>

                        <h1>El redescubrimiento de un arte noble</h1>

                        <p className="hero-texto">
                            Creamos muebles pensados para trascender el tiempo y acompañar tu vida.
                            Piezas únicas que combinan diseño consciente, manos expertas y materiales
                            nobles.
                        </p>

                        <div className="hero-acciones">
                            <button className="btn" onClick={() => navigate("/productos")}>
                                Ver Catálogo
                            </button>
                        </div>
                    </div>

                    <figure className="hero-imagen">
                        <img src="/imagenes/header3.jpeg" alt="Muebles Hermanos Jota" />
                        <figcaption>Diseño consciente · Materiales nobles</figcaption>
                    </figure>
                </div>
            </section>

            {/* Franja de beneficios de la marca */}
            <section className="beneficios" aria-label="Nuestro compromiso">
                <div className="contenedor beneficios-grid">
                    {BENEFICIOS.map((beneficio) => (
                        <div className="beneficio" key={beneficio.titulo}>
                            <img src={beneficio.icono} alt="" aria-hidden="true" />
                            <h2>{beneficio.titulo}</h2>
                        </div>
                    ))}
                </div>
            </section>

            {/* Sección de productos destacados */}
            <section id="productos-destacados" className="contenedor">
                <div className="seccion-cabecera">
                    <div>
                        <p className="seccion-kicker">Selección de la casa</p>
                        <h2>Productos destacados</h2>
                    </div>

                    <Link to="/productos" className="enlace-catalogo">
                        Ver todo el catálogo <span aria-hidden="true">→</span>
                    </Link>
                </div>

                {cargando ? (
                    <p className="mensaje-carga">Cargando productos...</p>
                ) : error ? (
                    <p className="mensaje-error">{error}</p>
                ) : (
                    <div className="productos-grid">
                        {productosDestacados.map((producto) => (
                            <ProductCard key={producto._id} producto={producto} />
                        ))}
                    </div>
                )}
            </section>
        </>
    );
}

export default Home;
