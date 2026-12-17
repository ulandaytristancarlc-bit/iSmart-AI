'use client'

import { useState } from 'react'
import { BookOpen, ClipboardCheck, History, Plus, Send, Sparkles } from 'lucide-react'
import { ismartSubjects } from '@/components/ismart-academic-workspaces'

type ChatKind = 'AI Summary' | 'Flashcard' | 'Practice Quiz'
type ChatBlock = { heading: string; body: string }
type ChatSession = { id: string; kind: ChatKind; subjectCode: string; title: string; time: string; prompt: string; blocks: ChatBlock[] }

const chatKinds: ChatKind[] = ['AI Summary', 'Flashcard', 'Practice Quiz']
const kindIcons = { 'AI Summary': Sparkles, Flashcard: BookOpen, 'Practice Quiz': ClipboardCheck }
const kindTint = { 'AI Summary': 'sky', Flashcard: 'mint', 'Practice Quiz': 'sand' }
const kindLabel = { 'AI Summary': 'AI Summary', Flashcard: 'Flashcards', 'Practice Quiz': 'Practice Quiz' }

const promptStarters = ['Understand a concept', 'Make a study plan', 'Practice for a quiz']

const historySeed: ChatSession[] = [
  {
    id: 'summary-normalization', kind: 'AI Summary', subjectCode: 'CS302', title: 'Normalization at a glance', time: 'Today · 9:20 AM',
    prompt: 'Summarize first, second, and third normal form.',
    blocks: [
      { heading: '1NF', body: 'Every column holds a single value and each row is uniquely identifiable.' },
      { heading: '2NF', body: 'Already in 1NF, and every non-key column depends on the whole primary key.' },
      { heading: '3NF', body: 'Already in 2NF, and non-key columns do not depend on other non-key columns.' },
    ],
  },
  {
    id: 'summary-requirements', kind: 'AI Summary', subjectCode: 'IT401', title: 'Requirements mapping recap', time: 'Dec 12 · 2:05 PM',
    prompt: 'Recap the requirements mapping lesson.',
    blocks: [{ heading: 'Key idea', body: 'Trace each user story to a requirement, a test, and a delivered feature.' }],
  },
  {
    id: 'flashcards-keys', kind: 'Flashcard', subjectCode: 'CS302', title: 'Candidate keys review', time: 'Yesterday · 4:10 PM',
    prompt: 'Make flashcards on primary and candidate keys.',
    blocks: [
      { heading: 'What is a candidate key?', body: 'A minimal set of columns that uniquely identifies a row.' },
      { heading: 'Primary vs candidate key?', body: 'The primary key is the candidate key chosen to identify rows.' },
      { heading: 'What is a functional dependency?', body: 'When one column value determines another column value.' },
    ],
  },
  {
    id: 'quiz-security', kind: 'Practice Quiz', subjectCode: 'SEC4A', title: 'Network security basics', time: 'Dec 11 · 1:35 PM',
    prompt: 'Quiz me on network security basics.',
    blocks: [
      { heading: 'Q1 · What does a firewall do?', body: 'Filters network traffic based on defined rules.' },
      { heading: 'Q2 · Why use MFA?', body: 'It limits the impact of stolen passwords.' },
    ],
  },
]

