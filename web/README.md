# CoinMarketCap — recreación local en React

Implementación local de la [portada](https://coinmarketcap.com/) y del layout de la [ficha de Bitcoin](https://coinmarketcap.com/currencies/bitcoin/). React + Vite, CSS propio, SVG y Lucide. No requiere backend ni claves API.

## Ejecutar

Requisitos: Node.js 20.19+ o 22.12+ y npm.

```powershell
cd web
npm install
npm run dev
```

Abrir la dirección que imprime Vite; normalmente `http://127.0.0.1:5173`. En PowerShell, si `npm.ps1` está bloqueado, usar `npm.cmd` con los mismos argumentos.

```powershell
npm test
npm run build
npm run preview
```

`dist/` contiene la compilación estática. Al alojarla, redirigir las rutas internas, como `/currencies/bitcoin/`, a `index.html`; servir directamente los recursos que existan.

## Pantallas y funcionalidades

- `/`: destacados, categorías, tabla, filtros, ordenación, columnas, paginación, cuadrícula y CSV.
- `/currencies/:slug/`: fichas de 100 monedas y las adicionales de tendencias; estadísticas, suministro, conversor, extremos de precio, gráfico, mercados, información, historial y noticias de muestra.
- `/watchlist/`: favoritos persistentes.
- `/portfolio-tracker/`: altas y bajas de transacciones locales, balance, costo y resultado.
- `/charts/`: resumen de mercado, dominancia y gráfico de Bitcoin.
- `/cryptocurrency-category/`: sectores del dataset.
- `/rankings/exchanges/` y `/rankings/exchanges/dex/`: rankings ilustrativos.
- `/community/`: votos, publicaciones y reacciones locales en un feed de demostración.
- `/headlines/news/`: noticias de demostración enlazadas a la cobertura original.
- Búsqueda por nombre/símbolo y atajo `/`, tema claro/oscuro, preferencias de moneda y diseño responsive.
- Gráficos: 1D/7D/1M/1Y/All, precio/capitalización, cursor con tooltip, velas basadas en cierres, ampliación, comparación relativa y CSV.

## Datos y procedencia

El snapshot público de mercado se obtuvo el 27 de noviembre de 2026. Su timestamp exacto está en `src/market-data.json`. No es un servicio de precios en vivo.

| Archivo | Contenido |
| --- | --- |
| `src/main.jsx` | Componentes, navegación y estado de interfaz |
| `src/styles.css` | Diseño y adaptación responsive |
| `src/market.js` | Formatos, filtros, cálculos y series |
| `src/market-data.json` | 100 monedas, métricas globales y tendencias |
| `src/chart-*.json` | Series históricas públicas de Bitcoin |
| `public/assets/` | Inter original, logos y minigráficos descargados |
| `research/assets-manifest.json` | Origen y resultado de cada descarga |
| `tests/` | Pruebas de lógica y flujos DOM |

El gráfico ampliado de otras monedas es una simulación determinista identificada en pantalla. Sus minigráficos de 7d sí son SVG originales. Las velas se reconstruyen de muestras de cierre; no son datos OHLC de un exchange. Mercados por exchange, noticias, rankings de exchanges y comunidad usan datos ilustrativos.

Las categorías operan sobre el snapshot. “New” ordena las 100 monedas por fecha de alta; “Most Visited” muestra su intersección con una lista pública observada. La tabla “Trending” usa volumen/capitalización como clasificación local; la tarjeta de tendencias utiliza el snapshot público.

Las tasas EUR/GBP/COP/BTC de preferencias son fijas. Las secciones de detalle rotuladas USD permanecen en USD. Favoritos, transacciones, preferencias, columnas, votos, publicaciones y alertas se guardan en `localStorage`. Las alertas no monitorizan precios ni envían notificaciones. No se recopilan credenciales ni se envían correos desde el newsletter.

## Verificación y cobertura

Se ejecutan pruebas con Vitest/jsdom y compilación Vite; se comprobaron respuestas HTTP de rutas y recursos. Las pruebas DOM no comprueban el layout visual.

El navegador integrado no estuvo disponible y Computer Use no pudo verificar la URL de Opera. No se completaron capturas comparativas ni se certifica pixel-perfect. Ver [research/RESEARCH.md](research/RESEARCH.md).

No es una réplica íntegra de todos los productos y servicios del dominio. Stonks, mercados de predicción, productos AI, API, autenticación real, operaciones financieras y páginas corporativas enlazan al original o muestran su alcance pendiente. La promoción y las noticias son aproximaciones visuales. No se desplegó el proyecto.
