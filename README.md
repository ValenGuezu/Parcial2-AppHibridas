# Proyecto Full-Stack MERN - Examen Parcial 2

## 📋 Descripción

Proyecto Full-Stack desarrollado con **MERN** (MongoDB, Express, React, Node.js) para el Examen Parcial 2 de Aplicaciones Híbridas.

El proyecto implementa un sistema de gestión de agentes de Rainbow Six Siege con autenticación JWT, CRUD completo y separación clara entre Backend y Frontend.

## 🏗️ Arquitectura del Proyecto

```
AppHibridas-Tp2/
├── Backend/          # API REST con Express y MongoDB
│   ├── controllers/  # Controladores de las entidades
│   ├── models/       # Modelos de Mongoose
│   ├── routes/       # Rutas de la API
│   ├── services/     # Lógica de negocio
│   ├── middlewares/  # Middlewares (JWT, validaciones)
│   └── server.js     # Servidor principal
│
└── frontend/         # Aplicación React con Vite
    ├── src/
    │   ├── components/  # Componentes reutilizables
    │   ├── views/       # Vistas/páginas
    │   ├── context/     # Context API (AuthContext)
    │   ├── services/    # Servicios API (separación de lógica)
    │   └── App.jsx      # Componente principal
```

## 🚀 Requisitos Previos

- **Node.js** (v16 o superior)
- **MongoDB** (local o MongoDB Atlas)
- **npm** o **yarn**

## 📦 Instalación y Configuración

### 1. Backend

```bash
# Navegar a la carpeta Backend
cd Backend

# Instalar dependencias
npm install

# Crear archivo .env con las siguientes variables:
# MONGODB_URI=mongodb://localhost:27017/nombre_base_datos
# PORT=3000
# JWT_SECRET=tu_secret_key_super_segura_aqui
# JWT_EXPIRES_IN=24h

# Iniciar servidor en modo desarrollo
npm run dev

# O iniciar en modo producción
npm start
```

El Backend estará disponible en: `http://localhost:3000`

### 2. Frontend

```bash
# Navegar a la carpeta frontend
cd frontend

# Instalar dependencias
npm install

# (Opcional) Crear archivo .env con:
# VITE_API_URL=http://localhost:3000/api

# Iniciar servidor de desarrollo
npm run dev
```

El Frontend estará disponible en: `http://localhost:5173` (puerto por defecto de Vite)

## 🔐 Autenticación JWT

### Endpoints de Autenticación

- **POST** `/api/auth/register` - Registro de usuario
  ```json
  {
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "password": "password123"
  }
  ```

- **POST** `/api/auth/login` - Inicio de sesión
  ```json
  {
    "email": "juan@example.com",
    "password": "password123"
  }
  ```

- **GET** `/api/auth/me` - Obtener perfil del usuario autenticado (requiere token)

### Uso del Token JWT

Todas las rutas protegidas requieren el token en el header:
```
Authorization: Bearer <token>
```

## 📡 Endpoints de la API

### Agentes
- **GET** `/api/agentes` - Obtener todos los agentes
- **GET** `/api/agentes/:id` - Obtener agente por ID
- **POST** `/api/agentes` - Crear nuevo agente
- **PUT** `/api/agentes/:id` - Actualizar agente
- **DELETE** `/api/agentes/:id` - Eliminar agente

### Roles
- **GET** `/api/roles` - Obtener todos los roles
- **GET** `/api/roles/:id` - Obtener rol por ID
- **POST** `/api/roles` - Crear nuevo rol
- **PUT** `/api/roles/:id` - Actualizar rol
- **DELETE** `/api/roles/:id` - Eliminar rol

### Usuarios
- **GET** `/api/usuarios` - Obtener todos los usuarios
- **GET** `/api/usuarios/:id` - Obtener usuario por ID
- **POST** `/api/usuarios` - Crear nuevo usuario
- **PUT** `/api/usuarios/:id` - Actualizar usuario
- **DELETE** `/api/usuarios/:id` - Eliminar usuario

**Nota:** Todas las rutas CRUD requieren autenticación JWT (excepto `/api/auth/register` y `/api/auth/login`).

## 🏛️ Estructura del Backend

### Middlewares

- **`authMiddleware.js`**: Verifica el token JWT en rutas protegidas
  - Ubicación: `Backend/middlewares/authMiddleware.js`
  - Uso: `router.get('/ruta', authMiddleware, controlador)`

### Servicios

- **`authService.js`**: Lógica de negocio para autenticación
  - Generación de tokens JWT
  - Registro y login de usuarios
  - Encriptación de contraseñas (manejada en el modelo)

### Controladores

- **`authController.js`**: Maneja peticiones HTTP de autenticación
- **`agenteController.js`**: Maneja peticiones HTTP de agentes
- **`rolController.js`**: Maneja peticiones HTTP de roles
- **`usuarioController.js`**: Maneja peticiones HTTP de usuarios

### Modelos

- **`Usuario.js`**: Modelo de usuario con encriptación automática de contraseñas
- **`Agente.js`**: Modelo de agente
- **`Rol.js`**: Modelo de rol

## ⚛️ Estructura del Frontend

### Componentes

- **Componentes Funcionales**: Todos los componentes usan funciones y hooks
- **ProtectedRoute**: Componente que protege rutas que requieren autenticación
- **MainLayout**: Layout principal de la aplicación

### Context API

- **`AuthContext.jsx`**: Maneja el estado global de autenticación
  - Usuario autenticado
  - Token JWT
  - Funciones de login y logout

### Servicios API

- **`api.js`**: Servicio centralizado para todas las peticiones HTTP
  - `authService`: Servicios de autenticación
  - `agenteService`: Servicios de agentes
  - `rolService`: Servicios de roles
  - `usuarioService`: Servicios de usuarios
  - Incluye manejo automático del token JWT

### Vistas

- **`Login.jsx`**: Página de inicio de sesión
- **`Register.jsx`**: Página de registro
- **`Home.jsx`**: Página principal (protegida)
- **`NotFound.jsx`**: Página 404