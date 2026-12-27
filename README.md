# Planeando Parques

Web para comparar dónde sale más barata la entrada de cada parque y calcular cuánto cuesta de verdad un día en él. Esta guía explica los cambios habituales sin saber programar.

Casi todo se cambia en dos archivos:

- `data/parques.json`: los parques, sus precios y sus enlaces.
- `configuracion.mjs`: tu usuario de GitHub, el dominio y tus datos legales.

**Cómo editar un archivo en GitHub:** ábrelo, pulsa el lápiz, haz el cambio y pulsa **Commit changes**. En unos minutos la web se actualiza sola. Puedes ver cómo va en la pestaña **Actions**: verde es publicado, rojo es que hay un error. Si sale rojo, la web publicada no cambia; entra en el aviso y verás qué dato falla.

## Cambiar un precio o añadir una web de venta

Cada parque tiene una lista `ofertas` en `data/parques.json`, con una entrada por web: la oficial y los vendedores. El comparador ordena esas webs por precio y la ficha muestra la más barata. No hay que tocar nada más.

1. Busca el parque y su bloque `"ofertas"`.
2. Cambia las cifras de la web que corresponda. Usa **punto** para los decimales y no pongas comillas ni €:

   ```json
   "precioAdulto": 29.90,
   "precioNino": 24.90,
   ```

3. Pon la fecha en que lo miraste, como `"fecha": "2027-01-15"`, y en `nota` lo que se ve en la web: condiciones, tarifa según fechas, a qué edad es el precio de niño.
4. Para añadir una web, copia una entrada entera dentro de `ofertas` y cambia `vendedor`, `tipo` (`oficial` o `vendedor`), `enlace` (la página donde se ve el precio) y las cifras.

Reglas:
- Si no sabes un precio, escribe `null`. La web aparecerá como "sin precio" y no contará como la más barata. No escribas 0.
- Solo cuentan precios que hayas visto en la web. Para la comparación usamos la entrada general de un día, para adulto y para niño. Packs, bonos, combinados y entradas de tarde no van aquí.
- En empate gana la web que tiene precio de niño y, si sigue el empate, la oficial.
- Si la oferta tiene fecha límite, añade `"hasta": "2026-12-31"`. Cuenta ese día incluido; al siguiente deja de contar sola, aunque no se vuelva a publicar la web.

## Cambiar el parking

El parking (precio por coche y día) lleva su propia fuente y su propia fecha:

```json
"parking": {
  "precio": 16,
  "fuente": "Parque Warner",
  "enlace": "https://www.parquewarner.com/horarios-y-precios/precios",
  "fecha": "2026-12-27",
  "nota": "Turismo. Parking cubierto: 19 €."
},
```

- `nota` es opcional.
- Si la web oficial dice que es gratuito, cambia la línea de `precio` por `"gratis": true`. No escribas 0.
- Si no lo sabes, `"parking": null`; la web dirá "Consultar en la web oficial".

## Enlace de afiliado

En la entrada de `ofertas` de esa web, añade `"afiliado": true` y pon el enlace de afiliado en `enlace`. El botón pasa a llevar `rel="sponsored"` y aparece el aviso de comisión. Para quitarlo, pon `false` o bórralo.

## Añadir un parque

1. En `data/parques.json`, copia un parque entero, desde su `{` hasta su `}`, y pégalo detrás de otro. Entre parque y parque va una coma; detrás del último, no.
2. Cambia los datos. Estos son los que necesitan explicación:
   - `id`: aparece en la dirección de la página. Solo minúsculas sin tilde, números y guiones. No lo cambies después, o se romperán los enlaces.
   - `zona`: provincia o país.
   - `tipo`: `tematico`, `atracciones` o `acuatico`.
   - `edadesNino`: por ejemplo `"de 4 a 10 años"`.
   - `notaParking`: opcional, una frase sobre el parking si no tienes un precio fiable (con `parking` en `null`).
   - `ofertas`: una entrada por web de venta (ver «Cambiar un precio»). Pon siempre la web oficial, aunque no tenga precio.
   - `cierre` y `reapertura`: para el aviso «Cerrado por temporada». `cierre` es el último día abierto (`2027-01-06`) y `reapertura`, el día en que vuelve a abrir (`2027-02-19`). El aviso sale y se quita solo. Si el parque ya está cerrado, basta con `reapertura`.
   - `temporada`, `comoLlegar`, `consejos` y `preguntas`: los textos de la página. Pon solo lo que hayas comprobado.

La fila del comparador, la ficha del parque y la calculadora se crean solas.

## Añadir una guía

En la carpeta `src/guias`, copia la que hay y ponle otro nombre, que será su dirección. Cambia los datos de arriba y el texto. Los precios de la tabla salen de `data/parques.json`, así que no los escribas en el texto.

## Cambiar el menú

Los enlaces de la barra de arriba están en `src/layouts/Base.astro`, en la lista `menu` (ahora son Inicio, Comparador, Guías y Sobre la web). El botón oscuro «Calcular mi día» está en la misma cabecera, en ese archivo. Para cambiar un nombre, edita esa lista. Para añadir un enlace, crea primero su página dentro de `src/pages` y después añádela a la lista. El pie tiene sus propios enlaces, en las listas «Explorar» e «Información» del mismo archivo.

## Publicar por primera vez

1. Completa tus datos legales en `configuracion.mjs` y revisa los textos.
2. Con una cuenta gratuita, el repositorio tiene que ser público: **Settings → General → Change visibility**. Cualquiera podrá ver los archivos.
3. En **Settings → Pages**, en **Source**, elige **GitHub Actions**.
4. En la pestaña **Actions**, abre "Publicar la web" y pulsa **Run workflow**.

Hasta que no hagas el paso 3, no se publica nada.

La web estará en `https://alejandro-sanchez03.github.io/planeandoparques/`. Google no la mostrará hasta que lo actives en `configuracion.mjs` (`visibleEnGoogle`).

## Conectar el dominio planeandoparques.es

1. Compra el dominio.
2. En la web donde lo compraste, crea los registros DNS que indica la [guía de GitHub](https://docs.github.com/es/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
3. En GitHub, en **Settings → Pages → Custom domain**, escribe `planeandoparques.es` y guarda. Cuando te deje, marca **Enforce HTTPS**.
4. En `configuracion.mjs`, cambia esta línea:

   ```js
   dominio: 'planeandoparques.es',
   ```

Con ese último cambio se actualizan las direcciones. Haz los pasos 3 y 4 seguidos: entre uno y otro la web se ve mal.

Google seguirá sin mostrarla hasta que los textos legales estén completos y pongas `visibleEnGoogle: true` en el mismo archivo. Entonces, da de alta `https://planeandoparques.es/sitemap.xml` en Google Search Console.

## Antes de publicar: textos legales

El aviso legal, la privacidad y las cookies son **borradores**. Rellena tus datos en `titular`, dentro de `configuracion.mjs`, y el plazo pendiente en `src/pages/privacidad.astro`. Pide a un profesional que los revise.

Cuando sean definitivos, quita la palabra `borrador` al principio de `src/pages/aviso-legal.astro`, `privacidad.astro` y `cookies.astro`. Desaparecerá el aviso amarillo y Google podrá mostrarlos.

## Para quien sepa programar

Astro estático, Node 22.23.4 o superior. `npm install`, `npm run dev` para verla en local y `npm run comprobar` para pasar las pruebas, generar la web y revisar los enlaces.
