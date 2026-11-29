import { useRef, useState } from "react";
import { CartContext } from "./CartContext";
import { useAuth } from "./AuthContext.js";
import { crearPedido } from "../services/pedidos.js";

export function CartProvider({ children }) {
    const [carrito, setCarrito] = useState([]);
    const [comprando, setComprando] = useState(false);
    const comprandoRef = useRef(false);
    const { token } = useAuth();

    function agregarAlCarrito(producto) {
        setCarrito((actual) => {
            const idProducto = producto._id ?? producto.id;

            const existente = actual.find((item) => (item._id ?? item.id) === idProducto);

            if (existente) {
                return actual.map((item) =>
                    (item._id ?? item.id) === idProducto
                        ? { ...item, cantidad: item.cantidad + 1 }
                        : item
                );
            }

            return [...actual, { ...producto, cantidad: 1 }];
        });
    }

    function eliminarDelCarrito(id) {
        setCarrito((actual) => actual.filter((producto) => (producto._id ?? producto.id) !== id));
    }

    function vaciarCarrito() {
        setCarrito([]);
    }

    // `producto` -> compra individual; `null` -> compra de todo el carrito.
    // El carrito solo se modifica después de que el backend confirme el pedido.
    async function comprarProducto(producto) {
        if (comprandoRef.current) {
            throw new Error("Ya hay una compra en curso. Esperá a que finalice.");
        }

        const productos = producto
            ? [{ producto: producto._id ?? producto.id, cantidad: producto.cantidad }]
            : carrito.map((item) => ({
                  producto: item._id ?? item.id,
                  cantidad: item.cantidad
              }));

        if (productos.length === 0) {
            throw new Error("El carrito está vacío.");
        }

        comprandoRef.current = true;
        setComprando(true);

        try {
            const pedido = await crearPedido(token, { productos });

            if (producto) {
                eliminarDelCarrito(producto._id ?? producto.id);
            } else {
                vaciarCarrito();
            }

            return pedido;
        } finally {
            comprandoRef.current = false;
            setComprando(false);
        }
    }

    const cantidadCarrito = carrito.reduce((total, producto) => total + producto.cantidad, 0);

    return (
        <CartContext.Provider
            value={{
                carrito,
                agregarAlCarrito,
                eliminarDelCarrito,
                comprarProducto,
                vaciarCarrito,
                cantidadCarrito,
                comprando
            }}
        >
            {children}
        </CartContext.Provider>
    );
}
