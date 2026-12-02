import type { ChatMessage, Friend, Profile, ThreadMap } from './types'

export const profile: Profile = {
  name: '林知夏',
  initial: '夏',
  city: '香港',
  language: '繁體中文',
  bio: '想認識不同語言的人，並且把關係維持下去。翻譯是為了讓聊天可以繼續。',
}

export const friends: Friend[] = [
  {
    id: 'seoyeon',
    name: '박서연',
    lang: 'ko',
    langLabel: '韓語',
    city: '首爾',
    relation: '語言交換的朋友。一邊練發音，一邊把每週的對話維持下去。',
    initial: '서',
    hue: '#8c4a3a',
  },
  {
    id: 'aya',
    name: '綾瀨 葵',
    lang: 'ja',
    langLabel: '日語',
    city: '京都',
    relation: '一起學做家常菜，約定每週互通一次近況。',
    initial: '葵',
    hue: '#1e4d43',
  },
  {
    id: 'noah',
    name: 'Noah Bennett',
    lang: 'en',
    langLabel: '英語',
    city: '愛丁堡',
    relation: '讀書會認識，會交換正在讀的章節。',
    initial: 'N',
    hue: '#3d5a80',
  },
  {
    id: 'camille',
    name: 'Camille Laurent',
    lang: 'fr',
    langLabel: '法語',
    city: '里昂',
    relation: '打算春天見面走走，先用訊息把日子說清楚。',
    initial: 'C',
    hue: '#6b4c7a',
  },
]

export const seedThreads: ThreadMap = {
  seoyeon: [
    {
      id: 'seoyeon-1',
      from: 'them',
      text: '오늘 발음 연습 고마워.',
      translation: '今天的發音練習，謝謝你。',
      timeLabel: '09:18',
      at: 40,
    },
    {
      id: 'seoyeon-2',
      from: 'me',
      text: '我們明天同一時間再練。',
      translation: '내일 같은 시간에 또 연습하자.',
      timeLabel: '09:26',
      at: 41,
    },
  ],
  aya: [
    {
      id: 'aya-1',
      from: 'them',
      text: '今週末、一緒に味噌汁を作らない？',
      translation: '這個週末要不要一起做味噌湯？',
      timeLabel: '昨天',
      at: 30,
    },
    {
      id: 'aya-2',
      from: 'me',
      text: '好呀，我想學。',
      translation: 'いいね。やってみたい。',
      timeLabel: '昨天',
      at: 31,
    },
  ],
  noah: [
    {
      id: 'noah-1',
      from: 'them',
      text: 'I finished the chapter you mentioned.',
      translation: '你提過的那一章，我讀完了。',
      timeLabel: '週三',
      at: 20,
    },
    {
      id: 'noah-2',
      from: 'me',
      text: '最近好嗎',
      translation: 'How have you been lately?',
      timeLabel: '週三',
      at: 21,
    },
  ],
  camille: [
    {
      id: 'camille-1',
      from: 'them',
      text: 'On se retrouve au café en avril ?',
      translation: '四月要不要在咖啡館碰面？',
      timeLabel: '上週',
      at: 10,
    },
    {
      id: 'camille-2',
      from: 'me',
      text: '好的，我把日子空出來。',
      translation: 'D’accord, je garde ces jours-là.',
      timeLabel: '上週',
      at: 11,
    },
  ],
}

export function friendById(id: string): Friend | undefined {
  return friends.find((friend) => friend.id === id)
}

export function lastMessage(messages: ChatMessage[] | undefined): ChatMessage | undefined {
  if (!messages || messages.length === 0) return undefined
  return messages[messages.length - 1]
}

export function chineseText(message: ChatMessage): string {
  return message.from === 'me' ? message.text : message.translation
}

export function friendsByRecent(threads: ThreadMap): Friend[] {
  return [...friends].sort((a, b) => {
    const left = lastMessage(threads[a.id])?.at ?? 0
    const right = lastMessage(threads[b.id])?.at ?? 0
    return right - left
  })
}
