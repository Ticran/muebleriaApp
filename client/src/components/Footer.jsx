import { Link } from "react-router-dom";

function Footer() {
    return (
        <footer className="footer">
            <div className="contenedor">
                <div className="footer-grid">
                    {/* Bloque de marca */}
                    <div className="footer-marca">
                        <Link to="/" className="footer-logo" aria-label="Ir al inicio">
                            <img src="/imagenes/logo.svg" alt="Logo Hermanos Jota" />
                        </Link>

                        <div>
                            <p className="footer-kicker">Mueblería Hermanos Jota</p>
                            <p>Más de 30 años ofreciendo muebles de calidad para cada hogar.</p>
                        </div>
                    </div>

                    {/* Enlaces rápidos del sitio */}
                    <div>
                        <h3>Enlaces</h3>

                        <ul className="footer-lista">
                            <li>
                                {/* Link permite navegar sin recargar toda la aplicación */}
                                <Link to="/">Inicio</Link>
                            </li>

                            <li>
                                <Link to="/productos">Catálogo</Link>
                            </li>

                            <li>
                                <Link to="/contacto">Contacto</Link>
                            </li>
                        </ul>
                    </div>

                    {/* Datos de contacto */}
                    <div className="footer-contacto">
                        <h3>Contacto</h3>

                        <p>
                            <span>Dirección</span>
                            Av. San Juan 2847, C1232AAB
                            <br />
                            Barrio de San Cristóbal
                            <br />
                            Ciudad Autónoma de Buenos Aires
                        </p>

                        <p>
                            <span>Teléfono</span>
                            <a href="tel:+541145678900">+54 11 4567-8900</a>
                        </p>

                        <p>
                            <span>Email</span>
                            <a href="mailto:info@hermanosjota.com.ar">info@hermanosjota.com.ar</a>
                        </p>

                        <p>
                            <span>Horarios</span>
                            Lun a Vie: 10:00 - 19:00
                            <br />
                            Sáb: 10:00 - 14:00
                        </p>
                    </div>

                    {/* Redes sociales */}
                    <div>
                        <h3>Seguinos</h3>

                        <ul className="footer-lista">
                            <li>
                                {/* Enlaces externos: se mantienen con la etiqueta <a> */}
                                <a
                                    href="https://instagram.com/hermanosjota_ba"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Instagram
                                    <span className="footer-dato">@hermanosjota_ba</span>
                                </a>
                            </li>

                            <li>
                                <a
                                    href="https://wa.me/541145678900"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    WhatsApp
                                    <span className="footer-dato">+54 11 4567-8900</span>
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Derechos de autor */}
                <div className="copyright">
                    <p>© 2026 Hermanos Jota. Todos los derechos reservados.</p>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
