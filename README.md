# Zovatek

The homepage is `index.html`. It works directly from the project root and in the production folder. The alternate React page is available at `/index-react.html` during development.

## Development

Run `npm ci` once, then `npm run dev`. Vite serves the source CSS and JavaScript in development. Edit the homepage in `index.html`, styles in `src/index.css` and effects in `js/main.js`, `js/animation.js`, `js/hero-shader.js` and `js/globe.js`. Both pages use the same Tailwind configuration and Three.js dependency.

## Verification and deployment

1. Run `npm test` to check the animation scheduler.
2. Run `npm run build` to regenerate `css/style.css` and `js/site.min.js` and assemble `dist/`.
3. Run `npm run preview` to inspect the production homepage. Deploy the contents of `dist/`, or keep the generated files with the root page when using branch-based GitHub Pages.

The original images live in `assets/originals/`. Only the WebP About image and the wordmark are copied from `assets/images/` into the build.
