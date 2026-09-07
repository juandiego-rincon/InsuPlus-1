# InsuPlus

InsuPlus es una plataforma web desarrollada para fortalecer el mercado local mediante la conexión entre productores, emprendedores y empresas. La aplicación funciona como una vitrina tecnológica donde los usuarios pueden publicar productos, servicios y necesidades empresariales, facilitando la generación de oportunidades de negocio sin intervenir en procesos de compra o venta.

## Características

- Registro de usuarios por roles (Productor, Emprendedor y Empresa).
- Inicio de sesión con JWT.
- Gestión de perfiles.
- Publicación de productos, servicios y necesidades empresariales.
- Dashboard personalizado.
- Sistema de notificaciones.
- Control de acceso basado en roles.
- API REST.

## Arquitectura

El proyecto sigue una arquitectura Cliente-Servidor.

Frontend

- React
- React Router
- Axios

Backend

- Node.js
- Express.js
- Sequelize ORM
- PostgreSQL

Autenticación

- JWT
- Passport

Base de datos

- PostgreSQL

## Tecnologías

### Frontend

- React
- React Router DOM
- Axios
- React Hook Form

### Backend

- Node.js
- Express.js
- Sequelize
- Joi
- Boom
- Passport
- JWT

### Base de datos

- PostgreSQL

### Herramientas

- Docker
- Git
- GitHub
- VS Code
- pnpm

## Requisitos

- Node.js 20+
- pnpm
- PostgreSQL
- Docker (opcional)

## Instalación

### Clonar repositorio

```bash
git clone https://github.com/usuario/insuplus.git
```

Entrar al proyecto

```bash
cd insuplus
```

Instalar dependencias

```bash
pnpm install
```

Iniciar servidor

```bash
pnpm dev
```

## Estructura del proyecto

El proyecto está dividido en dos aplicaciones independientes:

- **Backend:** API REST encargada de la lógica de negocio, autenticación y persistencia de datos.
- **Frontend:** Aplicación web encargada de la interfaz de usuario y consumo de la API REST.

### Backend

```text
BACKEND/
├── src/
│   ├── config/          # Configuraciones de la aplicación
│   ├── database/        # Configuración y conexión con PostgreSQL
│   ├── libs/            # Librerías y configuraciones reutilizables
│   ├── middlewares/     # Middlewares de Express
│   ├── modules/         # Módulos funcionales de la aplicación
│   ├── routes/          # Definición de rutas de la API
│   ├── utils/           # Funciones utilitarias
│   ├── app.js           # Configuración principal de Express
│   └── server.js        # Punto de entrada del servidor
│
├── public/              # Recursos públicos
├── docker-compose.yml   # Configuración de PostgreSQL con Docker
├── .env                 # Variables de entorno
├── .sequelizerc         # Configuración de Sequelize CLI
└── package.json         # Dependencias y scripts
```

### Frontend

```text
FRONTEND/
├── src/
│   ├── assets/          # Imágenes, iconos y recursos
│   ├── pages/           # Páginas principales de la aplicación
│   ├── App.css          # Estilos del componente principal
│   ├── App.jsx          # Componente raíz
│   ├── index.css        # Estilos globales
│   └── main.jsx         # Punto de entrada de React
│
├── public/              # Recursos públicos
├── index.html            # Documento HTML principal
├── vite.config.js        # Configuración de Vite
└── package.json          # Dependencias y scripts
```

## API

| Método | Endpoint | Descripción |
|---------|----------|-------------|
| POST | /auth/register | Registro |
| POST | /auth/login | Inicio de sesión |
| GET | /dashboard | Panel principal |
| GET | /posts | Publicaciones |
| POST | /posts | Crear publicación |

## Roles

La plataforma maneja tres tipos de usuarios.

- Productor
- Emprendedor
- Empresa

Cada rol tiene acceso a funcionalidades específicas mediante control de autorización basado en JWT.

## Futuras mejoras

- Chat entre usuarios.
- Mensajería en tiempo real.
- Geolocalización.
- Recomendaciones inteligentes.
- Panel administrativo.
- Estadísticas.
- Aplicación móvil.

## Autor

Juan Diego Rincón Ortiz

LinkedIn:
https://linkedin.com/in/juan-diego-rincón

GitHub:
https://github.com/juandiego-rincon

## Licencia

Este proyecto fue desarrollado con fines académicos.
