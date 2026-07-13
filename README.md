# YANET FASHION STORE (YFS) — E-commerce

Plataforma de comercio electrónico full-stack para **Yanet Fashion Store**, una tienda de ropa y moda. Permite a los clientes explorar el catálogo, comprar productos con variantes, pagar con tarjetas o contraentrega y hacer seguimiento de sus pedidos; mientras que el equipo interno gestiona productos, inventario, zonas de entrega, promociones y reportes desde un panel administrativo con roles diferenciados.

##  Características principales

- 🛍️ **Catálogo de productos** organizado por categorías, con variantes de talla y color.
- 🛒 **Carrito de compras** persistente por usuario.
- 💳 **Tarjetas** como método de pago dentro de la plataforma.
- 🚚 **Zonas de delivery** configurables y entrega en tienda o a domicilio.
- 🏷️ **Promociones** y métodos de pago administrables.
- 📦 **Gestión de inventario**: reabastecimiento de stock y Kardex de movimientos.
- 📋 **Flujo de pedidos** con estados: preparación, despacho, entrega y reparto.
- 🤖 *Chatbot*
- 📊 **Panel administrativo** para los distintos tipos de roles del personal de la tienda.
- 🔐 **Autenticación con roles**: `cliente`, `admin`, `almacen`, `logistica`, `despachador`, `repartidor`.

## Stack Tecnológico

**Frontend**
- React 19 + TypeScript
- Vite 7
- React Router DOM 7
- Tailwind CSS 4
- Tabler Icons

**Backend**
- Node.js + Express 5
- MySQL 2 (driver `mysql2`)
- Autenticación con JWT + sesiones (`express-session`)
- Bcrypt para hash de contraseñas
- Multer para carga de imágenes
- PDFKit para generación de reportes/documentos en PDF

## 📁 Estructura del proyecto

```
E-commerce_YFS/
├── backend/
│   └── src/
│       ├── config/         # Configuración de entorno, DB, sesiones, seed y schema SQL
│       ├── controllers/    # Controladores de cada módulo (productos, pedidos, usuarios, etc.)
│       ├── middlewares/     # Autenticación y manejo de errores
│       ├── models/         # Acceso a datos (queries SQL)
│       ├── routes/         # Definición de endpoints REST
│       ├── services/       # Lógica de negocio
│       ├── utils/          # Helpers (JWT, passwords, PDF)
│       └── server.js       # Punto de entrada del servidor
└── frontend/
    └── src/
        ├── controllers/hooks/  # Hooks personalizados (useCart, useProduct, useUser, etc.)
        ├── models/              # Tipos e interfaces TypeScript
        └── views/
            ├── components/      # Componentes reutilizables (Header, CartSidebar, modales, etc.)
            ├── layouts/          # Layouts por tipo de usuario (Auth, Cliente, Admin)
            └── pages/            # Vistas (Home, Perfil, Pedidos, panel admin, etc.)
```

## 🚀 Instalación y ejecución

### Requisitos previos

- Node.js 18+
- MySQL 8+
- npm

### 1. Clonar el repositorio

```bash
git clone https://github.com/<tu-usuario>/E-commerce_YFS.git
cd E-commerce_YFS
```

### 2. Instalar dependencias (raíz, backend y frontend)

```bash
npm run install:all
```

### 3. Configurar la base de datos

Crea la base de datos ejecutando el script SQL incluido:

```bash
mysql -u root -p < backend/src/config/database.sql
```

### 4. Configurar variables de entorno

Crea un archivo `.env` dentro de `backend/` con las siguientes variables:

```env
PORT=3000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=yanetfashion
DB_PORT=3306

SESSION_SECRET=cambia_este_valor
JWT_SECRET=cambia_este_valor
JWT_EXPIRES_IN=24h
```

### 5. Levantar el proyecto en modo desarrollo

Desde la raíz del proyecto, esto levanta backend y frontend al mismo tiempo:

```bash
npm run dev
```

- Backend disponible en `http://localhost:3000`
- Frontend disponible en `http://localhost:5173` (puerto por defecto de Vite)

También puedes levantarlos por separado:

```bash
npm run dev:backend
npm run dev:frontend
```

## 🧩 Módulos del backend (API REST)

| Módulo             | Endpoint base         |
|--------------------|------------------------|
| Usuarios           | `/usuarios`            |
| Categorías         | `/categorias`          |
| Productos          | `/productos`           |
| Variantes          | `/variantes`           |
| Promociones        | `/promociones`         |
| Carrito            | `/carrito`             |
| Zonas de delivery  | `/zonas-delivery`      |
| Métodos de pago    | `/metodos-pago`        |
| Pedidos            | `/pedidos`             |
| Tarjetas           | `/tarjetas`            |
| Reabastecimiento   | `/reabastecimiento`    |
| Reportes           | `/reportes`            |
| Kardex             | `/kardex`              |

##  Roles de usuario

| Rol           | Función principal                                   |
|---------------|------------------------------------------------------|
| `cliente`     | Compra en la tienda, gestiona pedidos y tarjetas      |
| `admin`       | Administra productos, categorías, usuarios y reportes |
| `almacen`     | Gestiona reabastecimiento y stock                     |
| `logistica`   | Administra zonas de entrega y preparación de pedidos  |
| `despachador` | Gestiona el despacho de pedidos                       |
| `repartidor`  | Gestiona la entrega a domicilio                       |

## Scripts disponibles

Desde la raíz del proyecto:

| Script               | Descripción                                      |
|----------------------|---------------------------------------------------|
| `npm run install:all`| Instala dependencias de raíz, backend y frontend  |
| `npm run dev`        | Levanta backend y frontend en paralelo            |
| `npm run dev:backend`| Levanta solo el backend                           |
| `npm run dev:frontend`| Levanta solo el frontend                         |
| `npm run build`      | Compila el frontend para producción               |

