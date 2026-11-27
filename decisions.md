# Registro de conversaciones y decisiones

Inicio: 2026-11-27.
Especificación vigente: [spec.md](spec.md).

## Convenciones del registro

- Este archivo conserva un resumen de cada intercambio relevante para los requisitos y todas las decisiones tomadas; no es una transcripción literal.
- Las entradas `C` identifican intercambios, las `D` decisiones confirmadas y las `P` preguntas de descubrimiento.
- Las propuestas del asistente y las preguntas abiertas no equivalen a decisiones del usuario.
- Añadir nuevas entradas a medida que avanza la conversación. Si una decisión cambia, registrar una nueva decisión que indique cuál sustituye, sin borrar el acuerdo anterior.
- Actualizar `spec.md` con la síntesis vigente después de cada intercambio relevante.
- Las actualizaciones se realizan durante el trabajo en esta conversación; estos archivos no incorporan un mecanismo de captura automática de otras conversaciones.

## C001 — Solicitud inicial de descubrimiento

Fecha: 2026-11-27.

### Contexto aportado por el usuario

El usuario está desarrollando aplicaciones de seguimiento de inversores y menciona trabajo en el front-end y el «side-end». Quiere comenzar usando datos de prueba y definir qué incluirá la aplicación web: funcionalidades, componentes, métricas, panel y cifras. Desea aclarar los requisitos antes de avanzar con wireframes y estilos, y llevar el resultado en Markdown a una siguiente etapa de diseño en Codex. Solicita una entrevista mediante `/grill-me`.

### Decisiones confirmadas

| ID | Decisión | Estado |
| --- | --- | --- |
| D001 | Definir los requisitos funcionales antes de avanzar con wireframes y estilos. | Vigente |
| D002 | Usar datos de prueba para comenzar a construir el front-end. | Vigente; datos concretos pendientes |
| D003 | Incluir en el descubrimiento las funcionalidades, componentes, panel, métricas y cifras de la aplicación. | Vigente |
| D004 | Aclarar el producto mediante una entrevista iterativa y reunir el resultado en Markdown para el diseño en Codex. | Vigente |

### Observaciones del asistente

- La revisión inicial de la carpeta encontró archivos de configuración de una habilidad, pero no código de la aplicación ni datos de prueba.
- La habilidad local `/grill-me` remite a una herramienta `Skill` con «grilling» que no está disponible en la sesión. El asistente informó esta limitación y planteó continuar la entrevista directamente.

### Preguntas abiertas

**P001 — Objetivo, usuario y decisión principal.** ¿La aplicación gestionará inversores y captación de capital, seguirá una cartera de inversiones o será un portal para inversores? ¿Quién la usará y qué decisión debería poder tomar con ella?

Estado: planteada al usuario, sin respuesta. Las tres opciones son alternativas de descubrimiento y no alcance confirmado.

**Aclaraciones aún no planteadas como preguntas numeradas:** significado de «side-end», ubicación de los datos de prueba y si las referencias a varias aplicaciones implican productos separados. No se han tomado decisiones sobre estos puntos.

## C002 — Solicitud de archivos persistentes de contexto

Fecha: 2026-11-27.

### Contexto aportado por el usuario

El usuario solicita crear `spec.md` y `decisions.md` basándose en lo conversado. Quiere conservar cada conversación y decisión para no perder contexto mientras profundizamos mediante unas 30 a 100 preguntas. Define `spec.md` como una versión resumida y agrupada de las decisiones.

### Decisiones confirmadas

| ID | Decisión | Estado |
| --- | --- | --- |
| D005 | Crear `decisions.md` como registro acumulativo de conversaciones y decisiones. | Vigente |
| D006 | Crear `spec.md` como especificación resumida, agrupada por tema, de los acuerdos vigentes. | Vigente |
| D007 | Mantener ambos archivos actualizados durante el descubrimiento para preservar el contexto. | Vigente |
| D008 | Profundizar mediante una entrevista que puede abarcar entre 30 y 100 preguntas. | Vigente; cantidad final abierta |

### Resultado del intercambio

Se crean ambos archivos con lo conocido hasta este momento. La definición del producto sigue abierta: el usuario aún no ha respondido P001. No hay decisiones confirmadas sobre usuarios, pantallas, métricas concretas, reglas de negocio o tecnologías.

