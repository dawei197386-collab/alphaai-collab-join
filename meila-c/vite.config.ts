import * as fs from 'node:fs'
import type { IncomingMessage, ServerResponse } from 'node:http'
import * as path from 'node:path'
import { defineConfig, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const POLICY_FILES = new Set(['meetar-privacy.html', 'meetar-child-safety.html'])

function sendParentPolicy(root: string, req: IncomingMessage, res: ServerResponse, next: Connect.NextFunction): void {
  const pathname = (req.url ?? '').split('?')[0] ?? ''
  const name = pathname.replace(/^\//, '')
  if (!POLICY_FILES.has(name)) {
    next()
    return
  }
  const filePath = path.resolve(root, '..', name)
  if (!fs.existsSync(filePath)) {
    next()
    return
  }
  res.statusCode = 200
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  fs.createReadStream(filePath).pipe(res)
}

function serveParentPolicies(): Plugin {
  return {
    name: 'serve-parent-policies',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        sendParentPolicy(server.config.root, req, res, next)
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        sendParentPolicy(server.config.root, req, res, next)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), serveParentPolicies()],
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5173,
    proxy: {
      '/api': 'http://127.0.0.1:8787',
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
    proxy: {
      '/api': 'http://127.0.0.1:8787',
    },
  },
})
