# Filtrados · Calculadora de café

App web móvil instalable (PWA) para preparar café filtrado. A partir del método, la dosis y el perfil del café (tostión, proceso, altura, notas y objetivo) sugiere ratio, temperatura, molienda y un plan de vertidos con cronómetro, curva de báscula y carta de control SCA.

**URL pública:** https://ral-fuentes.github.io/calculadora-filtrados/

Métodos: V60, Kalita Wave, Origami, Chemex, Clever, AeroPress y Cupping SCA.

## Qué incluye

- **Interfaz móvil instalable** pensada para usar con una mano junto a la báscula (navegación por drawer lateral, pestañas rápidas y mini-cronómetro flotante).
- **Receta sugerida** según el perfil del café (incluyendo procesos lavado, honey, natural, anaeróbico y maceración carbónica), con explicación de cada ajuste.
- **Técnicas y recetas de tu Bóveda:** pulsos, bloom + 2 vertidos, 4:6 de Tetsu Kasuya (Philocoffea), V60 clásico 15,5 g, vertido continuo, inmersión, AeroPress de máxima claridad (Gagné/Hoffmann) y Cupping SCA (Ted Lingle).
- **1Zpresso K-Ultra y conversor de molienda:** traduce recetas de internet entre 1Zpresso (K-Ultra, K-Max/K-Plus, ZP6, X-Ultra, Q Series), Comandante C40, KINGrinder K6, Timemore C2/C3, Fellow Ode Gen 2, Baratza Encore y micras, con botón para aplicar directo a la receta.
- **Cronómetro con pantalla siempre encendida** (*Screen Wake Lock API*), paso actual, peso objetivo en la báscula, curva de vertido y aviso sonoro.
- **¿Cómo te supo?:** diagnóstico de subextracción, sobreextracción, fuerza y canalización (*agrio y amargo a la vez*) con sugerencias en clics para tu molino y deshacer.
- **Mide tu extracción:** calcula el rendimiento (EY) a partir del TDS y lo ubica en la carta de control SCA (EY 18–22 %, TDS 1,15–1,45 %).
- **Bóveda de barismo:** química del agua (SCA / *Water for Coffee*), calculadora escalable de Cold Brew Cítrico 1:8 (naranja y mandarina), física del filtrado (*Jonathan Gagné*), taxonomía de los 6 ácidos (*Ted Lingle*) e hitos/defectos de tueste (*Scott Rao*).
- **Mis cafés:** guarda tus recetas ajustadas en el propio teléfono y funciona sin conexión.

## Instalarla en el celular

1. Abre https://ral-fuentes.github.io/calculadora-filtrados/ en tu celular.
2. **iPhone (Safari):** botón Compartir → **Añadir a pantalla de inicio**.
   **Android (Chrome):** menú ⋮ → **Instalar app** o **Añadir a pantalla de inicio**.
3. Se abre a pantalla completa, con su icono, y funciona sin internet.

Los cafés guardados se quedan en ese teléfono; no se sincronizan entre dispositivos.

## Estructura

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Estructura de vistas y navegación móvil |
| `styles.css` | Sistema visual móvil y responsive |
| `app.js` | Datos, cálculo de recetas, conversor de molinos, cronómetro, extracción y Bóveda |
| `sw.js` | Modo sin conexión (Service Worker *Stale-While-Revalidate*) |
| `manifest.webmanifest` e iconos `*.png` | Instalación como PWA |

**Importante:** después de cambiar cualquier archivo, sube la versión `V` en `sw.js` (por ejemplo `filtrados-v5` → `filtrados-v6`) para que los teléfonos con la app instalada reciban la actualización.

## Probar en tu computador

```bash
python3 -m http.server 8000
```

y abre http://localhost:8000.
