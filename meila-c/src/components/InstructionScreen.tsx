import { useEffect, useState, type FormEvent } from 'react'
import type { InstructionStatus, InstructionTask } from '../types'

const STATUS_LABEL: Record<InstructionStatus, string> = {
  sent: '已送出',
  running: '進行中',
  done: '完成',
  failed: '失敗',
}

export function InstructionScreen() {
  const [draft, setDraft] = useState('')
  const [tasks, setTasks] = useState<InstructionTask[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const pendingIds = tasks
    .filter((task) => task.status === 'sent' || task.status === 'running')
    .map((task) => task.id)
    .join(',')

  useEffect(() => {
    if (!pendingIds) return
    let cancelled = false

    async function poll() {
      const ids = pendingIds.split(',')
      const updates = await Promise.all(
        ids.map(async (id) => {
          try {
            const response = await fetch(`/api/instructions/${id}`)
            if (response.status === 404) {
              return {
                id,
                status: 'failed' as const,
                summary: '找不到這次任務。服務可能已重新啟動。',
                message: '',
                agentUrl: '',
              }
            }
            if (!response.ok) return null
            return (await response.json()) as InstructionTask
          } catch {
            return null
          }
        }),
      )
      if (cancelled) return
      setTasks((current) =>
        current.map((task) => {
          const next = updates.find((item) => item?.id === task.id)
          if (!next?.status) return task
          return {
            ...task,
            status: next.status,
            summary: next.summary ?? task.summary,
            message: next.message ?? '',
            agentUrl: next.agentUrl ?? task.agentUrl,
          }
        }),
      )
    }

    const timer = window.setInterval(() => {
      void poll()
    }, 2000)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [pendingIds])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) {
      setFormError('請先寫下指令。')
      return
    }
    setSubmitting(true)
    setFormError('')
    try {
      const response = await fetch('/api/instructions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      })
      const payload = (await response.json().catch(() => null)) as { message?: string } & Partial<InstructionTask> | null
      if (!response.ok || !payload?.id || !payload.status) {
        setFormError(payload?.message || '送出失敗。')
        return
      }
      setTasks((current) => [payload as InstructionTask, ...current])
      setDraft('')
    } catch {
      setFormError('連不到本機服務。請先在 meila-c 啟動 Node 服務。')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="screen">
      <header className="page-head">
        <h1>指令</h1>
        <p>寫下要做的事，交給 Cursor 雲端 agent。金鑰只留在本機服務，不會送到瀏覽器。</p>
      </header>
      <form className="instruction-form" onSubmit={onSubmit}>
        <label htmlFor="instruction">這次指令</label>
        <textarea
          id="instruction"
          data-testid="instruction-input"
          value={draft}
          maxLength={4000}
          placeholder="例如：用一句話說明美拉是什麼"
          onChange={(event) => setDraft(event.target.value)}
        />
        <button type="submit" className="primary" data-testid="instruction-send" disabled={submitting || !draft.trim()}>
          {submitting ? '送出中' : '送出'}
        </button>
        {formError ? (
          <p className="form-error" role="alert">
            {formError}
          </p>
        ) : null}
      </form>
      <section aria-live="polite">
        {tasks.length === 0 ? <p className="fine">還沒有送出的指令。</p> : null}
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id}>
              <article className="task-card">
                <p className="task-text">{task.text}</p>
                <p>
                  <span className={`status status-${task.status}`} data-testid="instruction-status">
                    {STATUS_LABEL[task.status]}
                  </span>
                </p>
                <p className="summary-label">回覆摘要</p>
                <p>{task.summary || '尚無回覆。'}</p>
                {task.agentUrl ? (
                  <p>
                    <a href={task.agentUrl} target="_blank" rel="noreferrer">
                      在 Cursor 查看
                    </a>
                  </p>
                ) : null}
              </article>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
