# CONFIGURACION DE PAGOS CON STRIPE

## YA TIENES LA CLAVE PUBLICA PUESTA
Tu clave publica de Stripe ya esta en `js/config.js`:
```
pk_live_51TSJFbRsMQje2ZkMG6tpwzSwf8HsmPkQmP45tH2wXb6CVEsa3sSJMPrFyDyPu4vVQH4OBOVDeMYYqitKLy3DJhfU00Fqd0xLIC
```

## PERO FALTA CONFIGURAR EL BACKEND

Stripe necesita un servidor para procesar pagos de forma segura. Como usas Supabase, vamos a crear una **Edge Function**.

---

## PASO 1: Obtener tu Clave Secreta de Stripe

1. Ve a https://dashboard.stripe.com
2. Inicia sesion con tu cuenta
3. Ve a **Developers** > **API keys** (menu izquierdo)
4. Veras dos claves:
   - **Publishable key**: `pk_live_...` (esta ya la tenemos)
   - **Secret key**: `sk_live_...` (esta es la que necesitamos)
5. Copia la **Secret key** (empieza con `sk_live_`)

---

## PASO 2: Instalar Supabase CLI (si no lo tienes)

Abre PowerShell o CMD y ejecuta:

```powershell
npm install -g supabase
```

O descarga el instalador desde: https://supabase.com/docs/guides/cli

---

## PASO 3: Iniciar sesion en Supabase CLI

```powershell
supabase login
```

Se abrira el navegador para autorizar.

---

## PASO 4: Vincular tu proyecto

```powershell
cd C:\Users\jegot\Desktop\impresiones3d-web
supabase link --project-ref wbjphgrtbervyqgxtzkw
```

---

## PASO 5: Poner tu clave secreta de Stripe

```powershell
supabase secrets set STRIPE_SECRET_KEY=sk_live_TU_CLAVE_SECRETA_AQUI
```

Reemplaza `sk_live_TU_CLAVE_SECRETA_AQUI` con tu clave secreta real de Stripe.

---

## PASO 6: Desplegar la Edge Function

```powershell
supabase functions deploy create-checkout
```

Esto sube la funcion a Supabase.

---

## PASO 7: Probar los pagos

1. Abre `index.html`
2. Haz una donacion o intenta comprar un producto
3. Deberia abrirse Stripe Checkout
4. Usa una tarjeta de prueba: `4242 4242 4242 4242`
5. Fecha: cualquier fecha futura
6. CVV: cualquier numero de 3 digitos

---

## ALTERNATIVA: USAR STRIPE PAYMENT LINKS (MAS FACIL)

Si no quieres configurar la Edge Function, puedes usar **Payment Links** de Stripe:

1. Ve a https://dashboard.stripe.com
2. Ve a **Payment Links** > **Create**
3. Crea un link de pago por cada producto/donacion
4. Copia el link (algo como `https://buy.stripe.com/...`)
5. Reemplaza en el codigo los botones de pago con esos links

Ejemplo en `js/stripe.js`:
```javascript
// En lugar de llamar a la Edge Function, redirige al Payment Link
window.location.href = 'https://buy.stripe.com/TU_LINK_AQUI';
```

---

## RESUMEN

| Metodo | Dificultad | Tiempo |
|--------|-----------|--------|
| Edge Function (recomendado) | Media | 10 minutos |
| Payment Links | Muy facil | 5 minutos |

---

## SI TIENES PROBLEMAS

1. Verifica que la clave secreta este bien puesta en Supabase
2. Verifica que la Edge Function se desplego correctamente
3. Abre la consola del navegador (F12) y mira si hay errores
4. Verifica que tu cuenta de Stripe este activa (no en modo test)
