# Calculadora de filtrados

App web para preparar café filtrado. A partir del método, la dosis y el perfil del café (tostión, proceso, altura, notas y objetivo) sugiere ratio, temperatura, molienda y un plan de vertidos con cronómetro y curva de báscula.

Métodos: V60, Kalita Wave, Origami, Chemex, Clever y AeroPress.

## Qué incluye

- **Receta sugerida** según el perfil del café, con la explicación de cada ajuste.
- **Técnicas de vertido:** pulsos, bloom + 2 vertidos, 4:6 de Tetsu Kasuya, vertido continuo, inmersión y AeroPress de máxima claridad.
- **Recetas de referencia** que se cargan con un toque (4:6 original y AeroPress).
- **Molienda** en micras y aproximada para Comandante C40, Timemore C2, Baratza Encore y Fellow Ode Gen 2.
- **Cronómetro** con el paso actual, el peso objetivo en la báscula y aviso sonoro.
- **¿Cómo te supo?:** ajusta molienda, temperatura o ratio según el sabor, con deshacer.
- **Mide tu extracción:** calcula el rendimiento (EY) a partir del TDS y lo ubica en la carta de control SCA.
- **Mis cafés:** guarda recetas ajustadas en el propio teléfono o navegador.
- **Funciona sin conexión** y se puede instalar como app.

## Instalarla en el celular

1. Abre la dirección de GitHub Pages del proyecto en el celular.
2. **iPhone:** en Safari, botón Compartir → "Añadir a pantalla de inicio".
   **Android:** en Chrome, menú ⋮ → "Instalar app" o "Añadir a pantalla de inicio".
3. Se abre a pantalla completa, con su icono, y funciona sin internet.

Los cafés guardados se quedan en ese teléfono; no se sincronizan entre dispositivos.

## Estructura

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de la página |
| `styles.css` | Estilos y colores |
| `app.js` | Datos, cálculo de recetas, cronómetro y extracción |
| `sw.js` | Modo sin conexión (service worker) |
| `manifest.webmanifest` e iconos `*.png` | Instalación como app |

## Cómo cambiar recetas y datos

Todo está en objetos al inicio de `app.js`:

| Objeto | Contenido |
|---|---|
| `M` | Métodos: molienda base, dosis de referencia, tiempos y descripción |
| `R` | Tostiones: temperatura, ajuste de molienda, bloom |
| `P` | Procesos: lavado, honey, natural, anaeróbico |
| `A` | Altura de cultivo |
| `N` | Notas de sabor |
| `GO` | Objetivo en la taza |
| `T` | Técnicas de vertido |
| `REF` | Recetas de referencia |
| `PRE` | Perfiles de ejemplo |
| `TASTE` | Ajustes de "¿Cómo te supo?" |
| `GR` | Equivalencias de molinos |

Los pasos de cada técnica se calculan en la función `sched()`.

**Importante:** después de cambiar cualquier archivo, sube el número de `V` en `sw.js` (por ejemplo `filtrados-v2` → `filtrados-v3`) para que los teléfonos con la app instalada reciban la actualización.

## Probar en tu computador

```bash
python3 -m http.server 8000
```

y abre <http://localhost:8000>.

## Publicar con GitHub Pages

En el repositorio: **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main`, carpeta `/ (root)`. La dirección queda como `https://<usuario>.github.io/<repositorio>/`.

## Fuentes

- Recetas del 4:6 y de la AeroPress, diagnóstico de extracción y rangos SCA: *Cuaderno Maestro de Barismo y Cata de Café*.
- El sentido del ajuste de la fase 1 del 4:6 (primer vertido más pequeño = más dulzor) sigue a [Philocoffea](https://en.philocoffea.com/blogs/blog/coffee-brewing-method) y [Honest Coffee Guide](https://honestcoffeeguide.com/brew-recipes/tetsu-kasuya-4-6-method/).
- Las equivalencias de molino son aproximadas.
