# 3D Studio - Impresiones 3D & Desarrollo Web

> Mini empresa joven e innovadora de Chalco, EdoMex. Impresiones 3D de alta calidad y desarrollo web profesional.

## Caracteristicas

- **Catalogo de impresiones 3D** con filtros y busqueda
- **Asistente virtual IA** para cotizaciones y preguntas
- **Panel de administrador** para gestionar productos, pedidos e ideas
- **Glass morphism** con animaciones profesionales
- **Animacion de particulas** interactiva en el fondo
- **Integracion Stripe** para pagos seguros
- **Supabase** como backend (base de datos en tiempo real)
- **Diseno responsive** (movil, tablet, PC)
- **Sistema de pedidos** con formulario completo
- **Seccion de donaciones** con Stripe
- **Navegacion animada** con emojis interactivos

## Estructura del Proyecto

```
impresiones3d-web/
├── index.html          # Pagina principal
├── admin.html          # Panel de administrador
├── css/
│   ├── style.css       # Estilos principales
│   └── admin.css       # Estilos del admin
├── js/
│   ├── config.js       # Configuracion (Supabase, Stripe)
│   ├── particles.js    # Animacion de particulas
│   ├── main.js         # Logica principal
│   ├── chatbot.js      # Asistente virtual IA
│   ├── stripe.js       # Integracion de pagos
│   └── admin.js        # Panel de administrador
├── assets/             # Imagenes y recursos
├── supabase-schema.sql # Schema de base de datos
└── README.md
```

## Configuracion

### 1. Supabase

1. Crea una cuenta en [supabase.com](https://supabase.com)
2. Crea un nuevo proyecto
3. Ve a SQL Editor y ejecuta el contenido de `supabase-schema.sql`
4. Copia tu **URL** y **anon key** desde Settings > API
5. Edita `js/config.js` y reemplaza:

```javascript
SUPABASE_URL: 'TU_SUPABASE_URL',
SUPABASE_ANON_KEY: 'TU_SUPABASE_ANON_KEY',
```

### 2. Stripe

La clave publica de Stripe ya esta configurada en `js/config.js`:

```javascript
STRIPE_PUBLISHABLE_KEY: 'pk_live_51TSJFbRsMQje2ZkMG6tpwzSwf8HsmPkQmP45tH2wXb6CVEsa3sSJMPrFyDyPu4vVQH4OBOVDeMYYqitKLy3DJhfU00Fqd0xLIC'
```

Para pagos completos necesitas crear una **Stripe Edge Function** en Supabase:

1. Ve a Edge Functions en Supabase
2. Crea una funcion llamada `create-checkout`
3. Configura tu **secret key** de Stripe como variable de entorno

### 3. Admin

Credenciales por defecto (cambiar en `js/config.js`):

- **Usuario:** `admin`
- **Contrasena:** `admin3d2026`

## Despliegue

### Opcion 1: GitHub Pages

1. Sube el repositorio a GitHub
2. Ve a Settings > Pages
3. Selecciona la rama `main` y carpeta `/root`
4. Tu web estara en `https://tuusuario.github.io/impresiones3d-web/`

### Opcion 2: Netlify

1. Conecta tu repositorio de GitHub a Netlify
2. Arrastra la carpeta del proyecto
3. Deploy automatico

### Opcion 3: Vercel

1. Importa el repositorio en Vercel
2. Deploy automatico

## Contacto

- **WhatsApp:** 55 2772 9551
- **Instagram:** @esteban__20108
- **Email:** estebanjesusgonzalezflores@gmail.com
- **Ubicacion:** Chalco, Estado de Mexico

## Politicas

- **SOLO EN CHALCO:** Envio local sin costo extra
- **CDMX / EdoMex:** Envio con costo extra
- **No se hacen devoluciones** en impresiones 3D
- **No contamos con sucursales**, pero se puede hacer retiro de pedidos

## Tecnologias

- HTML5, CSS3, JavaScript (Vanilla)
- Supabase (Backend & Database)
- Stripe (Pagos)
- Google Fonts (Playfair Display, Inter, Space Grotesk)
- Font Awesome (Iconos)
- Canvas API (Animacion de particulas)