export function StudentAIChat({ showNotice }: { showNotice: (text: string) => void }) {
  const [mode, setMode] = useState<ChatKind>('AI Summary')
  const [subjectCode, setSubjectCode] = useState('CS302')
  const [draft, setDraft] = useState('')
  const [sessions, setSessions] = useState<ChatSession[]>(historySeed)
  const [historyFilter, setHistoryFilter] = useState<'All' | ChatKind>('All')
  const [activeId, setActiveId] = useState<string | null>(null)
  const active = sessions.find((session) => session.id === activeId) ?? null
  const visibleKinds = historyFilter === 'All' ? chatKinds : [historyFilter]

  const startNewChat = () => { setActiveId(null); setDraft('') }

  const sendPrompt = () => {
    const prompt = draft.trim()
    if (!prompt) return
    const session: ChatSession = {
      id: crypto.randomUUID(), kind: mode, subjectCode, title: prompt.length > 48 ? `${prompt.slice(0, 48)}…` : prompt,
      time: 'Just now', prompt, blocks: [],
    }
    setSessions((current) => [session, ...current])
    setActiveId(session.id)
    setDraft('')
    showNotice(`Saved to your ${mode} history.`)
  }

  return <div className="aichat-layout">
    <section className="panel-card aichat-main">
      <div className="ismart-section-heading">
        <div className="ai-chat-greeting"><span className="squircle-icon"><Sparkles size={21} /></span><span className="eyebrow">YOUR STUDY SPACE</span><h2>{active ? active.title : 'Hi Alex, what are you studying today?'}</h2><p>{active ? `${kindLabel[active.kind]} · ${active.subjectCode} · ${active.time}` : 'A little help, right when you need it.'}</p></div>
        <button className="button button-outline button-sm" onClick={startNewChat}><Plus size={15} /> New chat</button>
      </div>

      {active ? <div className="aichat-thread">
        <div className="aichat-bubble aichat-bubble-user"><span className="chat-avatar">AM</span><p>{active.prompt}</p></div>
        <div className="aichat-bubble aichat-bubble-ai">
          <span className="squircle-icon"><Sparkles size={16} /></span>
          {active.blocks.length ? <div className={`aichat-blocks aichat-blocks-${active.kind === 'AI Summary' ? 'summary' : active.kind === 'Flashcard' ? 'cards' : 'quiz'}`}>
            {active.blocks.map((block) => <article key={block.heading}><b>{block.heading}</b><p>{block.body}</p></article>)}
          </div> : <p className="aichat-pending">Your {active.kind.toLowerCase()} request is saved. The AI reply will appear here once the AI service is connected.</p>}
        </div>
      </div> : <div className="aichat-empty">
        <div className="ai-chat-suggestions">{promptStarters.map((prompt) => <button className="ai-chat-suggestion" key={prompt} onClick={() => { setDraft(prompt); if (prompt === 'Practice for a quiz') setMode('Practice Quiz'); else if (prompt === 'Make a study plan') setMode('AI Summary') }}><span className="squircle-icon"><Sparkles size={17} /></span><b>{prompt}</b></button>)}</div>
      </div>}

      <div className="aichat-controls">
        <div className="aichat-mode-tabs" role="tablist" aria-label="Study mode">{chatKinds.map((kind) => { const Icon = kindIcons[kind]; return <button type="button" role="tab" aria-selected={mode === kind} className={mode === kind ? 'active' : ''} key={kind} onClick={() => setMode(kind)}><Icon size={14} /> {kind}</button> })}</div>
        <div className="aichat-source-controls">
          <label className="aichat-subject"><span className="sr-only">Subject</span><select value={subjectCode} onChange={(event) => setSubjectCode(event.target.value)}>{ismartSubjects.map((subject) => <option key={subject.code} value={subject.code}>{subject.code} · {subject.name}</option>)}</select></label>
        </div>
      </div>
      <form className="ai-chat-composer" onSubmit={(event) => { event.preventDefault(); sendPrompt() }}>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && (event.nativeEvent.isComposing || event.keyCode === 229)) event.preventDefault() }} aria-label="Ask iSmart AI Chat" placeholder="Ask anything about your class…" />
        <button className="button button-primary" type="submit" disabled={!draft.trim()}><Send size={16} /> Send</button>
      </form>
      <p className="ai-chat-preview-note">AI can make mistakes. Check important information with your instructor.</p>
    </section>

    <aside className="panel-card aichat-history" aria-label="Study chat history">
      <div className="ismart-section-heading aichat-history-heading"><div><span className="eyebrow">HISTORY</span><h2>Your study chats</h2></div><span className="squircle-icon"><History size={18} /></span></div>
      <div className="history-filter-tabs" role="tablist" aria-label="Filter history by type">{(['All', ...chatKinds] as const).map((kind) => <button role="tab" aria-selected={historyFilter === kind} key={kind} onClick={() => setHistoryFilter(kind)}>{kind === 'All' ? kind : kindLabel[kind]}<span>{kind === 'All' ? sessions.length : sessions.filter((session) => session.kind === kind).length}</span></button>)}</div>
      <div className="aichat-history-groups">{visibleKinds.map((kind) => {
        const items = sessions.filter((session) => session.kind === kind)
        const Icon = kindIcons[kind]
        return <section className="aichat-history-group" key={kind}>
          <h3><Icon size={14} /> {kindLabel[kind]} <small>{items.length}</small></h3>
          {items.length ? items.map((session) => <button className={`chat-history-item tint-${kindTint[kind]} ${activeId === session.id ? 'is-active' : ''}`} aria-current={activeId === session.id} key={session.id} onClick={() => { setActiveId(session.id); setMode(session.kind); setSubjectCode(session.subjectCode) }}>
            <span><b>{session.title}</b><small>{session.subjectCode} · {session.time}</small></span>
          </button>) : <p className="aichat-history-empty">No {kind.toLowerCase()} chats yet.</p>}
        </section>
      })}</div>
    </aside>
  </div>
}
