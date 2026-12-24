import { cpSync } from 'node:fs'

// Keep the root directly deployable on GitHub Pages as well as dist/.
cpSync('node_modules/three/LICENSE', 'js/three.LICENSE.txt')
cpSync('dist/js/site.min.js', 'js/site.min.js')
for (const path of ['index.html', 'js/three.LICENSE.txt', 'css/style.css', 'favicon_io',
  'assets/images/wordmarkweb1.png', 'assets/images/aboutus.webp']) {
  cpSync(path, 'dist/' + path, { recursive: true })
}
