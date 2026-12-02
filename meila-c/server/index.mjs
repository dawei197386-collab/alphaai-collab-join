import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import {
  CURSOR_API_BASE,
  MISSING_KEY_MESSAGE,
  createCloudRun,
  refreshCloudRun,
  toClientTask,
} from './cursor-agent.mjs'

const MAX_TEXT = 4000
const MAX_BODY = 16 * 1024

function sendJson(res, status, body) {
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(payload),
  })
  res.end(payload)
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (chunk) => {
      size += chunk.length
      if (size > MAX_BODY) {
        reject(Object.assign(new Error('too_large'), { statusCode: 413 }))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8')
      if (!raw.trim()) {
        resolve({})
        return
      }
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(Object.assign(new Error('bad_json'), { statusCode: 400 }))
      }
    })
    req.on('error', reject)
  })
}

export async function handleRequest(req, res, deps) {
  const url = new URL(req.url ?? '/', 'http://127.0.0.1')
  const apiKey = deps.apiKey ?? ''
  const fetchImpl = deps.fetchImpl ?? globalThis.fetch
  const apiBase = deps.apiBase ?? CURSOR_API_BASE
  const tasks = deps.tasks

  if (req.method === 'POST' && url.pathname === '/api/instructions') {
    let body
    try {
      body = await readBody(req)
    } catch (error) {
      const statusCode = error?.statusCode === 413 ? 413 : 400
      sendJson(res, statusCode, {
        message: statusCode === 413 ? '指令內容過大。' : '請送出 JSON 格式的指令。',
      })
      return
    }
    const text = typeof body?.text === 'string' ? body.text.trim() : ''
    if (!text) {
      sendJson(res, 400, { message: '請先寫下指令。' })
      return
    }
    if (text.length > MAX_TEXT) {
      sendJson(res, 400, { message: '指令請少於 4000 字。' })
      return
    }
    if (!apiKey.trim()) {
      sendJson(res, 503, { message: MISSING_KEY_MESSAGE })
      return
    }

    const created = await createCloudRun({
      text,
      apiKey,
      fetchImpl,
      apiBase,
      repoUrl: deps.repoUrl,
      startingRef: deps.startingRef,
      signal: AbortSignal.timeout(20000),
    })
    if (!created.ok) {
      sendJson(res, created.httpStatus, { message: created.message })
      return
    }

    const task = {
      id: crypto.randomUUID(),
      text,
      agentId: created.agentId,
      runId: created.runId,
      agentUrl: created.agentUrl,
      status: created.status,
      summary: '',
      message: '',
    }
    tasks.set(task.id, task)
    sendJson(res, 201, toClientTask(task))
    return
  }

  const match = url.pathname.match(/^\/api\/instructions\/([^/]+)$/)
  if (req.method === 'GET' && match) {
    const task = tasks.get(match[1])
    if (!task) {
      sendJson(res, 404, { message: '找不到這次任務。' })
      return
    }
    if (task.status === 'done' || task.status === 'failed') {
      sendJson(res, 200, toClientTask(task))
      return
    }
    const refreshed = await refreshCloudRun(task, {
      apiKey,
      fetchImpl,
      apiBase,
      signal: AbortSignal.timeout(20000),
    })
    tasks.set(task.id, refreshed)
    sendJson(res, 200, toClientTask(refreshed))
    return
  }

  sendJson(res, 404, { message: '找不到這個路徑。' })
}

export function startServer(options = {}) {
  const tasks = options.tasks ?? new Map()
  const deps = {
    tasks,
    apiKey: options.apiKey ?? '',
    fetchImpl: options.fetchImpl ?? globalThis.fetch,
    apiBase: options.apiBase ?? CURSOR_API_BASE,
    repoUrl: options.repoUrl ?? '',
    startingRef: options.startingRef ?? 'main',
  }
  const server = createServer((req, res) => {
    void handleRequest(req, res, deps).catch(() => {
      if (!res.headersSent) sendJson(res, 500, { message: '服務暫時無法處理這次請求。' })
    })
  })
  const host = options.host ?? '127.0.0.1'
  const port = options.port ?? 8787
  return new Promise((resolve) => {
    server.listen(port, host, () => {
      const address = server.address()
      resolve({
        server,
        host,
        port: typeof address === 'object' && address ? address.port : port,
        tasks,
      })
    })
  })
}

const isDirect = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isDirect) {
  const port = Number(process.env.CURSOR_API_PORT || 8787)
  const apiKey = process.env.CURSOR_API_KEY ?? ''
  startServer({
    port,
    apiKey,
    repoUrl: process.env.CURSOR_AGENT_REPO ?? '',
    startingRef: process.env.CURSOR_AGENT_REF || 'main',
  }).then(({ host, port: bound }) => {
    console.log(`美拉C 指令服務 http://${host}:${bound}`)
    if (!apiKey.trim()) console.log(MISSING_KEY_MESSAGE)
  })
}
