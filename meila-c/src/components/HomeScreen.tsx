import { chineseText, friendsByRecent, lastMessage } from '../data'
import type { ThreadMap } from '../types'

type Props = {
  threads: ThreadMap
  onOpenChat: (friendId: string) => void
  onBrowseChats: () => void
}

export function HomeScreen({ threads, onOpenChat, onBrowseChats }: Props) {
  const recent = friendsByRecent(threads).slice(0, 3)

  return (
    <div className="screen">
      <header className="hero">
        <p className="eyebrow">MEETAR · 本地示範</p>
        <div className="wordmark">
          <Mark />
          <h1>美拉C</h1>
        </div>
        <p className="lede">
          美拉是連結者社交中心，幫不同語言的人建立和維持關係。翻譯用來支援跨語言聊天，讓對話可以繼續。
        </p>
        <button type="button" className="primary" onClick={onBrowseChats}>
          開始聊天
        </button>
      </header>

      <section className="block" aria-labelledby="about-title">
        <h2 id="about-title">美拉C是什麼</h2>
        <ol className="points">
          <li>
            <span className="num">壹</span>
            <div>
              <h3>建立關係</h3>
              <p>從一次招呼開始，認識另一種語言裡的人。</p>
            </div>
          </li>
          <li>
            <span className="num">貳</span>
            <div>
              <h3>維持關係</h3>
              <p>把對話留在生活裡，而不是停在單次翻譯。</p>
            </div>
          </li>
          <li>
            <span className="num">參</span>
            <div>
              <h3>跨語言聊天</h3>
              <p>每則訊息下面附上模擬翻譯，讓雙方都讀得懂。</p>
            </div>
          </li>
        </ol>
      </section>

      <section className="block" aria-labelledby="recent-title">
        <div className="section-row">
          <h2 id="recent-title">最近的對話</h2>
          <button type="button" className="text-button" onClick={onBrowseChats}>
            全部
          </button>
        </div>
        <ul className="people">
          {recent.map((friend) => {
            const message = lastMessage(threads[friend.id])
            return (
              <li key={friend.id}>
                <button type="button" className="person" onClick={() => onOpenChat(friend.id)}>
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
                      {message ? ` · ${chineseText(message)}` : ''}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      <p className="fine">
        好友、對話與翻譯只在這次開啟中模擬。指令會經由本機服務交給 Cursor 雲端 agent，金鑰不會進到瀏覽器。重新整理後會回到示範對話，畫面上的指令狀態也不會留下。
      </p>
      <footer className="legal">
        <a href="../meetar-privacy.html">私隱政策</a>
        <a href="../meetar-child-safety.html">兒童安全標準</a>
      </footer>
    </div>
  )
}

function Mark() {
  return (
    <svg className="mark" viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="18" cy="24" r="10" />
      <circle cx="30" cy="24" r="10" />
    </svg>
  )
}
