# Guía de Empaquetado y Despliegue de Frontend (Angular ➔ Cloudflare Pages)

Esta documentación describe el flujo oficial para compilar (build) y desplegar comandos de producción de la aplicación frontend `school-frontend` en el entorno de servidor (Hosting) gestionado por **Cloudflare Pages**. 

Cualquier desarrollador que tenga acceso al código fuente puede seguir estos pasos si el sistema requiere una actualización manual.

> **Importante**
> El proyecto está acoplado con **Angular 18+ (Standalone)** y utiliza **Wrangler** (la CLI nativa de Cloudflare) para transferir los estáticos a la web.

---

## 1. Prerrequisitos del Sistema

Antes de iniciar el despliegue, el equipo del desarrollador debe contar con:
- **Node.js** instalado (v18 o superior recomendado).
- Consola compatible con **PowerShell**, Bash o Zsh.
- Acceso a las credenciales de la API de Cloudflare del proyecto Desailly.

---

## 2. Preparación y Compilación (Build)

El primer paso es transpirar y minimizar los elementos del código (TypeScript, SCSS, HTML) en archivos estáticos listos para cualquier navegador.

1. Abre tu terminal y sitúate estrictamente en el directorio del frontend:
   ```powershell
   cd C:\Ruta\Al\Proyecto\front\school-frontend
   ```
2. Instala dependencias si es la primera vez que clonas el proyecto:
   ```powershell
   npm install
   ```
3. Ejecuta el comando de construcción en **Modo de Producción**:
   ```powershell
   npm run build
   ```
   *Nota: Por defecto, esto ejecuta `ng build`. Angular aplicará Tree Shaking y minificación extrema.*

### Verificación del Build
Una vez concluido el proceso en la consola (marcará "Success"), asegúrate de que el sistema generó correctamente la carpeta de salida, típicamente en: 
📂 `dist/school-frontend/browser`

---

## 3. Configuración de Credenciales (Sesión)

Cloudflare necesita comprobar que tienes permiso administrativo para sobreescribir la página oficial (`desaiservr.fun`).

Existen dos maneras de autenticarse:

### Opción A (Para Entornos Locales / Recomendado):
Si es primera vez, inicia sesión interactiva en tu navegador.
```powershell
npx wrangler login
```
*Se abrirá una página para que autorices el acceso a tu cuenta de Cloudflare con un clic.*

### Opción B (Claves de Entorno Fijas):
Si tienes múltiples proyectos o usas automatización, inyecta las variables de entorno en la terminal activa antes de desplegar (usar la síntaxis de PowerShell):
```powershell
$env:CLOUDFLARE_API_TOKEN="cfut_Wz7D9SGWeItLUYcicUwR7aQh7MOrKP0AbjPCRLrK9c359f27"
$env:CLOUDFLARE_ACCOUNT_ID="d8e8b60171f0fd4fd34c895ba23fe4fc"
```

---

## 4. Despliegue Final (Deploy)

Una vez que comprobamos que el Build (`dist/.../browser`) existe y tienes credenciales, ejecutamos el despliegue indicándole a Wrangler qué proyecto apuntar y qué recursos llevarse.

Ejecuta exactamente el siguiente comando en la ventana donde generaste el build:

```powershell
npx wrangler pages deploy dist/school-frontend/browser --project-name school-frontend
```

### Proceso de Respuesta:
1. Wrangler confirmará los archivos cambiados (*Uploading / Lazy chunks*).
2. Si Wrangler pide instalación o solicita un `Ok to proceed (y/n)?`, presiona **`y`** y presiona `Enter`.
3. Al finalizar, mostrará un mensaje final de confirmación `✨ Success!` y proporcionará las URL asociadas.

> **Cuidado de Caché:** 
> Cuando se actualiza Cloudflare, la propagación es inmediata en muchos de sus servidores perimetrales, pero para los usuarios que acaban de entrar, puede tardar unos escasos minutos en mostrar que se actualizó o requerirán hacer un reseteo de caché (`Ctrl + F5`).

---

## 5. Script Completo "Todo en Uno" (PowerShell)

Para usuarios de Windows trabajando en PowerShell, pueden ahorrar tiempo uniendo los comandos. Este es el molde maestro de producción usado previamente:

```powershell
# 1. Empaquetar
npm run build; 

# 2. Configurar Acceso
$env:CLOUDFLARE_API_TOKEN="cfut_Wz7D9SGWeItLUYcicUwR7aQh7MOrKP0AbjPCRLrK9c359f27"; 
$env:CLOUDFLARE_ACCOUNT_ID="d8e8b60171f0fd4fd34c895ba23fe4fc"; 

# 3. Empujar a la web
npx wrangler pages deploy dist/school-frontend/browser --project-name school-frontend
```
