# Brand assets

Sources for the app icon, favicon and share image.

- `icon.svg`: master app icon (also copied to `src/app/icon.svg`).
- `icon-maskable.svg`: full-bleed version with the lock inside the safe zone, for Android maskable icons.
- `og.py`: renders the 1200x630 share image from `icon.svg` and `public/images/brand/hero.jpg`.

Regenerate (needs Python with `pillow`, `cairosvg`, and Poppins TTFs in `/tmp/fonts`):

```sh
python3 scripts/brand/og.py public/images/brand/hero.jpg src/app/opengraph-image.png
```

The PNG icons (`src/app/apple-icon.png`, `public/icons/*.png`) and `src/app/favicon.ico` are rasterised from the SVGs at 180, 192, 512 and 16/32/48 px.
