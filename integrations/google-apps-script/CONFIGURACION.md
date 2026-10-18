# Enviar testimonios a Gmail con Google Apps Script

## 1. Crear el script

1. Abre https://script.google.com con el Gmail que administrará Ensueño.
2. Crea un proyecto nuevo llamado `Ensueño - Testimonios`.
3. Reemplaza el contenido de `Code.gs` por el archivo `Code.gs` de esta carpeta.
4. Guarda el proyecto.

## 2. Configurar las propiedades privadas

En **Configuración del proyecto → Propiedades de la secuencia de comandos**, agrega:

- `ADMIN_EMAIL`: el Gmail que recibirá los testimonios.
- `WEBHOOK_SECRET`: un valor largo y aleatorio. Puedes generarlo en Terminal con `openssl rand -hex 32`.
- `IMAN_IMAGE_URL`: la URL pública HTTPS de la imagen de I-Man. Cuando publiques la web será `https://TU-DOMINIO/images/i-man-email.png`.

El valor de `WEBHOOK_SECRET` debe ser exactamente igual al configurado como `GOOGLE_APPS_SCRIPT_SECRET` en la web.

Apps Script descarga `IMAN_IMAGE_URL` al recibir el formulario y la integra dentro del correo. Por eso la imagen se muestra en Gmail sin depender de una carga externa posterior.

## 3. Publicar como aplicación web

1. Pulsa **Implementar → Nueva implementación**.
2. Selecciona **Aplicación web**.
3. Configura **Ejecutar como: Yo**.
4. En acceso, selecciona la opción que permita ejecutar la aplicación sin iniciar sesión.
5. Autoriza el permiso para enviar correos.
6. Copia la URL terminada en `/exec`.

## 4. Conectar la web local

Crea `.env.local` en la raíz de `UN_SUEÑO`:

```env
GOOGLE_APPS_SCRIPT_URL=https://script.google.com/macros/s/ID_DEL_DESPLIEGUE/exec
GOOGLE_APPS_SCRIPT_SECRET=el_mismo_valor_de_WEBHOOK_SECRET
```

Reinicia el proyecto después de guardar las variables:

```bash
npm run dev
```

Luego envía un testimonio desde la web y revisa la bandeja de entrada y Spam del Gmail administrativo.
