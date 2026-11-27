# Investigación de CoinMarketCap

Fecha: 2026-11-27. Objetivo: reproducir la portada y las fichas de monedas en React local.

## Fuentes inspeccionadas

- [Portada](https://coinmarketcap.com/) y [Bitcoin](https://coinmarketcap.com/currencies/bitcoin/): HTML público, datos serializados y estilos inline.
- [CSS del sistema UI](https://s2.coinmarketcap.com/static/cloud/styles/ui_v090v1.css) y ocho chunks CSS públicos referenciados por ambas páginas.
- [Inter Regular](https://s2.coinmarketcap.com/static/cloud/fonts/inter/Inter-Regular-new.woff2) y variantes Medium, SemiBold y Bold del mismo CDN.
- [Serie de Bitcoin de un día](https://api.coinmarketcap.com/data-api/v3/cryptocurrency/detail/chart?id=1&range=1D), y rangos 7D/1M/1Y/ALL del mismo endpoint público.
- [Logo de Bitcoin](https://s2.coinmarketcap.com/static/img/coins/64x64/1.png), [minigráfico de Bitcoin](https://s3.coinmarketcap.com/generated/sparklines/web/7d/2781/1.svg) y los recursos enumerados en `assets-manifest.json`.

Se descargaron 211 recursos correctamente y se extrajo el logo SVG del HTML. HTML y CSS originales de investigación se excluyen de Git; la aplicación conserva localmente los datos y assets necesarios. `collect-assets.mjs` permite repetir la descarga si existe `research/home.html`; no es necesario para ejecutar o construir el proyecto.

## Tecnología identificada

Las rutas `/_next/static/` y `__NEXT_DATA__` evidencian Next.js. El HTML incluye `data-styled-version="6.1.19"`, nombres de componentes de styled-components y módulos CSS. No se confirmó la versión de React ni una biblioteca única para todo el sistema UI.

El HTML inicial de Bitcoin tiene un placeholder para el gráfico. El endpoint público ofrece series temporales, pero no se confirmó qué librería dibuja el gráfico del sitio original. La implementación local utiliza SVG propio; no ejecuta scripts privados, anuncios o código de autenticación de la referencia.

## Medidas y tokens observados

| Elemento | Valor en las fuentes públicas |
| --- | --- |
| Tipografía | Inter; pesos 400, 500, 600 y 700 |
| Texto | `#0D1421`; secundario `#616E85`; menor énfasis `#A6B0C3` |
| Azul | `#3861FB` |
| Positivo / negativo | `#16C784` / `#EA3943` |
| Borde / fondo secundario | `#EFF2F5` / `#F8FAFD` |
| Superficie | `#FFFFFF` |
| Espaciados | 4, 8, 12, 16, 20, 24, 32 px |
| Cabecera escritorio | 64 px, padding horizontal de 16 px |
| Logo de cabecera | 168 × 29 px |
| Destacados | Cuatro columnas, 12 px de separación, 250 px de altura |
| Padding de tarjeta | 12 px vertical y 16 px horizontal |
| Tabla | Texto de 14 px; encabezado de 12 px; tamaño intrínseco de fila de 60 px |
| Minigráficos | SVG de 80 px de ancho |
| Portada | Ancho máximo de 1920 px; padding lateral de 16 px |
| Grid de ficha | `clamp(330px, 23%, 480px) 1fr clamp(332px, 23vw, 390px)` |
| Rail de estadísticas | Sticky, scroll interno, borde derecho |
| Navegación de ficha | Sticky, borde inferior y fondo con blur |

La implementación usa esta familia visual. Algunos tamaños secundarios y breakpoints se adaptaron; no se validaron mediante capturas. El contenido de la interfaz se mantiene en inglés como la referencia.

## Componentes implementados

| Área | Componentes | Comportamiento |
| --- | --- | --- |
| Global | `Header`, `StatsBar`, `Footer`, `Newsletter` | Menús, enlaces, preferencias, formulario de muestra |
| Portada | `Home`, `MarketHighlights`, `TopicBar` | Categorías, destacados y navegación |
| Tabla | `CryptoTable`, `CoinIcon`, `WatchStar`, `Change`, `MiniChart` | Sort, filtros, columnas, paginación, favoritos, cuadrícula y CSV |
| Ficha | `Detail`, `CoinStats`, `PriceChart` | Conversor, métricas, rango, cursor, velas, comparación y ampliación |
| Mercados | `Markets` | Tipo de exchange, tipo de mercado, par y paginación |
| Contenido | `CoinNews`, `AboutCoin`, `HistoricalData` | Pestañas, acordeones e historial |
| Comunidad | `Community` | Sentimiento, publicaciones y reacciones locales |
| Seguimiento | `Portfolio`, watchlist | Transacciones, balance y favoritos |
| Secundarias | `Dashboard`, `ExchangesPage`, `CategoriesPage` | Dominancia, tablas y sectores |
| Diálogos | `Modal`, `SearchDialog` | Escape, contención de Tab y retorno de foco |

## Series históricas guardadas

Bitcoin tiene 289 puntos para 1D, 702 para 7D, 701 para 1M, 366 para 1Y y 701 para ALL. Se conservan precio, volumen y capitalización; las fechas se presentan en UTC. El gráfico ampliado local es una implementación propia, y los de otras monedas son simulados e identificados.

## Diferencias y verificación pendiente

- El navegador integrado devolvió `The browser access host is unavailable`. Tras reiniciar la sesión, Opera no expuso una URL verificable y se detuvo esa vía de automatización.
- No hay capturas comparativas, mediciones visuales de píxeles ni pruebas visuales reales de escritorio y móvil. No se certifica pixel-perfect.
- La cabecera original contiene elementos hidratados cuya apariencia sólo se pudo aproximar.
- El cuarto destacado es un espacio publicitario dinámico en el original; la promoción local es una aproximación.
- Lucide sustituye iconos generales. Los iconos de exchanges son iniciales estilizadas; los logos de monedas y el principal sí proceden de recursos públicos.
- Mercados, feed y noticias son demostraciones identificadas; no se copiaron servicios internos ni sesiones autenticadas.
- Toda la gama de productos y páginas del dominio y sus servicios en vivo no está implementada. La cobertura está enumerada en el README.

Vitest/jsdom verifica cálculos, integridad de assets, filtros y flujos DOM de búsqueda, navegación, favoritos, conversor, gráficos, comparación, mercados, alertas, portafolio, columnas y tema. Vite compila la aplicación con separación de dependencias e históricos. Se verificaron respuestas HTTP 200 de rutas principales y recursos locales. Estos checks no sustituyen QA visual.
