# Portfolio Melany 2025 🌸

Portfolio profesional con panel de administrador integrado.

## 🚀 Características

- ✨ Diseño responsive con Bootstrap 5
- 🎨 Animaciones con GSAP
- 🔐 Panel de administrador con autenticación
- 📝 Edición en vivo de proyectos
- 🖼️ Subida y gestión de imágenes
- 💾 Backend con Node.js y Express
- 🗄️ Base de datos SQLite

## 📋 Requisitos

- Node.js (v14 o superior)
- npm o yarn

## 🛠️ Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Iniciar el servidor:
```bash
npm start
```

3. Abrir en el navegador:
```
http://localhost:3000
```

## 🔑 Panel de Administrador

1. Hacer clic en la ruedita ⚙️ en el footer
2. Ingresar PIN: **1234**
3. Editar proyectos haciendo clic en los textos
4. Cambiar imágenes haciendo clic en ellas
5. Guardar cambios

## 📁 Estructura

```
Portfolio Melany/
├── public/             # Archivos públicos
│   ├── index.html      # Página principal
│   ├── css/
│   │   └── style.css   # Estilos personalizados
│   ├── js/
│   │   ├── script.js   # Animaciones GSAP
│   │   └── admin.js    # Panel de administrador
│   └── img/            # Imágenes estáticas
├── src/                # Código del servidor
│   ├── server.js       # Backend Node.js
│   └── database.js     # Módulo de base de datos
├── uploads/            # Imágenes subidas (generado)
├── portfolio.db        # Base de datos SQLite (generado)
├── package.json        # Dependencias
└── README.md           # Documentación
```

## 🎨 Personalización

- **Colores**: Editar variables CSS en `public/css/style.css`
- **PIN**: Cambiar en `public/js/admin.js` (ADMIN_CONFIG.pin)
- **Puerto**: Cambiar en `src/server.js` (PORT)

## 📝 Licencia

ISC © 2025 Melany
