# CONFIGURACION DE SUPABASE - PASO A PASO

## POR QUE NO SE CONECTA AHORA?

localStorage SOLO funciona en el MISMO navegador. Si abres index.html en tu celular y admin.html en tu PC, NO se conectan porque son navegadores diferentes.

**Solucion: Usar Supabase (base de datos en la nube GRATIS)**

---

## PASO 1: Crear cuenta en Supabase

1. Abre: https://supabase.com
2. Click en "Start your project"
3. Registrate con GitHub o email (es GRATIS)
4. Click en "New Project"
5. Ponle nombre: "3DStudio"
6. Pon una contraseña segura (guardala!)
7. Selecciona la region mas cercana (US East)
8. Click "Create new project"
9. Espera 1-2 minutos

---

## PASO 2: Obtener tus credenciales

1. En tu proyecto de Supabase, mira el menu izquierdo
2. Click en el icono de engranaje (Settings)
3. Click en "API"
4. Veras dos cosas importantes:
   - **Project URL**: algo como `https://abcdefg.supabase.co`
   - **anon public key**: una cadena larga que empieza con `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`
5. Copia ambas cosas

---

## PASO 3: Pegar en config.js

1. Abre el archivo `js/config.js`
2. Reemplaza las primeras 2 lineas:

ANTES:
```javascript
const CONFIG = {
    SUPABASE_URL: 'TU_SUPABASE_URL',
    SUPABASE_ANON_KEY: 'TU_SUPABASE_ANON_KEY',
```

DESPUES (ejemplo):
```javascript
const CONFIG = {
    SUPABASE_URL: 'https://abcdefg.supabase.co',
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmciLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxMjM0NTY3OCwiZXhwIjoxOTI3OTIxNjc4fQ.abcdefghijklmnopqrstuvwxyz123456',
```

3. Guarda el archivo

---

## PASO 4: Crear las tablas en Supabase

1. En Supabase, en el menu izquierdo, busca el icono de "SQL Editor" (parece una terminal)
2. Click en "SQL Editor"
3. Click en "New query"
4. Abre el archivo `supabase-schema.sql` de este proyecto
5. Copia TODO el contenido
6. Pegalo en el editor de Supabase
7. Click en "Run" (abajo a la derecha)
8. Deberia decir "Success. No rows returned"

---

## PASO 5: Configurar permisos (RLS)

Las tablas ya tienen permisos configurados en el SQL, pero verifica:

1. En Supabase, ve a "Authentication" > "Policies"
2. Deberias ver las tablas: products, orders, ideas, web_requests, donations, settings
3. Cada una debe tener una policy que diga "enabled" para SELECT, INSERT, UPDATE, DELETE

---

## PASO 6: Probar!

1. Abre `index.html` en tu CELULAR
2. Haz un pedido de prueba
3. Abre `admin.html` en tu PC
4. Inicia sesion (admin / admin3d2026)
5. Ve a "Pedidos" - deberia aparecer el pedido de tu celular!

---

## SI NO QUIERES USAR SUPABASE (alternativa)

El sistema ahora tiene un respaldo por WhatsApp:

1. Cuando un cliente hace un pedido, aparece un toast con link "Enviar por WhatsApp"
2. Haces clic y se abre WhatsApp con todos los datos del pedido
3. Tu lo ves en tu celular

**Limitaciones sin Supabase:**
- No hay conexion automatica entre dispositivos
- Tienes que hacer clic en el link de WhatsApp para cada pedido/idea/mensaje
- El chat en vivo NO funciona entre dispositivos diferentes
- El admin NO ve los datos automaticamente

---

## RESUMEN

| Funcion | Sin Supabase | Con Supabase |
|---------|-------------|--------------|
| Pedidos | Se guardan local + link WhatsApp | Se sincronizan automatico |
| Ideas | Se guardan local + link WhatsApp | Se sincronizan automatico |
| Solicitudes Web | Se guardan local + link WhatsApp | Se sincronizan automatico |
| Chat en vivo | NO funciona entre dispositivos | Funciona en tiempo real |
| Productos | Solo los que pongas en codigo | Los gestionas desde admin |

---

## SOPORTE

Si tienes problemas:
1. Abre la consola del navegador (F12)
2. Mira si hay errores en rojo
3. Verifica que las credenciales de Supabase esten bien pegadas
4. Verifica que el SQL se ejecuto correctamente
