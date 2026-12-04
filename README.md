# Santiago Massieri — one-pager

Sitio estático (HTML + CSS + JS, sin build, sin backend, sin base de datos).

```
index.html          contenido de la página, incluido el código Python de los 3 proyectos
css/styles.css      todos los estilos
js/runner.js        motor que ejecuta los scripts de Python en el navegador
js/lab.js           abre y cierra el panel del Laboratorio (no ejecuta nada)
js/anim.js          animaciones de entrada al hacer scroll
cv/                 CV en PDF, español e inglés (los que descargan los botones)
img/                imagen de preview para compartir el link (ver img/LEEME.txt)
vercel.json         headers de caché para el deploy
```

## El CV

Los botones del header (y la fila "CV" de Contacto) descargan estos dos archivos:

```
cv/Santiago-Massieri-CV-ES.pdf
cv/Santiago-Massieri-CV-EN.pdf
```

Para actualizar el CV, se reemplazan **a mano** por la versión nueva, respetando
exactamente esos nombres: así los botones siguen funcionando sin tocar el HTML.

La versión de una columna para portales con filtros ATS no va en la página.

## Las animaciones

`js/anim.js` hace aparecer los elementos con un desplazamiento corto cuando entran en
pantalla. Tres cosas deliberadas:

- **Nada queda invisible nunca.** El CSS solo esconde los elementos si `<html>` tiene la
  clase `js` (que se agrega en el `<head>`), así que si el script no carga se ve todo.
  Además hay un barrido de respaldo: si el scroll pega un salto grande y el
  IntersectionObserver no llega a ver el cruce, el elemento se revela igual.
- **Respeta `prefers-reduced-motion`.** Si el sistema pide menos movimiento, no se anima
  nada y todo aparece visible de entrada.
- **Una sola vez por elemento.** No se re-animan al volver a subir.

Para cambiar la intensidad: `PASO` (retardo entre elementos de un grupo) en `js/anim.js`,
y la distancia del desplazamiento en `.js .reveal { transform: translateY(14px) }` dentro
de `css/styles.css`.

Para animar un elemento nuevo, agregale la clase `reveal`. Si querés que un grupo entre
escalonado, poné `data-stagger` en el contenedor. Con un número (`data-stagger="90"`) ese
grupo usa ese retardo en ms en vez de `PASO`. Con `data-juntos`, el grupo entra entero
apenas asoma cualquiera de sus elementos (lo usan los 4 pasos de la tarjeta de CEDEARs,
para que en celular no aparezcan de a uno al scrollear).

La línea que une los 4 pasos son tramos `::after` de cada paso, que se dibujan una sola
vez en menos de 1 s. Sus tiempos están en `css/styles.css`, junto a `.proceso`.

## Ver el sitio localmente

Parado en esta carpeta:

```bash
python -m http.server 4321
```

y entrá a `http://localhost:4321`.

> Abrirlo con doble clic (`file://`) también muestra la página, pero conviene el
> server local para probar las consolas en las mismas condiciones que en Vercel.

## Las consolas interactivas

Los tres scripts del "Laboratorio de Python" son tres tarjetas chicas con
"▶ Ejecutar" y "Ver código". Al tocar uno, se abre debajo de la fila un panel
compartido con la consola (donde el visitante corre el script de verdad y tipea sus
propios números) o el código de ese script. Se ve un script por vez.

El panel lo abre y lo cierra `js/lab.js`; la ejecución es toda de `runner.js`, que
no sabe nada del panel. `lab.js` se carga antes que `runner.js` para que el panel ya
esté abierto cuando la consola empieza a escribir.

**Un detalle que no hay que romper:** `runner.js` lee el nombre del archivo subiendo
desde el botón Ejecutar hasta un elemento con clase `frame` y buscando adentro un
`.frame-file` con el texto `python <archivo>`. Por eso cada tarjeta tiene la clase
`frame` y un `.frame-file` que se ve como `interes_compuesto.py`: el `python ` está en
el HTML dentro de un `<span class="lab-cmd">` oculto. Si se saca, `runner.js` falla al
ejecutar.

