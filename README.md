# Mueblería Hermanos Jota — E-commerce Full Stack (MERN)

Plataforma web de comercio electrónico con catálogo en tiempo real, autenticación JWT, control de roles, carrito de compras y gestión de pedidos en producción.  
*Proyecto Integrador · Formación Full Stack Developer — ITBA (Grupo 11)*

---

## Descripción

Aplicación web fullstack e-commerce (stack **MERN**) para la mueblería **Hermanos Jota**, construida con **React** (Vite, React Router DOM y Context API) en el frontend, **Node.js con Express** en el backend y **MongoDB Atlas con Mongoose** para la persistencia de datos en la nube.

La aplicación incluye:

- Catálogo de muebles en tiempo real con detalle de producto, categorías y formulario de contacto.
- Sistema completo de **autenticación y roles** (`cliente` y `admin`) con contraseñas hasheadas (`bcrypt`) y sesiones persistentes mediante **JSON Web Tokens (JWT)**.
- Gestión de estado global con **React Context API** (`AuthContext` y `CartContext`) y **rutas protegidas** (`<ProtectedRoute>`).
- Carrito de compras conectado a **pedidos reales** en MongoDB Atlas (validación y descuento de stock en servidor, historial en `/mis-pedidos` y perfil en `/perfil`).
- **Panel de administración (`/admin`)** exclusivo para usuarios con rol `admin` para crear, editar y eliminar productos del catálogo.

---

## Deploy en Producción

