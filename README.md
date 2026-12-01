# HIRIKETIYO Virtual Store — Prototype

## Run locally
This prototype uses JavaScript ES modules and Three.js from a CDN. Run it through a local web server (do not open `index.html` directly).

### Option A: Python
1. Extract the ZIP.
2. Open a terminal in the `hiriketiyo_virtual_shop` folder.
3. Run: `python -m http.server 8000`
4. Visit: http://localhost:8000

### Option B: VS Code
Install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**.

## Included
- Premium HIRIKETIYO landing page and responsive collection section.
- Procedurally-built Three.js boutique environment.
- Pointer-lock mouse look and WASD movement on desktop.
- Mobile directional controls.
- Raycaster-based product selection and product inspection panel.
- Category filtering, fullscreen and demo shopping bag UI.
- Placeholder concept products clearly marked as not for sale.

## Important prototype limitations
- This is a frontend demonstration. Products, prices and stock are sample data; they are not real inventory.
- Checkout, payment, authentication, order management and inventory are not connected.
- The product pickup is currently a shelf-to-inspection transition. A genuinely realistic animated human hand requires a rigged hand GLB/GLTF asset and animation clips; those assets are not fabricated here.
- Product inspection preview is a procedural 3D placeholder, not supplied product photography.
- Three.js and fonts load from CDNs, so internet access is required.

## Suggested assets structure
Add your own optimized assets in `assets/`:
- `models/hand-rig.glb` — rigged hand with reach, grip and release animations.
- `models/products/*.glb` — optimized product models.
- `images/products/*` — real product photography (front/back/side).
- `textures/*` — compressed WebP/KTX2 textures.
- `audio/ambient.mp3` — optional licensed ambient sound.

When actual product assets are supplied, replace the procedural sample models and demo product data in `script.js`. Do not enable purchase actions until inventory, price and checkout are connected to a trusted backend.