Eso funciona con [Pyodide](https://pyodide.org): CPython compilado a
WebAssembly, corriendo entero en el navegador. No hay servidor ejecutando nada.

Detalles que conviene saber:

- **El código que se muestra es el que se ejecuta.** `runner.js` lee el texto del
  bloque de código (`textContent`), así que no hay dos copias que se puedan
  desincronizar. Funciona igual con el código cerrado: el panel lo esconde, pero
  sigue en el DOM. Para actualizar un script, editás el bloque
  `<code id="codigo-N">` en `index.html` y listo.
- **Pyodide se descarga recién al primer clic en "▶ Ejecutar"** (pesa varios MB).
  Después queda en caché del navegador y las corridas siguientes son inmediatas.
- **Dos adaptaciones automáticas** al correr en el navegador, hechas por
  `runner.js` sobre el texto del script, sin tocar la lógica:
  - `input(...)` → `await __ainput(...)`, porque en el navegador no se puede
    bloquear esperando al teclado. El script se corre con `runPythonAsync`.
  - `os.system('cls')` → `__clear()`, que limpia el div de la consola en vez de
    la pantalla de una terminal de Windows.
- **Corre un script por vez.** Si arrancás otro, el anterior se detiene solo.
- **Tope de salida**: si un script imprime más de 4000 líneas (por ejemplo, si
  alguien pide 5000 años de simulación) la ejecución se corta sola para no
  colgar la pestaña.

### Si querés editar un script

El código vive dentro de `<pre class="code"><code id="codigo-N">` en `index.html`.
Dos cuidados:

1. Las líneas van **pegadas al margen izquierdo** del archivo HTML. Si las
   indentás para que "quede prolijo", esa indentación pasa a ser parte del
   código Python y rompe la ejecución.
2. Un `<` literal hay que escribirlo `&lt;` y un `&`, `&amp;` (el `>` se puede
   dejar tal cual, pero está escrito como `&gt;` por prolijidad).

## Dependencias externas

Se cargan por CDN, no hay nada instalado:

- Schibsted Grotesk, desde Google Fonts, con `display=swap` (el texto se ve de entrada
  con la fuente del sistema y cambia cuando termina de bajar).
- Pyodide, desde `cdn.jsdelivr.net` (se pide sólo al ejecutar).
- highlight.js, desde `cdnjs.cloudflare.com` (resaltado del código). El tema de colores
  es propio, está al final de la sección del Laboratorio en `css/styles.css`.

Si alguno no carga, la página sigue funcionando: la tipografía cae a la del sistema,
el código se ve sin colores y la consola avisa que no pudo cargar Python.

## Cambiar textos

Todo el texto está en `index.html`, en secciones marcadas con comentarios
(`<!-- ============ PROYECTOS ============ -->`, etc.).

Para sumar una herramienta, agregá un `<li class="chip">Nombre</li>` dentro de `<ul class="chips">`.

## Deploy

El sitio está en **https://santiago-massieri.vercel.app** y se publica solo.

El repo `santiagomassieri1/pagina-propia` está conectado al proyecto de Vercel
`santiago-massieri`. Cada push a la rama `main` dispara un deploy a producción:

```bash
git add -A
```

```bash
git commit -m "lo que cambiaste"
```

```bash
git push
```

No hay build: es un sitio estático y Vercel sirve los archivos tal cual. No configures
build command ni output directory.

Si algún deploy falla, el detalle está en el panel de Vercel, en la pestaña
*Deployments* del proyecto.

## Colores

Están todos como variables al principio de `css/styles.css`. Es la misma paleta del
banner de LinkedIn:

```css
--navy:       #13233F;  /* texto principal y títulos */
--teal:       #1F8A7E;  /* acento: íconos, líneas, foco, detalles */
--teal-ink:   #17756B;  /* links y botones con texto */
--teal-light: #5CC9BA;  /* acento sobre fondos oscuros (consola) */
--bg:         #F6F5F1;  /* fondo cálido */
```

Los tres verdes son el mismo color de marca en tres luminosidades. `#1F8A7E` no llega
al contraste mínimo AA como texto chico (3,9:1 sobre el fondo), así que donde hay
texto se usa `#17756B` (5,1:1), y sobre la consola oscura `#5CC9BA` (8,7:1).
