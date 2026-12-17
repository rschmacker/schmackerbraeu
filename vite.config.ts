import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'

// Nach dem Bauen: erzeugt dist/sw.js aus src/serviceWorker.js. Dabei werden die Liste
// aller fertigen Dateien und eine Versionsnummer eingesetzt, die sich bei jeder
// Änderung ändert. (Gleiches Muster wie in der Workout-App.)
function serviceWorker(): Plugin {
  let root = ''
  let outDir = ''
  return {
    name: 'schmackerbraeu-service-worker',
    apply: 'build',
    configResolved(config) {
      root = config.root
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, encoding: 'utf8' })
        .map((file) => file.replaceAll('\\', '/'))
        // .woff ist nur der Ersatz für sehr alte Browser, muss also nicht aufs Handy
        .filter((file) => file !== 'sw.js' && !file.endsWith('.woff'))
        .filter((file) => statSync(join(outDir, file)).isFile())
        .sort()
      const code = readFileSync(join(root, 'src/serviceWorker.js'), 'utf8')
      const hash = createHash('sha256').update(code)
      for (const file of files) hash.update(file).update(readFileSync(join(outDir, file)))
      const version = hash.digest('hex').slice(0, 12)

      const result = code
        .replace("'__VERSION__'", JSON.stringify(version))
        .replace("['__FILES__']", JSON.stringify(files))
      if (result.includes('__VERSION__') || result.includes('__FILES__')) {
        throw new Error('src/serviceWorker.js: Zeilen VERSION / FILES nicht gefunden')
      }
      writeFileSync(join(outDir, 'sw.js'), result)
    },
  }
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
  // Adresse auf GitHub Pages: https://rschmacker.github.io/schmackerbraeu/
  // Muss genau so heißen wie das GitHub-Repository.
  base: '/schmackerbraeu/',
})
