// Petit serveur de fichier intégré à Vite :
//   GET  /api/db  -> renvoie le contenu de data/db.json
//   POST /api/db  -> réécrit data/db.json avec le JSON reçu
// Fonctionne avec `npm run dev` et `npm run preview`.
import fs from 'node:fs'
import path from 'node:path'

export default function dbSync({ file = 'data/db.json', seed = 'data/db.seed.json' } = {}) {
  const abs = path.resolve(process.cwd(), file)
  const seedAbs = path.resolve(process.cwd(), seed)

  const ensureFile = () => {
    if (!fs.existsSync(abs) && fs.existsSync(seedAbs)) fs.copyFileSync(seedAbs, abs)
  }

  const handler = (req, res, next) => {
    if (!req.url || !req.url.startsWith('/api/db')) return next()
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')

    if (req.method === 'GET') {
      try {
        ensureFile()
        res.end(fs.readFileSync(abs, 'utf-8'))
      } catch {
        res.statusCode = 404
        res.end('{"error":"db.json introuvable"}')
      }
      return
    }

    if (req.method === 'POST') {
      let body = ''
      req.on('data', (chunk) => (body += chunk))
      req.on('end', () => {
        try {
          JSON.parse(body) // refuse un JSON invalide
          const tmp = abs + '.tmp'
          fs.writeFileSync(tmp, body, 'utf-8')
          fs.renameSync(tmp, abs)
          res.end('{"ok":true}')
        } catch (e) {
          res.statusCode = 400
          res.end(JSON.stringify({ error: String(e.message || e) }))
        }
      })
      return
    }

    res.statusCode = 405
    res.end('{"error":"méthode non supportée"}')
  }

  return {
    name: 'db-sync',
    configureServer(server) {
      ensureFile()
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      ensureFile()
      server.middlewares.use(handler)
    },
  }
}