## C003 — Solicitud de clonar CoinMarketCap

Fecha: 2026-11-27.

El usuario proporciona `https://coinmarketcap.com/` y `https://coinmarketcap.com/currencies/bitcoin/`. Solicita clonar la aplicación completa con portada, páginas individuales, layouts, assets, tipografía y gráficos idénticos. Pide investigación exhaustiva mediante `/deep-research`, React y una solución sencilla. Solicita `web` y menciona `C:\Users\Brayan\OneDrive\Escritorio\Build High-End Web Apps\web`.

| ID | Decisión confirmada por el usuario | Estado |
| --- | --- | --- |
| D009 | Usar CoinMarketCap como referencia; portada y ficha de Bitcoin son referencias explícitas. | Vigente |
| D010 | Desarrollar en React con una solución sencilla. | Vigente |
| D011 | Guardar el código en una carpeta llamada `web`. | Vigente |
| D012 | Investigar componentes, tipografía, assets, gráficos y layouts para buscar máxima fidelidad. | Vigente; comparación visual pendiente |
| D013 | Comenzar la implementación solicitada. | Sustituye D001 para esta tarea |

El primer intento de inspección se detuvo: el navegador integrado no estuvo disponible y Computer Use no pudo verificar la URL de Opera. Ese turno terminó sin crear la aplicación.

## C004 — Reanudación de la implementación

Fecha: 2026-11-27.

El usuario solicita continuar con la comparación visual con la mayor precisión posible, restablecer el navegador, crear `web` e implementar la aplicación.

| ID | Decisión confirmada por el usuario | Estado |
| --- | --- | --- |
| D014 | Continuar la implementación tras el bloqueo anterior. | Vigente |
| D015 | Reintentar el acceso visual y conservar el objetivo de máxima precisión. | Reintento realizado; bloqueo persiste |

### Elecciones de implementación del asistente

Estas elecciones desarrollan el pedido; no son respuestas nuevas del usuario a la entrevista:

- Se utiliza `web/` dentro del workspace abierto `C:\Users\Brayan\OneDrive\Escritorio\Build_High_EndWebApps`, anunciado al usuario. No se escribió en la ruta de nombre distinto mencionada en C003.
- React con Vite, CSS propio, SVG y Lucide.
- Tras el segundo bloqueo visual, detener esa vía y continuar con inspección de HTML/CSS públicos y desarrollo local, sin eludir el bloqueo.
- Guardar fuentes Inter, logos, minigráficos, un snapshot de 100 monedas y cinco series históricas de Bitcoin localmente.
- Identificar curvas simuladas y datos ilustrativos. Usar `localStorage` para persistencia local, sin introducir backend o autenticación real.
- Mantener el proyecto local, sin despliegue ni registro de un sitio remoto.

### Trabajo realizado y verificación

- Investigación de portada, Bitcoin, CSS, tokens y datos públicos de `__NEXT_DATA__`.
- Descarga exitosa de 211 recursos y extracción del logo SVG.
- Implementación de portada, fichas, watchlist, portafolio, dashboard, categorías, exchanges ilustrativos, comunidad y noticias de muestra.
- Búsqueda, navegación, filtros, ordenación, paginación, columnas, favoritos, conversor, gráficos, comparación, CSV, temas y persistencia local.
- Informe de investigación en `web/research/RESEARCH.md` y ejecución/cobertura en `web/README.md`.
- Pruebas DOM y de cálculos; se detectó y corrigió una simulación que podía producir valores negativos en períodos largos.
- Compilación Vite y comprobaciones HTTP de rutas, fuentes, imágenes y módulos.

### Pendientes y límites

- No se pudo restablecer el navegador integrado ni obtener una URL verificable de Opera; no hay capturas comparativas ni certificación pixel-perfect.
- La réplica de todos los productos y páginas del dominio no está terminada. La cobertura exacta figura en `spec.md`; productos externos enlazan al original o muestran su alcance pendiente.
- Promoción, iconos generales, noticias, comunidad y datos por exchange incluyen aproximaciones o muestras identificadas.
- P001 no recibió una respuesta explícita. El objetivo operativo actual procede de la petición concreta de clonar CoinMarketCap. La entrevista de 30–100 preguntas queda en espera.
