# Kaviarasu Photography

React, TypeScript and Vite portfolio for wedding photography and films. The current build is a private Cloud preview.

## Development

Use Node.js 24 LTS and run:

```sh
npm ci
npm run dev
npm run build
npm test
npm run lint
npm run format:check
npm run test:browser
```

Playwright uses system Chromium when available. Otherwise run `npx playwright install chromium`. To test an already running build, set `PLAYWRIGHT_BASE_URL` to its URL. `npm run audit:browser` audits the preview on port 3000. Cloud Desktop can open `http://127.0.0.1:3000/` while the service runs.

## Editorial content

Edit `src/content.ts` to update contact links, photograph captions and categories, service descriptions, the studio profile, films and album pages. Contact email and phone are from the supplied reference site. Add a confirmed Instagram URL to show that link.

The portfolio imagery, studio portrait and silent sample reel use generated illustrations. Replace them with approved studio material before presenting them as client work. Keep the gallery images square or update the PhotoSwipe dimensions in `src/sections/Gallery.tsx`. Replace the sample album quotes only with genuine approved testimonials. For hosted films, use a YouTube or Vimeo embed URL in `film.embed`. The player is loaded on request.

## Booking enquiries

The default form validates the enquiry and prepares a draft for WhatsApp or email. The visitor reviews and sends it from the selected app.

To connect a form service, set `VITE_ENQUIRY_ENDPOINT` to an approved HTTP endpoint such as `/api/enquiry`. The client sends JSON with `name`, `phone`, `email`, `type`, `date`, `location` and `message`. Return a 2xx status only after accepting the enquiry. Validate the request again on the server, enforce an abuse limit or challenge, and store credentials in Cloudflare secret bindings. Configure CORS if using another origin. Vite environment variables beginning with `VITE_` are visible to the browser.

## Motion and hosting

Scroll and cursor effects are in `src/animations`. Desktop 3D motion loads separately and falls back on constrained devices. The footer provides a reduced-motion control, and the site respects the operating-system preference.

The Wrangler configs target local Pages and Workers static-asset previews using `npm run preview:pages` and `npm run preview:worker`. Build first. To generate the canonical URL, absolute sharing image and sitemap for an approved release, set `SITE_ORIGIN` to the actual public origin at build time. With the default private build, robots.txt requests exclusion from indexing.

### Render Static Site

In Render, choose **New → Blueprint** and select this repository to use `render.yaml`. The Blueprint creates a Static Site from `main` with automatic deploys disabled. To configure it manually, choose **New → Static Site** and use these settings.

| Setting           | Value                                   |
| ----------------- | --------------------------------------- |
| Branch            | `main`                                  |
| Root Directory    | Repository root                         |
| Build Command     | `npm ci --include=dev && npm run build` |
| Publish Directory | `dist`                                  |
| Node.js           | 24, selected by `.nvmrc`                |
| Auto-Deploy       | Off for manual releases                 |

Once Render assigns the live URL, set `SITE_ORIGIN` to that HTTPS origin or your custom domain and rebuild to generate the canonical URL, sharing metadata and sitemap. Render serves the built files as a static site. Leave `VITE_ENQUIRY_ENDPOINT` unset to retain the WhatsApp and email draft flow, or set it to an independently hosted endpoint you control.

## Redesign foundation and Blender review

Run the Vite development server and open `/tokens` to inspect the palette and its measured WCAG text contrast. Gambetta and Switzer are self-hosted Fontshare variable fonts, with the bundled ITF Free Font License. Both omit the Indian rupee glyph in the downloaded files. Price labels should allow a font fallback for that glyph. The Noto Serif Tamil subset retains shaping for the four planned chapter names.

The current mandapam image is illustrative. The camera review reprojects that same image in Blender with a separate corridor, couple and foreground pillar. It does not establish that the image depicts a real client wedding.

The preparation script requires Python with `opencv-python-headless`, `numpy`, and `onnxruntime`. Use the [Depth Anything V2 Small ONNX model](https://huggingface.co/onnx-community/depth-anything-v2-small/tree/main/onnx). From the project root:

```sh
python blender/prepare_hero.py --model /path/to/model_quantized.onnx --output /path/to/plates
blender -b --factory-startup -P blender/hero_scene.py -- --target desktop --assets /path/to/plates --output /path/to/desktop --review
blender -b --factory-startup -P blender/hero_scene.py -- --target mobile --assets /path/to/plates --output /path/to/mobile --review
ffmpeg -framerate 10 -i /path/to/desktop/%04d.png -c:v libx264 -pix_fmt yuv420p /path/to/desktop-review.mp4
```

`--draft` renders reference frames 1, 40, and 80. `--review` renders all 80 frames at review resolution. Omitting both uses the full render settings. The plate masks are calibrated to the existing 1536 × 1024 source, so a replacement photograph needs new masks before a re-render.
