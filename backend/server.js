const express = require("express");
const cors = require("cors");
const app = express();
const conectarDB = require("./db");
const PORT = process.env.PORT || 3000;

// Middleware para parsear bodies JSON (futuras peticiones POST)
app.use(express.json());

// Middleware de CORS
app.use(cors());

// Middleware de logging
const logger = require("./middlewares/logger.js");

// Rutas de la API
const productRoutes = require("./routes/productRoutes");
const categoriasRoutes = require("./routes/categorias");
const usuariosRoutes = require("./routes/usuarios");
const pedidosRoutes = require("./routes/pedidos");
app.use(logger);

// Ruta de prueba inicial
app.get("/", (req, res) => {
    res.send("<h1>¡Servidor de Mueblería Hermanos Jota funcionando!</h1>");
});

//Montaje del router de productos en /api/productos
app.use("/api/productos", productRoutes);
app.use("/api/categorias", categoriasRoutes);
app.use("/api/usuarios", usuariosRoutes);
app.use("/api/pedidos", pedidosRoutes);

// Manejador de rutas no encontradas (404)
app.use((req, res, next) => {
    const error = new Error("Ruta no encontrada");
    error.status = 404;
    next(error);
});

//Middleware centralizado de manejo de errores
app.use((err, req, res, next) => {
    if (err.name === "ValidationError") {
        return res.status(400).json({ error: err.message });
    }
    if (err.name === "CastError") {
        return res.status(400).json({ error: "ID con formato inválido" });
    }
    if (err.code === 11000) {
        return res.status(409).json({ error: "El registro ya existe" });
    }
    const status = err.status || 500;
    const mensaje = err.message || "Error interno del servidor";
    res.status(status).json({ error: mensaje });
});

// Levantar el servidor
conectarDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Servidor en puerto ${PORT}`);
    });
});
