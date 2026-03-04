import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import type { Plugin } from 'vite'

const DATA_FILE = path.resolve(__dirname, 'data/app-data.json')

function dataApi(): Plugin {
  return {
    name: 'data-api',
    configureServer(server) {
      server.middlewares.use('/api/data', (req, res) => {
        if (req.method === 'GET') {
          try {
            const data = fs.existsSync(DATA_FILE)
              ? fs.readFileSync(DATA_FILE, 'utf-8')
              : '{}'
            res.setHeader('Content-Type', 'application/json')
            res.end(data)
          } catch {
            res.statusCode = 500
            res.end('{"error":"Failed to read data"}')
          }
        } else if (req.method === 'POST') {
          let body = ''
          req.on('data', (chunk: Buffer) => { body += chunk.toString() })
          req.on('end', () => {
            try {
              JSON.parse(body) // validate
              fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true })
              fs.writeFileSync(DATA_FILE, body, 'utf-8')
              res.setHeader('Content-Type', 'application/json')
              res.end('{"ok":true}')
            } catch {
              res.statusCode = 400
              res.end('{"error":"Invalid JSON"}')
            }
          })
        } else {
          res.statusCode = 405
          res.end('{"error":"Method not allowed"}')
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), dataApi()],
})
