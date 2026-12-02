import type { Tab } from '../types'

type Props = {
  tab: Tab
  onChange: (tab: Tab) => void
}

const items: { id: Tab; label: string }[] = [
  { id: 'home', label: '首頁' },
  { id: 'chat', label: '聊天' },
  { id: 'friends', label: '好友' },
  { id: 'command', label: '指令' },
  { id: 'me', label: '我的' },
]

export function TabBar({ tab, onChange }: Props) {
  return (
    <nav className="tabbar" aria-label="主要">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          data-testid={`tab-${item.id}`}
          aria-current={tab === item.id ? 'page' : undefined}
          onClick={() => onChange(item.id)}
        >
          <Icon name={item.id} />
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  )
}

function Icon({ name }: { name: Tab }) {
  if (name === 'home') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 11.2 12 4.8l7.5 6.4V19a1.2 1.2 0 0 1-1.2 1.2h-4.1V14h-4.4v6.2H5.7A1.2 1.2 0 0 1 4.5 19z" />
      </svg>
    )
  }
  if (name === 'chat') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M6.2 16.4 4.4 20l3.8-1.4A8 8 0 1 0 6.2 16.4z" />
      </svg>
    )
  }
  if (name === 'friends') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="9" cy="9" r="2.7" />
        <circle cx="16" cy="10" r="2.2" />
        <path d="M4.6 18.4c.5-2.3 2.3-3.6 4.4-3.6s3.9 1.3 4.4 3.6" />
        <path d="M14 15c1.5-.2 3 .4 3.8 2" />
      </svg>
    )
  }
  if (name === 'command') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 8.5 12 12l-4 3.5" />
        <path d="M13 16.5h5" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8.2" r="3" />
      <path d="M5.6 19c.7-2.8 2.8-4.3 6.4-4.3s5.7 1.5 6.4 4.3" />
    </svg>
  )
}
