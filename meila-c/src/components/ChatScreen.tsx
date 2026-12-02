import { useEffect, useRef, useState, type FormEvent } from 'react'
import { chineseText, friendById, friendsByRecent, lastMessage } from '../data'
import { formatTime, simulateTranslation } from '../translate'
import type { ChatMessage, ThreadMap } from '../types'

const SUGGESTIONS = ['你好', '最近好嗎', '週末見']

type Props = {
  openFriendId: string | null
  threads: ThreadMap
  onOpenFriend: (friendId: string) => void
  onCloseThread: () => void
  onThreadsChange: (threads: ThreadMap) => void
}

export function ChatScreen({ openFriendId, threads, onOpenFriend, onCloseThread, onThreadsChange }: Props) {
  const friend = openFriendId ? friendById(openFriendId) : undefined
  if (!friend) {
    return <ChatList threads={threads} onOpenFriend={onOpenFriend} />
  }
  return (
    <Thread
      friendId={friend.id}
      threads={threads}
      onCloseThread={onCloseThread}
      onThreadsChange={onThreadsChange}
    />
  )
}

function ChatList({ threads, onOpenFriend }: { threads: ThreadMap; onOpenFriend: (friendId: string) => void }) {
  const ordered = friendsByRecent(threads)
  return (
    <div className="screen">
      <header className="page-head">
        <h1>聊天</h1>
        <p>選一位朋友。送出訊息後，下方會出現模擬翻譯。</p>
      </header>
      <ul className="people">
        {ordered.map((friend) => {
          const message = lastMessage(threads[friend.id])
          return (
            <li key={friend.id}>
              <button type="button" className="person" onClick={() => onOpenFriend(friend.id)}>
                <span className="avatar" style={{ background: friend.hue }}>
                  {friend.initial}
                </span>
                <span className="person-copy">
                  <span className="person-line">
                    <strong>{friend.name}</strong>
                    <span className="when">{message?.timeLabel}</span>
                  </span>
                  <span className="sub">
                    {friend.langLabel}
                    {message ? ` · ${chineseText(message)}` : ' · 還沒有訊息'}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function Thread({
  friendId,
  threads,
  onCloseThread,
  onThreadsChange,
}: {
  friendId: string
  threads: ThreadMap
  onCloseThread: () => void
  onThreadsChange: (threads: ThreadMap) => void
}) {
  const friend = friendById(friendId)
  const messages = threads[friendId] ?? []
  const [draft, setDraft] = useState('')
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTop = log.scrollHeight
  }, [messages.length, friendId])

  if (!friend) return null

  function send(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || !friend) return
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      from: 'me',
      text,
      translation: simulateTranslation(text, friend.lang),
      timeLabel: formatTime(new Date()),
      at: Date.now(),
    }
    onThreadsChange({
      ...threads,
      [friend.id]: [...(threads[friend.id] ?? []), message],
    })
    setDraft('')
  }

  return (
    <div className="thread">
      <header className="thread-head">
        <button type="button" className="back" onClick={onCloseThread}>
          返回
        </button>
        <div>
          <h1>{friend.name}</h1>
          <p>
            {friend.langLabel} · {friend.city}
          </p>
        </div>
      </header>
      <div className="log" ref={logRef} role="log" aria-label="對話內容" aria-relevant="additions">
        {messages.length === 0 ? <p className="empty">還沒有對話。寫下一句話開始。</p> : null}
        {messages.map((message) => (
          <article key={message.id} className={message.from === 'me' ? 'bubble me' : 'bubble them'}>
            <p className="bubble-text">{message.text}</p>
            <p className="bubble-tr">
              <span className="tr-label">
                {message.from === 'me' ? `模擬翻譯 · ${friend.langLabel}` : '模擬翻譯 · 中文'}
              </span>
              {message.translation}
            </p>
            <time>{message.timeLabel}</time>
          </article>
        ))}
      </div>
      <div className="composer">
        <div className="chips" aria-label="示範短句">
          {SUGGESTIONS.map((phrase) => (
            <button key={phrase} type="button" className="chip" onClick={() => setDraft(phrase)}>
              {phrase}
            </button>
          ))}
        </div>
        <form onSubmit={send}>
          <label className="sr-only" htmlFor="draft">
            訊息
          </label>
          <input
            id="draft"
            data-testid="composer-input"
            value={draft}
            maxLength={500}
            placeholder="寫一句話，例如：最近好嗎"
            autoComplete="off"
            onChange={(event) => setDraft(event.target.value)}
          />
          <button type="submit" data-testid="composer-send" disabled={!draft.trim()}>
            送出
          </button>
        </form>
        <p className="hint">常用短句會換成對照譯文，其他句子會標成模擬預覽。</p>
      </div>
    </div>
  )
}
