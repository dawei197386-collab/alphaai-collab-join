export const CURSOR_API_BASE = 'https://api.cursor.com'

export const MISSING_KEY_MESSAGE =
  '尚未設定 CURSOR_API_KEY。請在啟動服務的環境變數裡設定後再送出。'

export function basicAuthHeader(apiKey) {
  return `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`
}

export function scrubSecret(message, apiKey) {
  if (!apiKey || !message) return message
  return message.split(apiKey).join('〔已隱藏〕')
}

/**
 * 模型預設留空：modelId 維持空字串時，請求不會帶 model，由 Cursor 使用帳號預設。
 * 若要指定 Grok，可把 modelId 設為 grok（實際 id 以 GET /v1/models 回傳為準）。
 */
export function buildCreateBody(text, options = {}) {
  const modelId = (options.modelId ?? '').trim()
  const body = {
    prompt: { text },
    name: text.trim().replace(/\s+/g, ' ').slice(0, 40),
  }
  if (modelId) body.model = { id: modelId }
  const repoUrl = (options.repoUrl ?? '').trim()
  if (repoUrl) {
    const startingRef = (options.startingRef ?? 'main').trim() || 'main'
    body.repos = [{ url: repoUrl, startingRef }]
    body.autoCreatePR = false
  }
  return body
}

export function mapRunStatus(apiStatus) {
  switch (apiStatus) {
    case 'CREATING':
      return 'sent'
    case 'RUNNING':
    case 'WAITING_FOR_BACKGROUND_WORK':
      return 'running'
    case 'FINISHED':
      return 'done'
    case 'ERROR':
    case 'CANCELLED':
    case 'EXPIRED':
      return 'failed'
    default:
      return 'running'
  }
}

export function toClientTask(task) {
  return {
    id: task.id,
    text: task.text,
    status: task.status,
    summary: task.summary,
    message: task.message,
    agentUrl: task.agentUrl || '',
  }
}

function isSafeId(value, prefix) {
  return typeof value === 'string' && value.startsWith(prefix) && /^[A-Za-z0-9-]+$/.test(value)
}

function safeAgentUrl(value) {
  if (typeof value !== 'string' || !value) return ''
  try {
    const url = new URL(value)
    if (url.protocol === 'https:' && url.hostname === 'cursor.com') return url.toString()
  } catch {
    return ''
  }
  return ''
}

async function readJson(response) {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function cursorMessage(payload, status) {
  if (status === 401) return 'Cursor 拒絕了這把金鑰。請確認 CURSOR_API_KEY 是否有效。'
  const message = payload?.error?.message
  if (typeof message === 'string' && message.trim()) return message.trim()
  const code = payload?.error?.code
  if (typeof code === 'string' && code.trim()) return `Cursor 回報 ${code.trim()}。`
  return `Cursor API 回應 ${status}。`
}

function failureText(apiStatus) {
  if (apiStatus === 'CANCELLED') return '任務已取消。'
  if (apiStatus === 'EXPIRED') return '任務已逾時。'
  return 'Cursor 雲端 agent 執行失敗。'
}

export async function createCloudRun({ text, apiKey, fetchImpl, repoUrl, startingRef, apiBase, signal }) {
  const key = (apiKey ?? '').trim()
  if (!key) return { ok: false, httpStatus: 503, message: MISSING_KEY_MESSAGE }

  let response
  try {
    response = await fetchImpl(`${apiBase}/v1/agents`, {
      method: 'POST',
      headers: {
        Authorization: basicAuthHeader(key),
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(buildCreateBody(text, { repoUrl, startingRef })),
      signal,
    })
  } catch {
    return { ok: false, httpStatus: 502, message: '連不到 Cursor API。' }
  }

  const payload = await readJson(response)
  if (!response.ok) {
    return { ok: false, httpStatus: 502, message: scrubSecret(cursorMessage(payload, response.status), key) }
  }

  const agentId = payload?.agent?.id
  const runId = payload?.run?.id
  if (!isSafeId(agentId, 'bc-') || !isSafeId(runId, 'run-')) {
    return { ok: false, httpStatus: 502, message: 'Cursor 沒有回傳可追蹤的任務編號。' }
  }

  return {
    ok: true,
    agentId,
    runId,
    agentUrl: safeAgentUrl(payload?.agent?.url),
    status: mapRunStatus(payload?.run?.status),
    summary: '',
    message: '',
  }
}

export async function refreshCloudRun(task, { apiKey, fetchImpl, apiBase, signal }) {
  const key = (apiKey ?? '').trim()
  if (!key) return { ...task, status: 'failed', summary: MISSING_KEY_MESSAGE, message: MISSING_KEY_MESSAGE }

  let response
  try {
    response = await fetchImpl(
      `${apiBase}/v1/agents/${encodeURIComponent(task.agentId)}/runs/${encodeURIComponent(task.runId)}`,
      {
        headers: { Authorization: basicAuthHeader(key), Accept: 'application/json' },
        signal,
      },
    )
  } catch {
    return { ...task, message: '暫時連不到 Cursor API，稍後會再查一次。' }
  }

  const payload = await readJson(response)
  if (!response.ok) {
    return { ...task, message: scrubSecret(cursorMessage(payload, response.status), key) }
  }

  const status = mapRunStatus(payload?.status)
  const result = typeof payload?.result === 'string' ? payload.result.trim() : ''
  if (status === 'done') {
    return { ...task, status, summary: result || '任務已完成，但沒有文字回覆。', message: '' }
  }
  if (status === 'failed') {
    return { ...task, status, summary: result || failureText(payload?.status), message: '' }
  }
  return { ...task, status, summary: result, message: '' }
}
