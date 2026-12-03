# Etiquetas publicadas

Esta carpeta guarda las etiquetas ampliadas que se abren con el **QR simple**.

Cada archivo se llama como el código de control de la etiqueta, sin guion (por ejemplo, `F9350E5B.json` corresponde al código `F935-0E5B`). Al escanear el QR, la página busca el archivo con ese nombre y comprueba que su contenido produzca el mismo código. Si alguien modifica el archivo después de imprimir el QR, la página lo detecta y no muestra la etiqueta.

## Cómo publicar una etiqueta

1. En REVALORA, genera la etiqueta y descarga el archivo `.json` desde la sección «Etiqueta en línea».
2. En GitHub, entra a esta carpeta y súbelo con **Add file → Upload files**.
3. Espera un par de minutos y abre el enlace del QR para comprobarlo.

No edites el contenido de los archivos: cualquier cambio, aunque sea un espacio, hace que la etiqueta deje de coincidir con su QR. Si necesitas corregir algo, genera una etiqueta nueva y un QR nuevo.

`9F99C3D5.json` es la etiqueta del ejemplo completo (datos ficticios). `F9350E5B.json` es la versión anterior del mismo ejemplo: se conserva para que los QR ya impresos sigan funcionando.
