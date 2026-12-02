export type Lang = 'en' | 'ja' | 'ko' | 'fr'

export type Tab = 'home' | 'chat' | 'friends' | 'me'

export type Friend = {
  id: string
  name: string
  lang: Lang
  langLabel: string
  city: string
  relation: string
  initial: string
  hue: string
}

export type ChatMessage = {
  id: string
  from: 'me' | 'them'
  text: string
  translation: string
  timeLabel: string
  at: number
}

export type ThreadMap = Record<string, ChatMessage[]>

export type Profile = {
  name: string
  initial: string
  city: string
  language: string
  bio: string
}
