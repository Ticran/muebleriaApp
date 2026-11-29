const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

async function leerRespuesta(respuesta) {
    const datos = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new Error(datos.error || "No se pudo completar la solicitud.");
    }

    return datos;
}

async function pedir(ruta, token, opciones = {}) {
    let respuesta;

    try {
        respuesta = await fetch(`${API_URL}${ruta}`, {
            ...opciones,
            headers: {
                ...opciones.headers,
                Authorization: `Bearer ${token}`
            }
        });
    } catch {
        throw new Error("No se pudo conectar con el servidor.");
    }

    return leerRespuesta(respuesta);
}

export async function crearPedido(token, pedido) {
    return pedir("/api/pedidos", token, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pedido)
    });
}

export async function obtenerMisPedidos(token) {
    return pedir("/api/pedidos/mis-pedidos", token);
}

export async function obtenerTodosLosPedidos(token) {
    return pedir("/api/pedidos", token);
}

export async function actualizarEstadoPedido(token, id, estado) {
    return pedir(`/api/pedidos/${encodeURIComponent(id)}/estado`, token, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado })
    });
}
