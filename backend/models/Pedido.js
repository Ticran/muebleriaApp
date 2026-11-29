// models/Pedido.js
const mongoose = require("mongoose");

// Copia del producto al momento de la compra: el historial no debe cambiar
// si después se modifica el catálogo.
const pedidoItemSchema = new mongoose.Schema(
    {
        producto: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: [true, "El producto es obligatorio"]
        },
        nombre: { type: String, required: [true, "El nombre es obligatorio"], trim: true },
        cantidad: {
            type: Number,
            required: [true, "La cantidad es obligatoria"],
            min: [1, "La cantidad debe ser al menos 1"]
        },
        precioUnitario: {
            type: Number,
            required: [true, "El precio unitario es obligatorio"],
            min: [0, "El precio unitario no puede ser negativo"]
        }
    },
    { _id: false }
);

const pedidoSchema = new mongoose.Schema(
    {
        usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Usuario",
            required: [true, "El usuario es obligatorio"]
        },
        productos: {
            type: [pedidoItemSchema],
            validate: [(valor) => valor.length > 0, "El pedido debe incluir al menos un producto"]
        },
        total: {
            type: Number,
            required: [true, "El total es obligatorio"],
            min: [0, "El total no puede ser negativo"]
        },
        estado: {
            type: String,
            enum: ["pendiente", "confirmado", "entregado", "cancelado"],
            default: "pendiente"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Pedido", pedidoSchema);
