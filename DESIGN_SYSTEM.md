# Idle Hockey Simulator — Liquid Glass Design System

This document is the mandatory visual standard for every future screen, button, panel, dialog, menu, and overlay in the game.

## Product shell
- Landscape-only layout. Design for horizontal phone screens first, then wider tablets/desktops.
- Dark, atmospheric backgrounds: midnight navy, black, graphite, deep blue and restrained violet.
- Use layered ambient gradients and soft luminous shapes to create depth. Avoid noisy decoration.
- Respect safe areas and keep all primary controls reachable in landscape.

## Liquid Glass surfaces
- Surfaces are translucent, not opaque flat cards.
- Use backdrop blur and saturation where supported, with graceful translucent fallbacks.
- Add a fine, low-contrast light border, subtle inner highlight along the top edge, soft inner shading, and restrained outer shadow.
- Use layered blue, ice-blue, violet and neutral reflections. Keep text contrast high.
- Rounded corners are generous and consistent; pill shapes are appropriate for compact chips and segmented controls.

## Buttons and controls
- Buttons use translucent glass surfaces, a subtle specular highlight, a thin border and soft shadow.
- Primary actions may use a brighter ice-blue / blue-violet glass tint; secondary actions stay quieter.
- Icons sit inside small glass tiles or circles. Use simple, clean line icons.
- Provide clear pressed, hover, focus-visible, disabled, and loading states. Motion should be subtle and respect reduced-motion preferences.

## Typography and hierarchy
- Oswald is the only permitted typeface throughout the entire game UI. Load weights 200, 300, 400, 500, 600, and 700; do not introduce fallback display fonts as design choices.
- Use Oswald Light (300) for secondary labels, Regular (400) for body copy, Medium (500) for controls, SemiBold (600) for section headings, and Bold (700) for major titles and key metrics.
- Use a restrained typographic hierarchy with consistent letter spacing. Keep text readable and avoid unnecessary all-caps.
- Large, confident screen titles; compact uppercase tracking for eyebrow labels; muted secondary text.
- Never sacrifice readability for translucency or decorative effects.

## Motion and polish
- Keep every screen visually static by default: no drifting backgrounds, sweeping reflections, pulsing elements, or auto-playing decorative motion. Interaction feedback may use only short, restrained transitions.
- Avoid excessive glow, constant distracting motion, and heavy animation.
- Support prefers-reduced-motion.

## Do not use
- Flat default HTML buttons or generic opaque cards.
- Unstyled browser controls, sharp rectangular panels, harsh borders, or excessive gradients.
- A different visual language on individual screens.

## Reference direction
The user's supplied references define the intended appearance: Apple Liquid Glass / iOS 26-style translucent controls, floating glass panels, luminous blue-violet surfaces, glossy icon tiles, and dark layered backgrounds. Apply this standard consistently to every new UI element.


## Career setup flow
- Step 01: select a league and club. Group clubs by conference and keep the full selection list visible in landscape.
- Step 02: configure manager profile, management difficulty, financial realism, transfer realism, and roster control.
- Preserve the selected club when navigating back from step 02 to step 01.
- Do not claim a career is saved or playable until persistent save data and the simulation world are implemented.


## Full-screen screen containment
- All app screens and modal flows must be descendants of the fixed `.app` viewport container.
- Full-screen overlays use `position:absolute; inset:0; width:100%; height:100%; box-sizing:border-box` and fully opaque base backgrounds; never position app screens relative to the document/body.
- Use a single app-level viewport (`100dvh`, with `100vh` fallback) and safe-area insets. Content grids must use `min-height:0`; only their inner content areas may scroll. Keep headers and bottom action bars inside the viewport.


## Career hub and persistence
- Completing career setup must create a real career record and persist it locally; never stop at a temporary toast or in-memory pending config.
- The main menu's Continue action must restore the saved career after a reload.
- The first career destination is the club hub. It must identify the selected club, city, manager, season, difficulty, and career rules.
- Future hub navigation may expose modules progressively, but unavailable modules must be clearly labelled as not yet implemented. Never fabricate roster, standings, finances, or schedule data.
- Keep the hub within the same fixed landscape viewport and reuse the global Oswald + Liquid Glass system.
