import { useEffect, useRef, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { useCart } from "../context/useCart";

function Navbar() {
    // Estado del menú mobile (hamburguesa) y del desplegable "Mi cuenta"
    const { cantidadCarrito } = useCart();
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [cuentaAbierta, setCuentaAbierta] = useState(false);
    const { usuario, cerrarSesion } = useAuth();
    const navigate = useNavigate();
    const headerRef = useRef(null);
    const cuentaRef = useRef(null);

    const esAdmin = usuario?.rol === "admin";

    // El historial del navegador también cierra los desplegables.
    useEffect(() => {
        function handlePopState() {
            setMenuAbierto(false);
            setCuentaAbierta(false);
        }

        window.addEventListener("popstate", handlePopState);

        return () => {
            window.removeEventListener("popstate", handlePopState);
        };
    }, []);

    // Cierre con Escape o al tocar fuera (menú móvil y menú de cuenta).
    useEffect(() => {
        if (!menuAbierto && !cuentaAbierta) {
            return undefined;
        }

        function handleKeyDown(evento) {
            if (evento.key === "Escape") {
                setMenuAbierto(false);
                setCuentaAbierta(false);
            }
        }

        function handlePointerDown(evento) {
            if (cuentaAbierta && cuentaRef.current && !cuentaRef.current.contains(evento.target)) {
                setCuentaAbierta(false);
            }

            if (menuAbierto && headerRef.current && !headerRef.current.contains(evento.target)) {
                setMenuAbierto(false);
            }
        }

        document.addEventListener("keydown", handleKeyDown);
        document.addEventListener("pointerdown", handlePointerDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("pointerdown", handlePointerDown);
        };
    }, [menuAbierto, cuentaAbierta]);

    function handleCerrarSesion() {
        cerrarSesion();
        setMenuAbierto(false);
        setCuentaAbierta(false);
        navigate("/login", { replace: true });
    }

    function cerrarMenus() {
        setMenuAbierto(false);
        setCuentaAbierta(false);
    }

    const claseEnlace = ({ isActive }) => (isActive ? "activo" : undefined);

    const iconoCuenta = (
        <svg className="cuenta-icono" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <circle cx="10" cy="7" r="3.2" />
            <path d="M4 17c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" />
        </svg>
    );

    return (
        <header className="header" ref={headerRef}>
            <div className="contenedor">
                <div className="marca">
                    <NavLink to={esAdmin ? "/admin" : "/"} className="logo" onClick={cerrarMenus}>
                        <img src="/imagenes/logo.svg" alt="Logo Hermanos Jota" />
                    </NavLink>

                    <div className="nombre-marca">
                        <h2>Hermanos Jota</h2>
                        <span>{esAdmin ? "Administración" : "Mueblería"}</span>
                    </div>
                </div>

                <nav className={`menu${menuAbierto ? " menu-abierto" : ""}`} id="menu-principal">
                    <ul>
                        <li>
                            <NavLink to="/" end className={claseEnlace} onClick={cerrarMenus}>
                                Inicio
                            </NavLink>
                        </li>

                        {esAdmin && (
                            <>
                                <li>
                                    <NavLink
                                        to="/admin"
                                        className={claseEnlace}
                                        onClick={cerrarMenus}
                                    >
                                        Panel
                                    </NavLink>
                                </li>
                                <li>
                                    <NavLink
                                        to="/admin/pedidos"
                                        className={claseEnlace}
                                        onClick={cerrarMenus}
                                    >
                                        Pedidos
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {!esAdmin && (
                            <>
                                <li>
                                    <NavLink
                                        to="/productos"
                                        className={claseEnlace}
                                        onClick={cerrarMenus}
                                    >
                                        Catálogo
                                    </NavLink>
                                </li>

                                <li>
                                    <NavLink
                                        to="/contacto"
                                        className={claseEnlace}
                                        onClick={cerrarMenus}
                                    >
                                        Contacto
                                    </NavLink>
                                </li>
                            </>
                        )}

                        {/* Único acceso a la cuenta: va directo a login si no hay sesión */}
                        <li className="cuenta" ref={cuentaRef}>
                            {!usuario ? (
                                <NavLink
                                    to="/login"
                                    className="cuenta-toggle cuenta-toggle-enlace"
                                    aria-label="Mi cuenta: iniciar sesión"
                                    onClick={cerrarMenus}
                                >
                                    {iconoCuenta}
                                    <span>Mi cuenta</span>
                                </NavLink>
                            ) : (
                                <button
                                    type="button"
                                    className="cuenta-toggle"
                                    aria-label={
                                        cuentaAbierta
                                            ? "Cerrar menú de mi cuenta"
                                            : "Abrir menú de mi cuenta"
                                    }
                                    aria-expanded={cuentaAbierta}
                                    aria-controls="menu-cuenta"
                                    onClick={() => setCuentaAbierta((abierto) => !abierto)}
                                >
                                    {iconoCuenta}
                                    <span>Mi cuenta</span>
                                    <span className="cuenta-flecha" aria-hidden="true"></span>
                                </button>
                            )}

                            {cuentaAbierta && usuario && (
                                <div className="cuenta-panel" id="menu-cuenta">
                                    <NavLink to="/perfil" onClick={cerrarMenus}>
                                        Mi perfil
                                    </NavLink>

                                    {!esAdmin && (
                                        <NavLink to="/mis-pedidos" onClick={cerrarMenus}>
                                            Mis pedidos
                                        </NavLink>
                                    )}

                                    <button
                                        type="button"
                                        className="btn-cerrar-sesion"
                                        onClick={handleCerrarSesion}
                                    >
                                        Cerrar sesión
                                    </button>
                                </div>
                            )}
                        </li>
                    </ul>
                </nav>

                {!esAdmin && (
                    <div className="carrito">
                        <NavLink
                            to="/carrito"
                            id="carrito-link"
                            aria-label="Ver carrito"
                            className={claseEnlace}
                            onClick={cerrarMenus}
                        >
                            <img src="/imagenes/shopping-cart.svg" alt="Carrito de compras" />
                            <span id="carrito-contador">{cantidadCarrito}</span>
                        </NavLink>
                    </div>
                )}

                <button
                    type="button"
                    className="btn-menu"
                    aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={menuAbierto}
                    aria-controls="menu-principal"
                    onClick={() => setMenuAbierto((abierto) => !abierto)}
                >
                    <span className="barra"></span>
                    <span className="barra"></span>
                    <span className="barra"></span>
                </button>
            </div>
        </header>
    );
}

export default Navbar;
