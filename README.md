# Pedido de tamales

Formulario móvil estático que prepara el pedido y abre WhatsApp al número **56 6796 8039**.

## Publicar en GitHub Pages

1. Crea un repositorio nuevo en GitHub.
2. Sube `index.html`, `styles.css` y `app.js` (también puedes subir este README).
3. En el repositorio, abre **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Selecciona la rama `main` y la carpeta `/ (root)`, y guarda.
6. GitHub mostrará el enlace público del formulario.

## Cómo funciona

- El cliente captura nombre, celular y cantidades.
- Las cantidades se escriben manualmente; se aceptan enteros desde 0 en adelante. También incluye vaso de atole, que se agrega por separado al mensaje de WhatsApp.
- Los sabores con cantidad 0 no aparecen en el mensaje.
- Si la cantidad de “Otro” es mayor que 0, debe especificarse el sabor.
- Al pulsar “Enviar pedido por WhatsApp”, se abre WhatsApp con el mensaje preparado. El cliente debe pulsar **Enviar** en WhatsApp.

## Importante sobre el concentrado

Esta versión no guarda los pedidos en una base de datos ni en Google Sheets: únicamente prepara y envía el mensaje a WhatsApp. Para tener un concentrado automático de todos los pedidos se necesita agregar una conexión de almacenamiento, por ejemplo Google Sheets mediante Google Apps Script.

El número receptor está configurado en `app.js` como `525667968039`.
