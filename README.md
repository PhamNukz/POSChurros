# Clover - Sistema de Inventario de EPP

Sistema web simple para gestionar el inventario de Equipos de Protección Personal (EPP) de la empresa Clover.

## Funcionalidades

- **Login de usuarios**: Sistema de autenticación básico
- **Inventario de EPP**: Control de stock de guantes, pantalones y chalecos reflectantes
- **Control de tallas**: S, M, L, XL, XXL
- **Registro de entregas**: Historial de qué se entregó, a quién y cuándo
- **Alertas de stock bajo**: Indicadores visuales cuando el stock es bajo o agotado

## Cómo usar

1. Abrir `index.html` en un navegador web
2. Ingresar con las credenciales de prueba:
   - Usuario: `admin`
   - Contraseña: `clover123`
3. Navegar entre las pestañas:
   - **Inventario**: Ver stock actual y agregar nuevos productos
   - **Nueva Entrega**: Registrar entregas de EPP a empleados
   - **Historial**: Ver todos los movimientos registrados

## Estructura del Proyecto

```
POSChurros/
├── index.html          # Página de login
├── dashboard.html      # Panel de control principal
├── css/
│   └── styles.css      # Estilos de la aplicación
├── js/
│   ├── auth.js         # Módulo de autenticación
│   ├── inventory.js    # Lógica de inventario
│   └── app.js          # Aplicación principal
└── README.md           # Este archivo
```

## Tecnologías

- HTML5
- CSS3 (diseño responsivo)
- JavaScript (ES6+)
- LocalStorage para persistencia de datos

## Características

- Diseño responsivo (funciona en móviles y desktop)
- Logo de trébol de 4 hojas representando la marca Clover
- Colores corporativos en tonos verdes
- Sin necesidad de servidor (funciona localmente)
- Datos persistentes en el navegador

## Credenciales de Prueba

- **Admin**: usuario: `admin`, contraseña: `clover123`
- **Usuario**: usuario: `usuario`, contraseña: `user123`
