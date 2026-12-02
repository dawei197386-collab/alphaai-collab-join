import { friends } from '../data'

type Props = {
  onMessage: (friendId: string) => void
}

export function FriendsScreen({ onMessage }: Props) {
  return (
    <div className="screen">
      <header className="page-head">
        <h1>好友</h1>
        <p>四位示範好友，語言各不相同。按「傳訊息」進入對話。</p>
      </header>
      <ul className="cards">
        {friends.map((friend) => (
          <li key={friend.id}>
            <article className="friend-card">
              <div className="friend-top">
                <span className="avatar" style={{ background: friend.hue }}>
                  {friend.initial}
                </span>
                <div>
                  <h2>{friend.name}</h2>
                  <p>
                    {friend.langLabel} · {friend.city}
                  </p>
                </div>
              </div>
              <p className="relation">{friend.relation}</p>
              <button type="button" className="secondary" onClick={() => onMessage(friend.id)}>
                傳訊息
              </button>
            </article>
          </li>
        ))}
      </ul>
    </div>
  )
}
