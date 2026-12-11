# Stretch the energy diagram vertically, render its text as an HTML overlay

In the side-by-side layout of the career explorer, the box walls of the energy diagram must start at the top of the level panel and the box floor must end at the bottom of the level selector. A uniformly scaled SVG is limited by the figure column's width and falls short of the side column's height, so we stretch only the y-axis with `preserveAspectRatio="none"`. The energy axis has arbitrary units, so this is physically sound. Strokes use `vector-effect="non-scaling-stroke"`. All text (level labels, `V=∞`, `0`, `L`) moves out of the SVG into an `aria-hidden` HTML overlay. That overlay positions the text in percentages of the viewBox and sizes it in container units, so the glyphs are never distorted. The same overlay serves the stacked mobile layout, where the figure keeps the diagram's aspect ratio.

## Considered Options

- Measuring the side column with a `ResizeObserver` and recomputing the geometry: rejected because it needs runtime measurement and can jump on first render.
- Making the side column shorter (compact selector buttons, tighter typography): rejected because alignment would still depend on the column widths happening to fit.

## Consequences

- Wave amplitudes and hit areas stretch along with the y-axis (by a factor of about 1.3 to 1.7 at desktop widths).
- The `0`/`L` labels hang below the box floor and therefore below the explorer row.
