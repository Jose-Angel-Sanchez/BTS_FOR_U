# BTS For U

Sitio para ARMY hecho con Next.js: fotos de BTS en una galería sin fin, videos oficiales y cinco juegos. En línea en https://bts-for-u.vercel.app

## Qué incluye

- **Fotos**: galería por columnas con filtro por integrante, visor a pantalla completa, descarga, copia, QR y opción de ocultar.
- **Videos**: videos oficiales de YouTube que solo cargan el reproductor al tocarlos.
- **Juegos**: Trivia, ¿Quién es?, Línea del tiempo, Rompe bloques y Puzzle. Cada uno guarda tu mejor marca en el navegador.
- Tema claro y oscuro, y diseño propio para celular, tableta y escritorio.

## Cómo carga rápido

- Cada foto se pide en el tamaño de la pantalla (`lib/imageVariants.ts`), nunca el original.
- El servidor lee la proporción real de cada foto (`lib/imageHeader.ts`), así nada brinca al cargar.
- Solo existen en la página las fotos cercanas a la pantalla (`lib/masonry.ts`, `components/gallery/PhotoBoard.tsx`).
- El feed se guarda en caché en el servidor y en la CDN (`lib/feed.ts`), y la primera página viaja ya en el HTML.

## Tecnologías

Next.js 16, React 19, TypeScript y Tailwind CSS 4. Los juegos usan canvas y CSS, sin librerías extra.

## Desarrollo

Necesitas Node.js 22.18 o posterior y pnpm 10.

```bash
pnpm install
pnpm dev
pnpm test
pnpm lint
pnpm build
```

## Estructura

```
app/(site)       Fotos, videos y lista de juegos
app/(play)       Pantalla completa de cada juego
app/api          Feed de fotos y descarga
components       Interfaz por sección
lib              Lógica pura: feed, tamaños, columnas y reglas de los juegos
store            Preferencias y marcas en el navegador
test             Pruebas de lib
backend_api      API independiente y opcional
```

## Cómo aportar

1. Haz un fork y crea una rama descriptiva, por ejemplo `feat/filtro-integrante`.
2. Haz cambios pequeños y enfocados, sin mezclar refactors ajenos. Los cambios masivos se descartan.
3. Cuida que funcione en celular y escritorio, y justifica cada dependencia nueva.
4. Antes de enviar, ejecuta `pnpm test`, `pnpm lint` y `pnpm build`.
5. Abre un pull request con el problema que resuelve, capturas si cambia la interfaz y los pasos para probarlo.

## Licencia

MIT con requisitos adicionales de atribución y uso; el texto completo está en [LICENSE](LICENSE). En resumen:

- Puedes usar, copiar, modificar y distribuir el software si conservas el aviso de copyright, la licencia y la atribución.
- Incluye en tu documentación o créditos: `Powered by BTS Discovery open-source project`.
- No se permite usarlo para acoso, odio o abuso dirigido.

## Créditos

- Las fotos pertenecen a sus autores y se muestran desde su sitio de origen: Getty Images, US BTS ARMY, Wikimedia Commons, Wallpapers.com, Pinterest, Reddit y X. El visor indica la fuente de cada una.
- Tipografías [Bagel Fat One](https://github.com/JAMO-TYPEFACE/BagelFat) y [Onest](https://github.com/googlefonts/onest), con licencia SIL Open Font 1.1.
- Iconos de [Lucide](https://lucide.dev), con licencia ISC.

Ninguna foto se guarda en este servidor. Para quejas, comentarios o mejoras, escribe al correo vinculado a esta cuenta de GitHub.

Proyecto de fans sin relación con BTS, BIGHIT MUSIC ni HYBE.
