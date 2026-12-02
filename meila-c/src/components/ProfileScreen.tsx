import { profile } from '../data'

export function ProfileScreen() {
  return (
    <div className="screen">
      <header className="page-head">
        <h1>我的</h1>
        <p>這是示範身份，只存在這次開啟裡。</p>
      </header>
      <section className="profile-card">
        <span className="avatar large">{profile.initial}</span>
        <div>
          <h2>{profile.name}</h2>
          <p>
            {profile.language} · {profile.city}
          </p>
        </div>
        <p className="bio">{profile.bio}</p>
      </section>
      <dl className="facts">
        <div>
          <dt>介面語言</dt>
          <dd>繁體中文</dd>
        </div>
        <div>
          <dt>翻譯</dt>
          <dd>本地模擬，未連接服務</dd>
        </div>
        <div>
          <dt>所在地</dt>
          <dd>{profile.city}</dd>
        </div>
      </dl>
      <section className="block" aria-labelledby="policy-title">
        <h2 id="policy-title">說明與安全</h2>
        <div className="links">
          <a href="../meetar-privacy.html">
            <span>
              <strong>私隱政策</strong>
              <small>美拉如何處理個人資料</small>
            </span>
            <span aria-hidden="true">前往</span>
          </a>
          <a href="../meetar-child-safety.html">
            <span>
              <strong>兒童安全標準</strong>
              <small>開啟說明頁</small>
            </span>
            <span aria-hidden="true">前往</span>
          </a>
        </div>
      </section>
    </div>
  )
}
