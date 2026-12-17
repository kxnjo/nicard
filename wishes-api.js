import fs from 'node:fs'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { CARD_STYLES } from './src/cardStyles.js'

const DATA_URL = /^data:image\/(png|jpeg|gif|webp);base64,(.+)$/

// Writes newly uploaded photos (sent as data URLs) to uploadsDir, then saves the full list to dataFile.
export function saveWishes(wishes, { dataFile, uploadsDir }) {
  if (!Array.isArray(wishes)) throw new Error('Expected a list of wishes')
  const store = (image) => {
    if (!image.startsWith('data:')) return image
    const match = DATA_URL.exec(image)
    if (!match) throw new Error('Photo must be PNG, JPEG, GIF or WebP')
    const file = `${randomUUID()}.${match[1] === 'jpeg' ? 'jpg' : match[1]}`
    fs.mkdirSync(uploadsDir, { recursive: true })
    fs.writeFileSync(path.join(uploadsDir, file), Buffer.from(match[2], 'base64'))
    return `uploads/${file}` // relative, so it resolves under the /nicard/ base on GitHub Pages and locally
  }
  const saved = wishes.map(({ id, name, message, image = '', images = [], style = 'polaroid' }) => {
    if (![id, name, message].every((v) => typeof v === 'string' && v) || typeof image !== 'string') {
      throw new Error('Every wish needs a name and a note')
    }
    if (!Array.isArray(images) || !images.every((v) => typeof v === 'string' && v)) throw new Error('Invalid photo list')
    if (typeof style !== 'string' || !Object.hasOwn(CARD_STYLES, style)) throw new Error(`Unknown card style: ${style}`)
    if (style === 'polaroid' && !image) throw new Error('Polaroid wishes need a photo')
    if (style === 'slides' && !images.length) throw new Error('Photo slides need at least one photo')
    return { id, name, message, image: store(image), images: images.map(store), style }
  })
  fs.writeFileSync(dataFile, JSON.stringify(saved, null, 2) + '\n')
  return saved
}

// Dev-server only: the deployed site is static, so wishes are managed locally and then rebuilt.
// shortcut: replaced/deleted photos stay in public/uploads, clear them out by hand if they pile up.
export function wishesApi(paths) {
  return {
    name: 'wishes-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/wishes', (req, res) => {
        if (req.method !== 'PUT') {
          res.statusCode = 405
          return res.end('Use PUT')
        }
        let body = ''
        req.setEncoding('utf8')
        req.on('data', (chunk) => (body += chunk))
        req.on('end', () => {
          try {
            const saved = saveWishes(JSON.parse(body), paths)
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify(saved))
          } catch (e) {
            res.statusCode = 400
            res.end(e.message)
          }
        })
      })
    },
  }
}
