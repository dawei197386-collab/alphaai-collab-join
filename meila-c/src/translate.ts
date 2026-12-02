import type { Lang } from './types'

const PHRASES: Record<string, Record<Lang, string>> = {
  你好: { en: 'Hello', ja: 'こんにちは', ko: '안녕하세요', fr: 'Bonjour' },
  早安: { en: 'Good morning', ja: 'おはよう', ko: '좋은 아침', fr: 'Bonjour' },
  晚安: { en: 'Good night', ja: 'おやすみ', ko: '잘 자', fr: 'Bonne nuit' },
  最近好嗎: {
    en: 'How have you been lately?',
    ja: '最近どう？',
    ko: '요즘 어때?',
    fr: 'Comment tu vas ces temps-ci ?',
  },
  我很好: { en: "I'm well.", ja: '元気だよ。', ko: '잘 지내.', fr: 'Je vais bien.' },
  謝謝你: { en: 'Thank you.', ja: 'ありがとう。', ko: '고마워.', fr: 'Merci.' },
  謝謝: { en: 'Thanks.', ja: 'ありがとう。', ko: '고마워.', fr: 'Merci.' },
  週末見: {
    en: 'See you this weekend.',
    ja: '週末に会おう。',
    ko: '주말에 보자.',
    fr: 'On se voit ce week-end.',
  },
  下次再聊: {
    en: "Let's talk again soon.",
    ja: 'また話そう。',
    ko: '다음에 또 이야기하자.',
    fr: 'On se reparle bientôt.',
  },
  一起吃飯吧: {
    en: "Let's have a meal together.",
    ja: '一緒にご飯を食べよう。',
    ko: '같이 밥 먹자.',
    fr: 'Mangeons ensemble.',
  },
  今天天氣真好: {
    en: 'The weather is lovely today.',
    ja: '今日はいい天気だね。',
    ko: '오늘 날씨가 정말 좋다.',
    fr: 'Il fait très beau aujourd’hui.',
  },
  我想你了: {
    en: "I've been thinking of you.",
    ja: '会いたくなった。',
    ko: '보고 싶었어.',
    fr: 'Tu m’as manqué.',
  },
  保重: { en: 'Take care.', ja: '気をつけて。', ko: '몸 조심해.', fr: 'Prends soin de toi.' },
  明天見: { en: 'See you tomorrow.', ja: 'また明日。', ko: '내일 봐.', fr: 'À demain.' },
  好的: { en: 'Okay.', ja: 'わかった。', ko: '알겠어.', fr: 'D’accord.' },
  好呀: { en: 'Sounds good.', ja: 'いいね。', ko: '좋아.', fr: 'Avec plaisir.' },
  沒問題: { en: 'No problem.', ja: '問題ないよ。', ko: '문제없어.', fr: 'Pas de problème.' },
  再見: { en: 'Goodbye.', ja: 'じゃあね。', ko: '잘 가.', fr: 'Au revoir.' },
  我到了: { en: "I've arrived.", ja: '着いたよ。', ko: '도착했어.', fr: 'Je suis arrivé.' },
  等一下: { en: 'One moment.', ja: '少し待って。', ko: '잠깐만.', fr: 'Un instant.' },
  辛苦了: {
    en: "You've worked hard.",
    ja: 'お疲れさま。',
    ko: '수고했어.',
    fr: 'Tu as bien travaillé.',
  },
  今天忙嗎: {
    en: 'Are you busy today?',
    ja: '今日は忙しい？',
    ko: '오늘 바빠?',
    fr: 'Tu es occupé aujourd’hui ?',
  },
  有空再聊: {
    en: "Let's talk when you're free.",
    ja: '暇なときにまた話そう。',
    ko: '시간 날 때 다시 이야기하자.',
    fr: 'On se parle quand tu as le temps.',
  },
  我明白: { en: 'I understand.', ja: 'わかった。', ko: '이해했어.', fr: 'Je comprends.' },
  慢慢來: { en: 'Take your time.', ja: 'ゆっくりでいいよ。', ko: '천천히 해도 돼.', fr: 'Prends ton temps.' },
}

const PHRASE_KEYS = Object.keys(PHRASES).sort((a, b) => b.length - a.length)

const PHRASE_PATTERN = new RegExp(PHRASE_KEYS.map(escapeRegExp).join('|'), 'g')

const FALLBACK: Record<Lang, (text: string) => string> = {
  en: (text) => `Simulated preview: ${text}`,
  ja: (text) => `模擬プレビュー：${text}`,
  ko: (text) => `모의 미리보기: ${text}`,
  fr: (text) => `Aperçu simulé : ${text}`,
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalize(input: string): string {
  return input.replace(/[\s\u3000！!。．.？?～~，,、]/gu, '')
}

export function simulateTranslation(text: string, lang: Lang): string {
  const trimmed = text.trim()
  const exact = PHRASES[normalize(trimmed)]
  if (exact) return exact[lang]

  let hits = 0
  const mixed = trimmed.replace(PHRASE_PATTERN, (phrase) => {
    hits += 1
    return PHRASES[phrase][lang]
  })
  if (hits > 0) return mixed.replace(/[，、]/g, ' ').replace(/\s{2,}/g, ' ').trim()
  return FALLBACK[lang](trimmed)
}

export function formatTime(date: Date): string {
  // 美拉由香港營運，新訊息的時間固定顯示香港時間。
  return new Intl.DateTimeFormat('zh-Hant-HK', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: 'Asia/Hong_Kong',
  }).format(date)
}
