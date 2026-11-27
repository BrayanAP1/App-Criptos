# Especificación vigente — réplica de CoinMarketCap

Actualizado: 2026-11-27.
Estado: implementación local de los layouts principales y las pantallas enumeradas; comparación visual con capturas pendiente.
Historial: [decisions.md](decisions.md).

## Objetivo y cambio de alcance

El usuario solicita una aplicación React que reproduzca CoinMarketCap con máxima fidelidad, especialmente la [portada](https://coinmarketcap.com/) y las [fichas de monedas, con Bitcoin como referencia](https://coinmarketcap.com/currencies/bitcoin/). Pide investigar layouts, componentes, tipografía, assets y gráficos.

Esta petición sustituye, para la tarea actual, el acuerdo de esperar a completar la entrevista antes de diseñar e implementar. Se conserva el trabajo con datos de prueba y el registro de contexto en Markdown.

## Implementación y ubicación

- React con Vite, CSS propio, SVG para gráficos y Lucide para iconos generales.
- Código en `web/` dentro del workspace abierto `C:\Users\Brayan\OneDrive\Escritorio\Build_High_EndWebApps`.
- El usuario mencionó también una ruta con el nombre `Build High-End Web Apps`. Se utilizó el proyecto actualmente abierto, anunciado durante el trabajo; no se escribió en esa otra ubicación.
- Aplicación local sin backend, credenciales, pagos o despliegue.
- Fuentes Inter originales en cuatro pesos, logos y minigráficos locales.

## Pantallas implementadas

| Pantalla | Contenido y funcionalidad |
| --- | --- |
| Portada `/` | Cabecera, categorías, destacados, tabla, filtros, sort, paginación, columnas, cuadrícula y CSV. |
| Moneda `/currencies/:slug/` | Identidad, precio, métricas, suministro, conversor, gráficos, mercados, noticias de muestra, información e historial. |
| Watchlist `/watchlist/` | Favoritos persistentes, agregar y quitar monedas. |
| Portafolio `/portfolio-tracker/` | Altas y bajas de transacciones locales, balance, costo y resultado. |
| Dashboard `/charts/` | Métricas globales, dominancia y gráfico histórico de Bitcoin. |
| Categorías `/cryptocurrency-category/` | Sectores calculados sobre el dataset. |
| Exchanges `/rankings/exchanges/` y `/rankings/exchanges/dex/` | Tablas ilustrativas y enlaces al original. |
| Comunidad `/community/` | Feed de muestra con votos, publicaciones y reacciones locales. |
| Noticias `/headlines/news/` | Tarjetas de muestra enlazadas a la cobertura original. |

Hay fichas para las 100 monedas del snapshot y las adicionales de la tarjeta de tendencias. Una moneda desconocida muestra un estado explícito de recurso no incluido.

## Métricas y cálculos

- Mercado: capitalización global, volumen 24h, dominancia BTC/ETH, CMC20, liquidaciones e índice de miedo y codicia del snapshot.
- Tabla: rango, precio, cambios 1h/24h/7d, capitalización, volumen, suministro, sentimiento de muestra y minigráfico 7d.
- Moneda: capitalización, volumen, volumen/capitalización, FDV, suministro circulante/total/máximo, mínimos y máximos 24h y extremos históricos.
- FDV: precio × suministro máximo; usa suministro total cuando no hay máximo.
- Porcentaje de suministro: circulante / máximo × 100 cuando existe máximo.
- Conversor: cantidad × precio; operación inversa mediante división por precio.
- Portafolio: suma de cantidad × precio del snapshot; costo = cantidad × precio de compra; resultado = balance − costo.

## Gráficos e interacciones

- Bitcoin: series públicas guardadas 1D, 7D, 1M, 1Y y All; precio o capitalización, cursor, vista de velas basada en muestras de cierre, ampliación, comparación relativa y CSV.
- Otras monedas: curvas simuladas identificadas. Sus minigráficos 7d sí son SVG originales.
- Búsqueda por nombre/símbolo y atajo `/`; navegación interna sin recarga.
- Tema claro/oscuro, preferencias de moneda, estilos responsive y diálogos con Escape y manejo de foco.
- `localStorage`: favoritos, transacciones, columnas, preferencias, alertas, publicaciones y reacciones.

## Datos y alcance

Los datos de mercado y series se obtuvieron de fuentes públicas de CoinMarketCap el 27 de noviembre de 2026 y se usan como datos de prueba, sin actualización en vivo.

Mercados por exchange, noticias, rankings de exchanges y comunidad son demostraciones. Las tasas de conversión de preferencias son fijas. Las alertas sólo guardan objetivos, sin monitorización o avisos. No hay autenticación real ni suscripción al newsletter.

La petición de clonar toda la aplicación es más amplia que la cobertura actual. Productos AI, Stonks, mercados de predicción, API, servicios financieros, páginas corporativas y el catálogo completo requieren trabajo adicional o se enlazan al original.

## Fidelidad y validación

Se investigaron HTML, CSS, tokens y assets públicos. Se aplican las fuentes originales, colores base, dimensiones principales y estructura de ficha con estadísticas, gráfico y rail de comunidad, con adaptación móvil.

El navegador integrado no estuvo disponible y Computer Use no pudo verificar la URL de Opera. No se completó la comparación visual por capturas; no se afirma identidad pixel-perfect. Promoción, iconos generales y partes dinámicas son aproximaciones.

Se verifican lógica y flujos DOM con Vitest/jsdom, compilación Vite y respuestas HTTP de rutas y recursos. Informe: [web/research/RESEARCH.md](web/research/RESEARCH.md). Ejecución: [web/README.md](web/README.md).

## Pendientes

- Restablecer un acceso verificable al navegador y comparar portada y Bitcoin en escritorio y móvil.
- Ajustar diferencias visuales observadas, incluidos anuncios, iconos y contenido hidratado.
- Definir qué productos y páginas restantes del dominio deben implementarse localmente.
- Si se solicita, integrar datos en vivo, backend, usuarios y persistencia compartida.
- La entrevista inicial de 30–100 preguntas queda en espera por el cambio de tarea; no se completó.
