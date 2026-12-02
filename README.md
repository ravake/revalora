# REVALORA

**Elige el material de tu prenda sabiendo qué puedes afirmar sobre ella.**

REVALORA es una metodología interactiva para diseñadores de indumentaria y textil que están eligiendo materiales para una prenda concreta, ya sea para un encargo, una colección o un proyecto propio. Ayuda a decidir con información y a contarle al cliente, con honestidad, lo que se sabe y lo que todavía no se sabe de los materiales y del origen de la prenda.

**Úsala en línea:** https://ravake.github.io/revalora/

## El recorrido

| Etapa | Para qué sirve |
|---|---|
| 1. Tu prenda | Describir la prenda y sus límites reales: función, uso, presupuesto, disponibilidad y exigencias del proyecto. |
| 2. Reconocer | Registrar una primera elección intuitiva y reflexionar, con preguntas abiertas, sobre qué se supuso, qué se priorizó y qué quedó fuera. |
| 3. Explorar | Aprender sobre fibras y tejidos: propiedades, usos y límites, y qué parte de esa información depende del tejido o del proveedor. |
| 4. Contrastar | Examinar tensiones, consecuencias y responsabilidades a lo largo de la cadena de la prenda, desde el origen de la fibra hasta su fin de vida. |
| 5. Decidir | Tomar una decisión, o reconocer que aún no se puede, y preparar la etiqueta ampliada. |

El botón **Ver un ejemplo completo** muestra todo el recorrido respondido con un caso ficticio.

## La etiqueta ampliada de la prenda

El resultado es una etiqueta pensada para el cliente. Incluye la composición y sus porcentajes, el origen y la fabricación, el proveedor o la fuente, las certificaciones y los ensayos, el cuidado, la reparación, el fin de vida y la información pendiente. Cada dato se marca como:

- **Verificado**: comprobado con un documento, ensayo o certificado de ese tejido.
- **Declarado por proveedor**: lo afirma el proveedor u otra fuente, sin comprobación.
- **Estimado**: una aproximación o un dato típico de la fibra.
- **No disponible / pendiente**: todavía no se sabe.

Los datos desconocidos no se ocultan: aparecen como «No informado» o «Pendiente de confirmar». La etiqueta no es una certificación ética ni ambiental.

La etiqueta se puede imprimir o guardar en PDF y descargar como texto.

### Código QR y verificación

Cada etiqueta genera un código QR para imprimir en la etiqueta colgante o interior de la prenda. Al escanearlo, el teléfono abre la etiqueta ampliada en esta página.

- Los datos de la etiqueta viajan comprimidos dentro del propio enlace (`#e=...`). No se guardan en ningún servidor, y la parte después de `#` no se envía a GitHub.
- Las notas del proceso de diseño no se incluyen en el QR; quedan solo en el PDF y en el archivo de texto.
- Junto al QR se imprime un **código de control** (por ejemplo, `2550-1BEE`). Al escanear se muestra el mismo código. Si coinciden, la etiqueta en pantalla es la misma que se imprimió. El código no certifica que los datos sean ciertos.
- Mientras más texto tenga la etiqueta, más denso es el QR. La página indica el tamaño mínimo de impresión recomendado.

## Privacidad

REVALORA funciona entera en el navegador. Las respuestas se guardan solo en el navegador de quien la usa (`localStorage`) y se pueden borrar con **Empezar de nuevo**. No hay cuentas, servidor ni analítica.

## Uso local

No necesita instalación. Descarga el repositorio y abre `index.html` en el navegador. Para probarla como en internet, también puedes servir la carpeta:

```bash
python -m http.server 8000
```

y abrir http://localhost:8000.

## Publicar con GitHub Pages

1. En el repositorio, ve a **Settings → Pages**.
2. En **Build and deployment**, elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)`.
3. Guarda. En uno o dos minutos la página queda en https://ravake.github.io/revalora/.

Si publicas una copia en otra dirección, cambia `DEFAULT_PUBLIC_URL` en `js/app.js` y las etiquetas `canonical` y `og:url` en `index.html`, para que los QR apunten a tu versión.

## Estructura

```
index.html                 Página y las cinco etapas
css/styles.css             Estilos
js/data.js                 Materiales, glosario, cadena de la prenda, ejemplo y estados
js/app.js                  Navegación, guardado, etiqueta ampliada, QR y vista pública
js/vendor/qrcode.js        Generador de QR (qrcode-generator, MIT)
media/img/revalora-logo.png  Logo e ícono
media/fonts/               Tipografía Archivo (woff2) y su licencia
```

Tecnología: HTML, CSS y JavaScript sin frameworks ni dependencias de compilación.

## Sobre el contenido

La información sobre fibras es general y orientativa. Las propiedades reales de un tejido dependen del hilado, la construcción, el acabado y el proveedor, y deben confirmarse con fichas técnicas y ensayos.

## Créditos

- Generador de QR: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), de Kazuhiko Arase, con licencia MIT (ver `js/vendor/LICENSE-qrcode-generator.txt`). «QR Code» es una marca registrada de DENSO WAVE INCORPORATED.
- Tipografía: [Archivo](https://fonts.google.com/specimen/Archivo), de Omnibus-Type, con licencia SIL Open Font License (ver `media/fonts/OFL.txt`). Los archivos de la fuente se incluyen en el repositorio, así que la página no depende de servicios externos.
