import { useState } from 'react'
import { ChatScreen } from './components/ChatScreen'
import { FriendsScreen } from './components/FriendsScreen'
import { HomeScreen } from './components/HomeScreen'
import { InstructionScreen } from './components/InstructionScreen'
import { ProfileScreen } from './components/ProfileScreen'
import { TabBar } from './components/TabBar'
import { seedThreads } from './data'
import type { Tab, ThreadMap } from './types'
import './styles.css'

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [openFriendId, setOpenFriendId] = useState<string | null>(null)
  const [threads, setThreads] = useState<ThreadMap>(seedThreads)

  function selectTab(next: Tab) {
    if (next === 'chat' && tab === 'chat') setOpenFriendId(null)
    setTab(next)
  }

  function browseChats() {
    setOpenFriendId(null)
    setTab('chat')
  }

  function openChat(friendId: string) {
    setOpenFriendId(friendId)
    setTab('chat')
  }

  return (
    <div className="stage">
      <div className="app">
        <main className="main">
          {tab === 'home' ? (
            <HomeScreen threads={threads} onOpenChat={openChat} onBrowseChats={browseChats} />
          ) : null}
          {tab === 'chat' ? (
            <ChatScreen
              openFriendId={openFriendId}
              threads={threads}
              onOpenFriend={setOpenFriendId}
              onCloseThread={() => setOpenFriendId(null)}
              onThreadsChange={setThreads}
            />
          ) : null}
          {tab === 'friends' ? <FriendsScreen onMessage={openChat} /> : null}
          {tab === 'command' ? <InstructionScreen /> : null}
          {tab === 'me' ? <ProfileScreen /> : null}
        </main>
        <TabBar tab={tab} onChange={selectTab} />
      </div>
    </div>
  )
}
