# Velvet Home & Living — demo rebuild

Static three-page mockup for a walkthrough. Not affiliated with the live storefront.

Pages
- `index.html` — home
- `sofas.html` — catalogue with finish filter and quote cart
- `chesterfield-sofa-cocoa-leather.html` — product page, QR badge bottom right of the image on desktop, "View in AR" on touch screens
  - On desktop, hovering the QR fades it out and fades in a square, same-size "View in 3D" button. Clicking it opens Superimmersive's 3D viewer in a modal on the same page, via their embed script (`https://ar.superimmersive.io/embed.js`) and `SuperimmersiveViewer.open("32a5c279-9620-42a8-a7d0-013760273643")` in `app.js`. If that script fails to load, the click opens the standalone viewer in a new tab.

Open `index.html` directly, or serve the folder:

```
python3 -m http.server 8765
```

Notes
- Copy, prices and photography come from velvethomeandliving.com, captured December 2026.
- One product page only; other cards show a short "demo only" note.
- Cart, filters and the QR modal run in the browser, with no backend.
- `assets/` holds the local copies of the product and room photography.
- The AR button opens the same link the QR carries (`ar.superimmersive.io`, an iOS App Clip), so no model file is hosted with the demo. The Blender build in `.build/` is now unused, kept only as a spare.
- The AR link works from any https page; `localhost` is fine for a desktop preview. Add `?ar=1` to the product URL to see the mobile treatment on a desktop browser.
- The AR link needs the Superimmersive app or App Clip installed to do anything; without it, it opens a plain web viewer.
- Public AR test copy (product page only): https://chesterfield-ar-demo-slim-public-copy-of-the-73r7tf9gxm.openbot.site/?ar=1
- Source of that copy: `.public/`; the live site expires 17 Jan 2027.
