# Planeando Parques

Web para calcular cuánto cuesta de verdad un día en un parque. Esta guía explica los cambios habituales sin saber programar.

Casi todo se cambia en dos archivos:

- `data/parques.json`: los parques, sus precios y sus enlaces.
- `configuracion.mjs`: tu usuario de GitHub, el dominio y tus datos legales.

**Cómo editar un archivo en GitHub:** ábrelo, pulsa el lápiz, haz el cambio y pulsa **Commit changes**. En unos minutos la web se actualiza sola. Puedes ver cómo va en la pestaña **Actions**: verde es publicado, rojo es que hay un error. Si sale rojo, la web publicada no cambia; entra en el aviso y verás qué dato falla.

## Cambiar un precio

1. Abre `data/parques.json` y busca el parque.
2. Cambia el precio. Usa **punto** para los decimales y no pongas comillas ni €:

   ```json
   "precioAdulto": 29.90,
   ```

3. Actualiza también de dónde sale y cuándo lo miraste:

   ```json
   "fuentePrecio": "Web oficial",
   "fechaRevision": "2027-01-15",
   ```

La fuente y la fecha valen para los tres precios del parque: `precioAdulto`, `precioNino` y `parking`. Si no sabes uno, escribe `null`. La web pondrá "Consultar en la web oficial". No escribas 0.

Si pones "Web oficial" como fuente, desaparece el aviso de "Sin confirmar en la web oficial".

## Poner un enlace de afiliado

En el parque, cambia `null` por tu enlace entre comillas:

```json
"enlaceAfiliado": "https://ejemplo.com/tu-enlace",
```

El botón pasa a llamarse "Ver entradas" y el aviso de afiliado aparece solo. Para quitarlo, vuelve a poner `null`.

## Añadir un parque

1. En `data/parques.json`, copia un parque entero, desde su `{` hasta su `}`, y pégalo detrás de otro. Entre parque y parque va una coma; detrás del último, no.
2. Cambia los datos. Estos son los que necesitan explicación:
   - `id`: aparece en la dirección de la página. Solo minúsculas sin tilde, números y guiones. No lo cambies después, o se romperán los enlaces.
   - `zona`: provincia o país.
   - `tipo`: `tematico`, `atracciones` o `acuatico`.
   - `edadesNino`: por ejemplo `"de 4 a 10 años"`.
   - `notaParking`: opcional, una frase sobre el parking si no tienes un precio fiable.
   - `temporada`, `comoLlegar`, `consejos` y `preguntas`: los textos de la página. Pon solo lo que hayas comprobado.

La tarjeta, la página y la calculadora se crean solas.

## Añadir una guía

En la carpeta `src/guias`, copia la que hay y ponle otro nombre, que será su dirección. Cambia los datos de arriba y el texto. Los precios de la tabla salen de `data/parques.json`, así que no los escribas en el texto.

## Cambiar el menú

Los botones del menú de arriba están en `src/layouts/Base.astro`, en la lista `menu`. Para cambiar un nombre, edita esa lista. Para añadir una pestaña, crea primero su página dentro de `src/pages` y después añádela a la lista.

## Publicar por primera vez

1. Completa tus datos legales en `configuracion.mjs` y revisa los textos.
2. Con una cuenta gratuita, el repositorio tiene que ser público: **Settings → General → Change visibility**. Cualquiera podrá ver los archivos.
3. En **Settings → Pages**, en **Source**, elige **GitHub Actions**.
4. En la pestaña **Actions**, abre "Publicar la web" y pulsa **Run workflow**.

Hasta que no hagas el paso 3, no se publica nada.

La web estará en `https://alejandro-sanchez03.github.io/planeandoparques/`. Google no la mostrará hasta que actives el dominio.

## Conectar el dominio planeandoparques.es

1. Compra el dominio.
2. En la web donde lo compraste, crea los registros DNS que indica la [guía de GitHub](https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
3. En GitHub, en **Settings → Pages → Custom domain**, escribe `planeandoparques.es` y guarda. Cuando te deje, marca **Enforce HTTPS**.
4. En `configuracion.mjs`, cambia esta línea:

   ```js
   dominio: 'planeandoparques.es',
   ```

Con ese último cambio, las direcciones se actualizan y Google ya puede mostrar la web. Después, da de alta `https://planeandoparques.es/sitemap.xml` en Google Search Console.

## Antes de publicar: textos legales

El aviso legal, la privacidad y las cookies son **borradores**. Rellena tus datos en `titular`, dentro de `configuracion.mjs`, y el plazo pendiente en `src/pages/privacidad.astro`. Pide a un profesional que los revise.

Cuando sean definitivos, quita la palabra `borrador` al principio de `src/pages/aviso-legal.astro`, `privacidad.astro` y `cookies.astro`. Desaparecerá el aviso amarillo y Google podrá mostrarlos.

## Para quien sepa programar

Astro estático, Node 22.23.4 o superior. `npm install`, `npm run dev` para verla en local y `npm run comprobar` para pasar las pruebas, generar la web y revisar los enlaces.