- 🌐 **Frontend (Vercel):** [https://muebleria-hermanos-jota-g11.vercel.app/](https://muebleria-hermanos-jota-g11.vercel.app/)
- 🚀 **Backend API (Render):** [https://muebleria-hermanos-jota-api-g37f.onrender.com/](https://muebleria-hermanos-jota-api-g37f.onrender.com/)
  - Endpoint público de productos: [https://muebleria-hermanos-jota-api-g37f.onrender.com/api/productos](https://muebleria-hermanos-jota-api-g37f.onrender.com/api/productos)

> **Nota sobre Render:** El backend está en el plan gratis de Render: tras 15 minutos de inactividad el servicio entra en suspensión, por lo que **la primera carga puede tardar alrededor de un minuto** en responder.

---

## Arquitectura del proyecto

El proyecto está organizado en tres capas conectadas mediante variables de entorno:

- **Frontend (`/client`):** SPA desarrollada con React, Vite, React Router DOM y Context API, desplegada en **Vercel** (con `vercel.json` para rewrites de rutas SPA).
- **Backend (`/backend`):** API RESTful en Node.js y Express 5 con autenticación JWT y middlewares de autorización por rol, desplegada en **Render**.
- **Persistencia (MongoDB Atlas):** Base de datos NoSQL en la nube con modelos Mongoose (`Product`, `Categoria`, `Usuario` y `Pedido`).

```text
muebleriaApp/
├── client/
│   ├── src/
│   │   ├── components/     # Home, Navbar, ProductList, ProductDetail, ProductForm,
│   │   │                   # AdminPanel, Carrito, Login, Registro, Perfil, MisPedidos, Footer
│   │   ├── context/        # AuthContext, AuthProvider, CartContext, CartProvider, useCart
│   │   ├── routes/         # ProtectedRoute (sesión y soporte soloAdmin)
│   │   ├── services/       # Servicios de consumo de API (pedidos)
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   └── vercel.json
│
├── backend/
│   ├── data/               # Datos semilla iniciales de productos
│   ├── middleware/         # verificarToken (401) y soloAdmin (403)
│   ├── middlewares/        # Logger de peticiones HTTP
│   ├── models/             # Product, Categoria, Usuario, Pedido
│   ├── routes/             # productRoutes, categorias, usuarios, pedidos
│   ├── tests/              # Pruebas de contrato con node --test
│   ├── db.js               # Conexión modular a MongoDB Atlas
│   ├── seed.js             # Carga inicial de catálogo y categorías
│   ├── seedUsuario.js      # Seed idempotente de usuarios para desarrollo local
│   ├── server.js
│   └── .env.example
│
└── README.md
```

---

## Endpoints principales de la API

Todas las rutas protegidas reciben el JWT en el encabezado `Authorization: Bearer <token>`.

| Método | Ruta | Acceso | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/productos` | Público | Lista todos los productos (acepta `?categoria=<id>`). |
| `GET` | `/api/productos/:id` | Público | Devuelve el detalle de un producto por ID. |
| `POST` | `/api/productos` | Token JWT + **Admin** | Crea un nuevo producto en el catálogo. |
| `PUT` | `/api/productos/:id` | Token JWT + **Admin** | Actualiza los datos de un producto existente. |
| `DELETE` | `/api/productos/:id` | Token JWT + **Admin** | Elimina un producto del catálogo. |
| `GET` | `/api/categorias` | Público | Lista las categorías disponibles. |
| `POST` | `/api/categorias` | Público | Crea una nueva categoría. |
| `POST` | `/api/usuarios/registro` | Público | Registra un nuevo cliente (contraseña hasheada con `bcrypt`). |
| `POST` | `/api/usuarios/login` | Público | Valida credenciales y devuelve un JWT (`{ id, rol }`) y datos del usuario. |
| `GET` | `/api/usuarios/perfil` | **Token JWT** | Devuelve los datos del usuario autenticado (sin contraseña). |
| `POST` | `/api/pedidos` | **Token JWT** | Registra un pedido asociado al usuario autenticado y descuenta stock. |
| `GET` | `/api/pedidos/mis-pedidos` | **Token JWT** | Devuelve el historial de pedidos del usuario autenticado. |

---

## Tecnologías utilizadas

- **React 19 + Context API** — interfaz modular, formularios controlados y estado global de autenticación y carrito sin *prop drilling*.
- **React Router DOM** — ruteo SPA, rutas dinámicas (`useParams`), navegación programática (`useNavigate`) y rutas privadas (`<ProtectedRoute>`).
- **Vite** — servidor de desarrollo y empaquetado de producción.
- **CSS3** — diseño responsivo (Mobile First) con variables CSS, Flexbox y CSS Grid.
- **Node.js 22 y Express 5** — API RESTful con manejo centralizado de errores (`400`, `401`, `403`, `404`, `409`, `500`).
- **bcrypt y jsonwebtoken (JWT)** — hashing seguro de contraseñas y autenticación/autorización por roles.
- **MongoDB Atlas y Mongoose 9** — persistencia NoSQL en la nube, esquemas, referencias (`populate`) y transacciones de pedidos.
- **Render y Vercel** — despliegue continuo en producción del backend y frontend.
- **Git y GitHub** — trabajo colaborativo mediante ramas y Pull Requests.

---

## Variables de entorno

Ningún archivo `.env` se sube al repositorio. Cada parte requiere las siguientes variables (usar `.env.example` como plantilla):

### Backend (`/backend/.env`)
- `MONGO_URI` — Cadena de conexión a MongoDB Atlas.
- `JWT_SECRET` — Clave secreta para firmar y verificar los tokens JWT.
- `PORT` — Puerto del servidor (opcional en local, por defecto `3000`; en Render se asigna automáticamente).

### Frontend (`/client/.env`)
- `VITE_API_URL` — URL base del backend sin barra final (en local `http://localhost:3000`; en Vercel la URL pública de Render).

---

## Instrucciones de instalación y ejecución local

### 1. Clonar el repositorio

```bash
git clone https://github.com/Ticran/muebleriaApp.git
cd muebleriaApp
```

### 2. Configurar y levantar el Backend

```bash
cd backend
npm install
```

Crear `backend/.env` a partir de `backend/.env.example` completando `MONGO_URI` y `JWT_SECRET`.

*(Opcional)* Cargar el catálogo inicial de productos y categorías:

```bash
npm run seed
```

Iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

El backend queda corriendo en `http://localhost:3000`.

### 3. Configurar y levantar el Frontend

En una nueva terminal:

```bash
cd client
npm install
```

Crear `client/.env` a partir de `client/.env.example` con `VITE_API_URL` apuntando al backend local (`http://localhost:3000`).

Iniciar la aplicación en modo desarrollo:

```bash
npm run dev
```

El frontend queda corriendo en `http://localhost:5173`.

> **IMPORTANTE:** Para probar la aplicación localmente deben ejecutarse ambos servidores en simultáneo. Para pruebas con rol administrador en producción, los datos de acceso se adjuntan en la entrega de Blackboard.

---

## Equipo

| Nombre              | GitHub                                                       |
| ------------------- | ------------------------------------------------------------ |
| Javier Agustín Melo | [@AgusMelo99](https://github.com/AgusMelo99)                 |
| Valentina Urquiza   | [@val3t8](https://github.com/val3t8)                         |
| Jesica Alfonso      | [@JesicaBelenAlfonso](https://github.com/JesicaBelenAlfonso) |
| Cristian Andrada    | [@Ticran](https://github.com/Ticran)                         |
| Teresa Perello      | [@tereperelloo](https://github.com/tereperelloo-hub)         |

---

## Repositorio

🔗 [github.com/Ticran/muebleriaApp](https://github.com/Ticran/muebleriaApp)
