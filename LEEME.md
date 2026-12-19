# Rompecocos: guía para publicar

Web estática de juegos de lógica en español. No usa servidor, base de datos ni librerías de terceros, así que se puede alojar gratis.

## Qué hay
| Página | Juego |
|---|---|
| `index.html` | Portada |
| `sudoku.html` | Sudoku del día y libre, 4 niveles, notas, pistas y botón «Comprobar» |
| `solitario.html` | Solitario Klondike, robar de 1 o de 3, deshacer y autocompletar |
| `buscaminas.html` | Buscaminas en 3 niveles, con banderas por pulsación larga en el móvil |
| `sopa-de-letras.html` | Sopa de letras del día con 16 temas españoles |
| `rueda-de-reconocimiento.html` | **NUEVO**: un caso de deducción al día con humor, totalmente ficticio |
| `privacidad.html`, `aviso-legal.html`, `sobre-nosotros.html` | Plantillas legales: **rellena lo que va entre [CORCHETES]** |

## Antes de publicar
1. Cambia la fecha `LANZAMIENTO` en `js/comun.js` al día en que publiques, para que el primer caso sea el «#1».
2. Rellena tus datos en las tres páginas legales (AdSense las revisa).

## Publicarla gratis en GitHub Pages
1. Crea una cuenta en github.com y un repositorio público (por ejemplo `rompecocos`).
2. Sube **el contenido** de esta carpeta (no la carpeta entera) con «Add file → Upload files».
3. Ve a Settings → Pages → «Deploy from a branch» → rama `main`, carpeta `/ (root)`.
4. En unos minutos estará en `https://TU-USUARIO.github.io/rompecocos/`.

Un dominio propio (.com o .es, unos 10–15 € al año) es opcional; **no hace falta pagar nada para empezar**.

## AdSense
- Los huecos para anuncios ya están puestos: son los `<div class="hueco-anuncio">`. Pega dentro el código del bloque de anuncio que te dé AdSense. Mientras estén vacíos no se ven.
- El código general de AdSense (`<script async src="https://pagead2.googlesyndication.com/...">`) va dentro del `<head>` de cada página.
- En España (Espacio Económico Europeo) Google exige un **mensaje de consentimiento de cookies certificado**. Lo más sencillo es activar el de Google: AdSense → Privacidad y mensajes → RGPD.
- La Rueda de reconocimiento está pensada para cumplir las políticas de AdSense: humor blanco, sin violencia, sin alcohol, sin apuestas, sin política ni religión, sin marcas ni instituciones reales, y con un aviso de que todo es ficticio.

## Ampliar la Rueda de reconocimiento
Todos los textos están en `js/rueda-datos.js`. Para dar más variedad basta con añadir líneas a las listas (crímenes, lugares, testigos, coartadas, confesiones, pistas...). Cada lista se recorre en un orden fijo sin saltos: con los tamaños actuales nada se repite en al menos 7 días seguidos (crímenes, lugares, testigos, coartadas, manías, frases, profesiones, apodos y nombres), ni en el nivel Normal (6 sospechosos) ni en el Difícil (8). Si añades frases, el margen sin repeticiones crece solo.

## Probarla en tu ordenador
Haz doble clic en `index.html`. Si algo no carga, abre una terminal en esta carpeta y ejecuta `python -m http.server`. Después entra en http://localhost:8000
