# Mi Inventario

App web instalable (PWA) para llevar el inventario de la casa o del negocio y armar la lista de compras. Funciona **sin internet** y guarda todo en el celular.

- Sumas y restas cantidades con los botones − y +
- Cuando un producto llega a **0** pasa solo a **Compras**. Si queda **1**, lo envías con el botón del carrito o deslizando la tarjeta a la derecha
- Puedes filtrar por **marca** y buscar por nombre o marca
- En Compras marcas lo que compraste y con **Ya lo compré** se suma al inventario
- Exporta a PDF en **58 mm**, **80 mm** (mini impresora POS, en blanco y negro y con cuadros para marcar) o tamaño **carta**

## Stack

React 18 + Vite 5, vite-plugin-pwa (service worker y manifest), jsPDF y la fuente Nunito incluida en el proyecto (no necesita internet). Los datos van en `localStorage`.

```
src/
  App.jsx              pantallas y lógica de la interfaz
  store.js             estado (useReducer) y guardado en el celular
  pdf.js               PDF en carta y tiquete térmico, y compartir
  components/          ItemCard (deslizar), ItemForm, PdfOptions, Sheet, Stepper, Icon
```

## Probarla en tu computador

```bash
npm install
npm run dev
```

Para abrirla desde el celular, conéctalo al mismo wifi y entra a la dirección "Network" que muestra la terminal.

## Publicarla gratis en GitHub Pages

1. Crea un repositorio en GitHub, por ejemplo `mi-inventario`, y sube este proyecto a la rama `main`.
2. En el repositorio ve a **Settings → Pages** y en **Source** elige **GitHub Actions**.
3. Cada vez que subas cambios, el flujo `.github/workflows/deploy.yml` la compila y la publica. Al terminar la verás en `https://TU-USUARIO.github.io/mi-inventario/`.

## Instalarla en Android

1. Abre la dirección en **Chrome**.
2. Toca el menú ⋮ y luego **Instalar app** (o **Agregar a pantalla principal**).
3. Queda con su ícono como cualquier app. Después de abrirla una vez, ya funciona sin internet.

## Imprimir en la mini impresora

Al tocar **PDF** eliges el tamaño y Android abre **Compartir**. Ahí escoges la app de tu impresora o **RawBT** (gratis en Play Store), que imprime PDF por Bluetooth en la mayoría de impresoras POS.

> Los datos quedan solo en ese celular. Si borras los datos de Chrome o desinstalas la app, se pierden.
