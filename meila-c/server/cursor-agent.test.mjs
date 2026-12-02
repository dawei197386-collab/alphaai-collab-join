import assert from 'node:assert/strict'
import { test } from 'node:test'
import { MISSING_KEY_MESSAGE, buildCreateBody, mapRunStatus } from './cursor-agent.mjs'
import { startServer } from './index.mjs'

const FAKE_KEY = 'test-key-should-not-leak'

test('建立請求預設不帶模型', () => {
  const body = buildCreateBody('用一句話說明美拉是什麼')
  assert.equal(body.prompt.text, '用一句話說明美拉是什麼')
  assert.equal('model' in body, false)
  assert.equal(JSON.stringify(body).includes(FAKE_KEY), false)
})

test('有倉庫時才附上 repos，而且不自動開拉取請求', () => {
  const body = buildCreateBody('看一下 README', {
    repoUrl: 'https://github.com/dawei197386-collab/alphaai-collab-join',
    startingRef: 'main',
  })
  assert.deepEqual(body.repos, [
    { url: 'https://github.com/dawei197386-collab/alphaai-collab-join', startingRef: 'main' },
  ])
  assert.equal(body.autoCreatePR, false)
  assert.equal('model' in body, false)
})

test('執行狀態對應到畫面用的四種狀態', () => {
  assert.equal(mapRunStatus('CREATING'), 'sent')
  assert.equal(mapRunStatus('RUNNING'), 'running')
  assert.equal(mapRunStatus('WAITING_FOR_BACKGROUND_WORK'), 'running')
  assert.equal(mapRunStatus('FINISHED'), 'done')
  assert.equal(mapRunStatus('ERROR'), 'failed')
  assert.equal(mapRunStatus('CANCELLED'), 'failed')
  assert.equal(mapRunStatus('EXPIRED'), 'failed')
})

test('缺少金鑰時回明確錯誤，而且不會呼叫 Cursor', async () => {
  let called = false
  const { server, port } = await startServer({
    port: 0,
    apiKey: '',
    fetchImpl: async () => {
      called = true
      throw new Error('不應呼叫')
    },
  })
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/instructions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '你好' }),
    })
    const payload = await response.json()
    assert.equal(response.status, 503)
    assert.equal(payload.message, MISSING_KEY_MESSAGE)
    assert.equal(called, false)
    assert.equal(JSON.stringify(payload).includes('test-key'), false)
  } finally {
    server.close()
  }
})

test('模擬 Cursor 後，狀態會從已送出走到完成並帶回覆', async () => {
  let reads = 0
  const seen = []
  const fetchImpl = async (url, init) => {
    seen.push({ url, authorization: init?.headers?.Authorization, body: init?.body })
    if (init?.method === 'POST') {
      return jsonResponse({
        agent: {
          id: 'bc-11111111-1111-1111-1111-111111111111',
          url: 'https://cursor.com/agents/bc-11111111-1111-1111-1111-111111111111',
        },
        run: { id: 'run-22222222-2222-2222-2222-222222222222', status: 'CREATING' },
      })
    }
    reads += 1
    if (reads === 1) return jsonResponse({ status: 'RUNNING' })
    return jsonResponse({ status: 'FINISHED', result: '美拉幫不同語言的人維持關係。' })
  }

  const { server, port } = await startServer({ port: 0, apiKey: `  ${FAKE_KEY}  `, fetchImpl })
  try {
    const created = await fetch(`http://127.0.0.1:${port}/api/instructions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '用一句話說明美拉是什麼' }),
    })
    const task = await created.json()
    assert.equal(created.status, 201)
    assert.equal(task.status, 'sent')
    assert.equal(task.summary, '')
    assert.equal(task.agentId, undefined)
    assert.equal(task.runId, undefined)

    const running = await fetch(`http://127.0.0.1:${port}/api/instructions/${task.id}`)
    const runningBody = await running.json()
    assert.equal(runningBody.status, 'running')

    const done = await fetch(`http://127.0.0.1:${port}/api/instructions/${task.id}`)
    const doneBody = await done.json()
    assert.equal(doneBody.status, 'done')
    assert.equal(doneBody.summary, '美拉幫不同語言的人維持關係。')

    const raw = JSON.stringify(seen) + JSON.stringify(task) + JSON.stringify(doneBody)
    assert.equal(raw.includes(FAKE_KEY), false)
    const createBody = JSON.parse(seen[0].body)
    assert.equal('model' in createBody, false)
    assert.match(seen[0].authorization, /^Basic /)
  } finally {
    server.close()
  }
})

test('Cursor 回報失敗時，狀態是失敗並附上原因', async () => {
  const fetchImpl = async (_url, init) => {
    if (init?.method === 'POST') {
      return jsonResponse({
        agent: { id: 'bc-aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' },
        run: { id: 'run-bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', status: 'CREATING' },
      })
    }
    return jsonResponse({ status: 'ERROR', result: '這個倉庫目前無法讀取。' })
  }
  const { server, port } = await startServer({ port: 0, apiKey: FAKE_KEY, fetchImpl })
  try {
    const created = await fetch(`http://127.0.0.1:${port}/api/instructions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '檢查倉庫' }),
    })
    const task = await created.json()
    const failed = await fetch(`http://127.0.0.1:${port}/api/instructions/${task.id}`)
    const body = await failed.json()
    assert.equal(body.status, 'failed')
    assert.equal(body.summary, '這個倉庫目前無法讀取。')
  } finally {
    server.close()
  }
})

function jsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }
}
