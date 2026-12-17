'use client'

import { useState } from 'react'
import { StudentTimedQuizPlayer, FacultySummaryDialog, SectionReader } from '@/components/ismart-coursework-flows'
import {
  Activity,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Brain,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  FileText,
  GraduationCap,
  Layers3,
  Lightbulb,
  MessageCircle,
  Plus,
  Play,
  PencilLine,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
} from 'lucide-react'
import { SubmissionWindow, formatWindowDate, getWindowStatus } from '@/components/submission-window'

export type StudentTask = { title: string; subject: string; due: string; state: string; opensAt?: string; closesAt?: string }

export const gradingPeriods = ['Prelim', 'Midterm', 'Semi-Final', 'Final'] as const
export type GradingPeriod = (typeof gradingPeriods)[number]
export type CourseItemKind = 'Material' | 'AI Learning Module' | 'Assignment' | 'AI Quiz' | 'Announcement'
export type CourseItemStatus = 'Published' | 'Draft'

export type AcademicSubject = {
  code: string
  name: string
  instructor: string
  section: string
  progress: number
  tint: 'sky' | 'mint' | 'sand' | 'lavender'
  description?: string
  academicPeriod?: string
  gradeYear?: string
  classSchedule?: { day: string; start: string; end: string }[]
}

export type QuizQuestion = {
  id: string
  prompt: string
  choices: string[]
  correctIndex: number
}

export type CourseItem = {
  id: string
  title: string
  kind: CourseItemKind
  subjectCode: string
  period: GradingPeriod
  status: CourseItemStatus
  description: string
  dueDate?: string
  opensAt?: string
  closesAt?: string
  fileName?: string
  questions?: QuizQuestion[]
  legacyTaskTitle?: string
  resourceUrl?: string
  resourceFormat?: string
  summarySections?: { title: string; content: string }[]
}

export type StudentSubmission = {
  id: string
  itemId: string
  title: string
  subjectCode: string
  period: GradingPeriod
  kind: 'Assignment' | 'AI Quiz'
  submittedAt: string
  score?: number
  status: 'Needs review' | 'Reviewed'
  response: string
  feedback?: string
}

export const ismartSubjects: AcademicSubject[] = [
  { code: 'CS302', name: 'Database Systems', instructor: 'Jamie Dela Cruz', section: 'BSIT · Section 2A', progress: 68, tint: 'sky' },
  { code: 'IT401', name: 'Systems Analysis & Design', instructor: 'Mika Santos', section: 'BSIT · Section 2A', progress: 74, tint: 'mint' },
  { code: 'SEC4A', name: 'Cybersecurity Fundamentals', instructor: 'R. Villanueva', section: 'BSIT · Section 2A', progress: 82, tint: 'sand' },
]

export const initialCourseItems: CourseItem[] = [
  {
    id: 'material-cs302-prelim', title: 'Relational Database Concepts', kind: 'Material', subjectCode: 'CS302', period: 'Prelim', status: 'Published',
    description: 'Lecture document · PDF · 24 pages · Updated Dec 10', fileName: 'relational-database-concepts.pdf',
  },
  {
    id: 'module-it401-midterm', title: 'Requirements Mapping Study Guide', kind: 'AI Learning Module', subjectCode: 'IT401', period: 'Midterm', status: 'Published',
    description: 'A structured guide to user stories, scope, and traceability.',
  },
  {
    id: 'assignment-cs302-prelim', title: 'Normalization worksheet', kind: 'Assignment', subjectCode: 'CS302', period: 'Prelim', status: 'Published',
    description: 'Model a small relational dataset and explain its normal forms.', dueDate: 'Dec 18 · 4:00 PM', opensAt: '2026-12-14T08:00', closesAt: '2026-12-18T16:00',
  },
  {
    id: 'quiz-sec4a-prelim', title: 'Threat modeling quick check', kind: 'AI Quiz', subjectCode: 'SEC4A', period: 'Prelim', status: 'Published',
    description: 'Five questions · Practice · Not graded until submitted', dueDate: 'Dec 19 · 5:00 PM', opensAt: '2026-12-13T08:00', closesAt: '2026-12-19T17:00',
    questions: [
      { id: 'q1', prompt: 'What is the first step in a basic threat model?', choices: ['Choose a mitigation', 'Identify the system and its assets', 'Write a test plan', 'Pick a reporting format'], correctIndex: 1 },
      { id: 'q2', prompt: 'Which question helps identify trust boundaries?', choices: ['Where does data move between components?', 'What color is the interface?', 'How many pages are in the report?', 'Who approved the project title?'], correctIndex: 0 },
      { id: 'q3', prompt: 'What should a risk statement describe?', choices: ['A threat, weakness, and likely impact', 'Only a product name', 'A developer preference', 'A meeting date without context'], correctIndex: 0 },
      { id: 'q4', prompt: 'Which control reduces the impact of stolen credentials?', choices: ['Multi-factor authentication', 'More screen brightness', 'A longer page title', 'A public password hint'], correctIndex: 0 },
      { id: 'q5', prompt: 'Why should a threat model be revisited?', choices: ['Systems and risks change over time', 'It replaces testing', 'It guarantees zero risk', 'Systems never change'], correctIndex: 0 },
    ],
  },
  {
    id: 'draft-cs302-final', title: 'Functional dependencies review', kind: 'AI Learning Module', subjectCode: 'CS302', period: 'Final', status: 'Draft',
    description: 'Faculty draft · Not visible to students yet.',
  },
]

const tintIcons = [BookOpen, Brain, ShieldCheck, GraduationCap]
const toolCards = [
  { title: 'Schedule', detail: 'Classes and study time', section: 'Schedule', tint: 'sky', icon: CalendarDays },
  { title: 'Grades', detail: 'Progress by grading period', section: 'Study Analytics', tint: 'mint', icon: Activity },
  { title: 'iSmart AI Chat', detail: 'Summaries, flashcards, quizzes', section: 'iSmart AI Chat', tint: 'lavender', icon: MessageCircle },
  { title: 'Assignments', detail: 'Work and submission windows', section: 'Assignments & Tasks', tint: 'sand', icon: ClipboardCheck },
]

function SubjectIcon({ index, size = 19 }: { index: number; size?: number }) {
  const Icon = tintIcons[index % tintIcons.length]
  return <Icon size={size} />
}

function ItemTypePill({ kind }: { kind: CourseItemKind }) {
  const className = kind === 'AI Quiz' ? 'type-pill type-pill-quiz' : kind === 'Assignment' ? 'type-pill type-pill-assignment' : kind === 'Material' || kind === 'Announcement' ? 'type-pill type-pill-material' : 'type-pill type-pill-module'
  return <span className={className}>{kind}</span>
}

function getYouTubeId(value?: string) {
  if (!value) return ''
  try {
    const url = new URL(value)
    if (url.hostname.endsWith('youtu.be')) return url.pathname.slice(1, 12)
    return url.searchParams.get('v') ?? url.pathname.split('/').filter(Boolean).pop() ?? ''
  } catch {
    return ''
  }
}

export function StudentDashboard({ joined, tasks, courseItems, onNavigate }: {
  joined: string[]
  tasks: StudentTask[]
  courseItems: CourseItem[]
  onNavigate: (section: string, subjectCode?: string, itemId?: string) => void
}) {
  const subjects = ismartSubjects.filter((subject) => joined.includes(subject.code))
  const upcomingWork = courseItems.filter((item) => item.status === 'Published' && ['Assignment', 'AI Quiz'].includes(item.kind)).slice(0, 3)
  const pendingCount = tasks.filter((task) => task.state !== 'Done').length + courseItems.filter((item) => item.status === 'Published' && ['Assignment', 'AI Quiz'].includes(item.kind)).length

  return <div className="ismart-student-home">
    <section className="welcome-hero-bento">
      <div className="welcome-hero-copy"><span className="eyebrow">YOUR CLASSES</span><h2>Welcome back, Alex.</h2><p>A little progress, one clear next step at a time.</p><button className="button button-primary" onClick={() => onNavigate('Subjects')}>Open my subjects <ArrowRight data-icon="inline-end" size={16} /></button></div>
      <div className="welcome-hero-chips"><span><BookOpen size={16} /> {subjects.length} subjects</span><span><ClipboardCheck size={16} /> {pendingCount} pending items</span><span><Target size={16} /> 86% average</span></div>
      <div className="welcome-hero-icon"><GraduationCap size={28} /></div>
    </section>

    <section className="ismart-bento-section">
      <div className="ismart-section-heading"><div><span className="eyebrow">YOUR CLASSES</span><h2>My subjects</h2></div><button className="subtle-button" onClick={() => onNavigate('Subjects')}>View all <ArrowRight size={15} /></button></div>
      <div className="ismart-subject-grid">{subjects.map((subject, index) => {
        const Icon = tintIcons[index % tintIcons.length]
        return <article className={`ismart-subject-card tint-${subject.tint}`} key={subject.code}>
          <div className="ismart-card-band"><span className="squircle-icon"><Icon size={19} /></span><span className="status-chip">{subject.code}</span><ArrowUpRight className="card-corner-arrow" size={17} /></div>
          <div className="ismart-card-body"><span className="mini-label">{subject.section}</span><h3>{subject.name}</h3><p>Prof. {subject.instructor}</p><div className="term-progress-copy"><span>Term progress</span><b>{subject.progress}%</b></div><div className="term-progress"><i style={{ width: `${subject.progress}%` }} /></div><button className="card-action" onClick={() => onNavigate('Subjects', subject.code)} aria-label={`Open material for ${subject.name}`}>Open material <ArrowRight size={15} /></button></div>
        </article>
      })}</div>
    </section>

    <section className="ismart-bento-section"><div className="ismart-section-heading"><div><span className="eyebrow">AT A GLANCE</span><h2>Quick study tools</h2></div></div><div className="ismart-tool-grid">{toolCards.map(({ title, detail, section, tint, icon: Icon }) => <button className={`ismart-tool-tile tint-${tint}`} key={title} onClick={() => onNavigate(section)}><span className="squircle-icon"><Icon size={19} /></span><span><b>{title}</b><small>{detail}</small></span><ArrowUpRight className="card-corner-arrow" size={17} /></button>)}</div></section>

    <div className="ismart-insight-grid"><section className="learning-insight-bento"><div className="ismart-section-heading"><div><span className="eyebrow">LEARNING INSIGHTS</span><h2>Steady progress adds up.</h2></div><span className="status-chip">This week</span></div><div className="insight-score-row"><div className="insight-score"><b>82%</b><span>Quiz average</span></div><div className="passing-mark"><span>Passing mark</span><b>75%</b></div><div className="passing-track"><i /></div></div><div className="weekly-activity" aria-label="Weekly activity"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>{[38, 66, 52, 82, 58, 28, 18].map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}</div></section>
      <section className="pending-preview-bento"><span className="squircle-icon"><Clock3 size={19} /></span><span className="eyebrow">UP NEXT</span><h2>Assignments &amp; quizzes</h2><p>{pendingCount} items are ready for your attention.</p><div className="pending-work-list">{upcomingWork.map((item) => <article className="pending-work-row" key={item.id}><div><b>{item.title}</b><small>{item.subjectCode} · {item.kind}</small><SubmissionWindow opensAt={item.opensAt} closesAt={item.closesAt} fallback={item.dueDate} compact /></div><button className="button button-outline button-sm" onClick={() => onNavigate('Assignments & Tasks', item.subjectCode, item.id)} aria-label={`Review work: ${item.title}`}>Review work <ArrowRight size={14} /></button></article>)}</div><button className="subtle-button" onClick={() => onNavigate('Assignments & Tasks')}>View all pending work <ArrowRight size={15} /></button></section>
    </div>
  </div>
}

export function StudentSubjectsView({ joined, availableSubjects, archivedCodes, subjectCode, setSubjectCode, onJoinSubject, activeSubjectCode, setActiveSubjectCode, period, setPeriod, courseItems, submissions, onOpenCoursework, focusOnly = false, onShowAllSubjects }: {
  focusOnly?: boolean
  onShowAllSubjects?: () => void
  joined: string[]
  availableSubjects: AcademicSubject[]
  archivedCodes: string[]
  subjectCode: string
  setSubjectCode: (code: string) => void
  onJoinSubject: () => void
  activeSubjectCode: string
  setActiveSubjectCode: (code: string) => void
  period: GradingPeriod
  setPeriod: (period: GradingPeriod) => void
  courseItems: CourseItem[]
  submissions: StudentSubmission[]
  onOpenCoursework: (itemId: string) => void
}) {
  const [openedMaterial, setOpenedMaterial] = useState<CourseItem | null>(null)
  const [readerSection, setReaderSection] = useState(0)
  const [readerHelp, setReaderHelp] = useState<string | null>(null)
  const enrolled = availableSubjects.filter((subject) => joined.includes(subject.code))
  const [showArchived, setShowArchived] = useState(false)
  const visibleSubjects = enrolled.filter((subject) => archivedCodes.includes(subject.code) === showArchived)
  const hasVisibleSubjects = visibleSubjects.length > 0
  const selected = visibleSubjects.find((subject) => subject.code === activeSubjectCode) ?? visibleSubjects[0] ?? ismartSubjects[0]
  const periodItems = courseItems.filter((item) => item.subjectCode === selected.code && item.period === period && item.status === 'Published')
  const modules = periodItems.filter((item) => item.kind === 'AI Learning Module')
  const materials = periodItems.filter((item) => ['Material', 'Announcement'].includes(item.kind))
  const assignments = periodItems.filter((item) => item.kind === 'Assignment')
  const quizzes = periodItems.filter((item) => item.kind === 'AI Quiz')

  return <div className="ismart-subject-workspace">
    <section className="join-subject panel-card" aria-labelledby="student-join-heading"><div><span className="eyebrow">YOUR CLASSES, ALL TOGETHER</span><h2 id="student-join-heading">Join a subject</h2><p>Enter an active class code shared by your faculty or administrator.</p></div><form onSubmit={(event) => { event.preventDefault(); onJoinSubject() }}><label className="sr-only" htmlFor="student-subject-code">Subject code</label><input id="student-subject-code" value={subjectCode} onChange={(event) => setSubjectCode(event.target.value.toUpperCase())} placeholder="e.g. CS302" aria-label="Subject code" autoComplete="off" autoCapitalize="characters" maxLength={12} minLength={3} pattern="[A-Za-z0-9-]{3,12}" title="Use 3–12 letters, numbers, or hyphens." required /><button className="button button-primary button-sm" type="submit"><Plus size={15} /> Join subject</button></form></section>
    <div className="subject-archive-toolbar student-subject-tabs" role="tablist" aria-label="Your subject status"><button role="tab" aria-selected={!showArchived} className={!showArchived ? 'active' : ''} onClick={() => setShowArchived(false)}>Active subjects <span>{enrolled.filter((subject) => !archivedCodes.includes(subject.code)).length}</span></button><button role="tab" aria-selected={showArchived} className={showArchived ? 'active' : ''} onClick={() => setShowArchived(true)}>Archived subjects <span>{enrolled.filter((subject) => archivedCodes.includes(subject.code)).length}</span></button></div>
    {!hasVisibleSubjects && <div className="academic-empty"><span className="squircle-icon"><Layers3 size={19} /></span><b>{showArchived ? 'No archived subjects yet' : 'No active subjects yet'}</b><p>{showArchived ? 'Archived classes from your faculty will appear here.' : 'Join a subject with the class code shared by your faculty.'}</p></div>}
    {focusOnly ? <div className="subject-focus-bar"><button className="back-link" onClick={onShowAllSubjects}>← All subjects</button><span className="status-chip">Viewing {selected.code} only</span></div> : <div className="ismart-subject-picker">{visibleSubjects.map((subject, index) => <button className={`ismart-subject-card tint-${subject.tint} ${selected.code === subject.code ? 'subject-card-selected' : ''}`} key={subject.code} onClick={() => setActiveSubjectCode(subject.code)}><div className="ismart-card-band"><span className="squircle-icon"><SubjectIcon index={index} /></span><span className="status-chip">{subject.code}</span><ArrowUpRight className="card-corner-arrow" size={17} /></div><div className="ismart-card-body"><h3>{subject.name}</h3><p>{subject.instructor} · {subject.section}</p></div></button>)}</div>}
    {hasVisibleSubjects && <section className="ismart-subject-detail panel-card"><div className="ismart-section-heading"><div><span className="eyebrow">{selected.code} · {selected.section}</span><h2>{selected.name}</h2><p>Prof. {selected.instructor}</p></div><span className="status-chip">{selected.progress}% term progress</span></div><div className="period-tabs" aria-label="Grading periods">{gradingPeriods.map((item) => <button key={item} className={period === item ? 'active' : ''} onClick={() => setPeriod(item)}>{item}</button>)}</div>
      <div className="student-period-bento-grid">
        {[{ title: 'Learning modules', items: modules, icon: BookOpen, action: 'Open lesson' }, { title: 'Course materials', items: materials, icon: FileText, action: 'Open material' }, { title: 'Assignments', items: assignments, icon: ClipboardCheck, action: 'Review work' }, { title: 'Quizzes & assessments', items: quizzes, icon: Brain, action: 'Take quiz' }].map(({ title, items, icon: Icon, action }) => <section className={`student-period-card tint-${selected.tint}`} key={title}><div className="ismart-section-heading"><div><span className="eyebrow">{period.toUpperCase()}</span><h3>{title}</h3><p>{items.length} {items.length === 1 ? 'item' : 'items'}</p></div><span className="squircle-icon"><Icon size={19} /></span></div>{items.length ? items.map((item) => <article className="student-period-item" key={item.id}><span className="book-pen-illustration" aria-hidden="true"><BookOpen size={16} /><PencilLine size={12} /></span><span className="mini-label">{item.subjectCode} · {item.kind}</span><h4>{item.title}</h4><p>{item.description}</p>{item.resourceUrl && <a className="student-resource-link" href={item.resourceUrl} target="_blank" rel="noreferrer">{item.resourceFormat === 'YouTube video' ? 'Watch video' : 'Open resource'} <ArrowRight size={14} /></a>}{item.kind === 'Assignment' || item.kind === 'AI Quiz' ? <SubmissionWindow opensAt={item.opensAt} closesAt={item.closesAt} fallback={item.dueDate} compact /> : null}<button className="card-action" onClick={() => ['Material', 'AI Learning Module', 'Announcement'].includes(item.kind) ? setOpenedMaterial(item) : onOpenCoursework(item.id)}>{action} <ArrowRight size={15} /></button></article>) : <EmptyCourseContent text={`Nothing posted for ${period} yet.`} />}</section>)}
      </div>
    </section>}
    {openedMaterial && <section className="lesson-reader panel-card"><aside className="lesson-reader-outline"><button className="back-link" onClick={() => setOpenedMaterial(null)}>← Back to learning modules</button><span className="eyebrow">CONTENTS</span><SectionReader sections={openedMaterial.summarySections} active={readerSection} onSelect={setReaderSection} /></aside><article className="lesson-reader-content" key={readerSection}><span className="eyebrow">{selected.code} · {openedMaterial.period}</span><h2>{openedMaterial.title}</h2><p className="lesson-section-count">Section {readerSection + 1} of 4</p><h3>{openedMaterial.summarySections?.[readerSection]?.title ?? ['Getting started', 'The main idea', 'A worked example', 'Quick recap'][readerSection]}</h3><p>{openedMaterial.summarySections?.[readerSection]?.content ?? openedMaterial.description}</p><div className="lesson-page-controls"><button className="button button-outline button-sm" disabled={readerSection === 0} onClick={() => setReaderSection((index) => Math.max(0, index - 1))}><ArrowLeft size={14} /> Previous</button><span>Page {readerSection + 1} of {openedMaterial.summarySections?.length ?? 4}</span><button className="button button-primary button-sm" disabled={readerSection >= (openedMaterial.summarySections?.length ?? 4) - 1} onClick={() => setReaderSection((index) => Math.min((openedMaterial.summarySections?.length ?? 4) - 1, index + 1))}>Next <ArrowRight size={14} /></button></div>{openedMaterial.fileName && <span className="status-chip"><FileText size={14} /> {openedMaterial.fileName}</span>}<div className="lesson-reader-help"><button onClick={() => setReaderHelp('Summaries will be available when iSmart AI is connected to this workspace.')}><Sparkles size={15} /> Summarize this lesson</button><button onClick={() => setReaderHelp('Lesson explanations will be available when iSmart AI is connected to this workspace.')}><Lightbulb size={15} /> Explain it further</button></div>{readerHelp && <p className="lesson-reader-status" role="status">{readerHelp}</p>}</article></section>}
  </div>
}

function EmptyCourseContent({ text }: { text: string }) {
  return <div className="academic-empty"><span className="squircle-icon"><Layers3 size={19} /></span><b>Nothing published yet</b><p>{text}</p></div>
}

export function AIChatHistory() {
  const [filter, setFilter] = useState('All')
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(null)
  const history = [
    { id: 'summary-normalization', kind: 'AI Summary', title: 'Normalization at a glance', time: 'Today · 9:20 AM', preview: 'A compact overview of first, second, and third normal forms.' },
    { id: 'flashcards-keys', kind: 'Flashcard', title: 'Candidate keys review', time: 'Yesterday · 4:10 PM', preview: '12 flashcards on primary keys and functional dependencies.' },
    { id: 'quiz-security', kind: 'Practice Quiz', title: 'Network security basics', time: 'Dec 11 · 1:35 PM', preview: 'A five-question review set for the next study session.' },
  ]
  const visibleHistory = history.filter((item) => filter === 'All' || item.kind === filter)
  const selectedHistory = history.find((item) => item.id === selectedHistoryId)

  return <section className="ai-chat-history panel-card"><div className="ismart-section-heading"><div><span className="eyebrow">YOUR AI CHAT HISTORY</span><h2>Pick up where you left off.</h2></div><span className="squircle-icon"><MessageCircle size={18} /></span></div><div className="history-filter-tabs" role="tablist" aria-label="Chat history type">{['All', 'AI Summary', 'Flashcard', 'Practice Quiz'].map((kind) => <button role="tab" aria-selected={filter === kind} className={filter === kind ? 'active' : ''} key={kind} onClick={() => setFilter(kind)}>{kind}</button>)}</div><div className="chat-history-list">{visibleHistory.map((item) => <button className="chat-history-item" key={item.id} onClick={() => setSelectedHistoryId(selectedHistoryId === item.id ? null : item.id)}><span className="squircle-icon"><Sparkles size={16} /></span><span><b>{item.title}</b><small>{item.kind} · {item.time}</small></span><ChevronRight size={16} /></button>)}</div>{selectedHistory && <div className="chat-history-preview"><span className="eyebrow">{selectedHistory.kind}</span><p>{selectedHistory.preview}</p></div>}</section>
}

export function StudentCourseworkView({ courseItems, tasks, submissions, initialItemId, onSubmit, onCloseItem }: {
  courseItems: CourseItem[]
  tasks: StudentTask[]
  submissions: StudentSubmission[]
  initialItemId?: string | null
  onSubmit: (item: CourseItem, score: number | undefined, response: string) => void
  onCloseItem: () => void
}) {
  const [filter, setFilter] = useState<'Pending' | 'Completed'>('Pending')
  const [selectedItemId, setSelectedItemId] = useState<string | null>(initialItemId ?? null)
  const [response, setResponse] = useState('')
  const published = courseItems.filter((item) => item.status === 'Published' && ['Assignment', 'AI Quiz'].includes(item.kind))
  const legacyAssignments: CourseItem[] = tasks.map((task, index) => ({
    id: `task-${index}-${task.title}`, title: task.title, kind: 'Assignment', subjectCode: task.subject.split(' · ')[0] ?? 'CS302', period: 'Midterm', status: 'Published', description: task.subject, dueDate: task.due, opensAt: task.opensAt, closesAt: task.closesAt, legacyTaskTitle: task.title,
  }))
  const items = [...published, ...legacyAssignments]
  const selectedItem = items.find((item) => item.id === selectedItemId) ?? null
  if (selectedItem?.kind === 'AI Quiz') return <StudentTimedQuizPlayer key={selectedItem.id} item={selectedItem} onSubmit={onSubmit} onBack={() => { setSelectedItemId(null); onCloseItem() }} />
  const isComplete = (item: CourseItem) => Boolean(submissions.some((submission) => submission.itemId === item.id) || (item.id.startsWith('task-') && tasks.some((task) => item.title === task.title && task.state === 'Done')))
  const visibleItems = items.filter((item) => filter === 'Completed' ? isComplete(item) : !isComplete(item))

  if (selectedItem) {
    const existingSubmission = submissions.find((submission) => submission.itemId === selectedItem.id)
    const windowStatus = getWindowStatus(selectedItem.opensAt, selectedItem.closesAt)
    const canSubmit = windowStatus === 'open' || windowStatus === 'unset'
    return <section className="coursework-detail panel-card"><button className="back-link" onClick={() => { setSelectedItemId(null); onCloseItem(); setResponse('') }}>← Back to assignments &amp; quizzes</button><div className="ismart-section-heading"><div><span className="eyebrow">{selectedItem.subjectCode} · {selectedItem.period}</span><h2>{selectedItem.title}</h2></div><ItemTypePill kind={selectedItem.kind} /></div><p>{selectedItem.description}</p><SubmissionWindow opensAt={selectedItem.opensAt} closesAt={selectedItem.closesAt} fallback={selectedItem.dueDate} />
      {existingSubmission ? <div className="coursework-submission-result"><span className="status-chip">{existingSubmission.status} · {existingSubmission.submittedAt}</span><h3>Your submitted response</h3><p>{existingSubmission.response || 'Quiz answers submitted.'}</p>{existingSubmission.score !== undefined && <strong>Score · {existingSubmission.score}%</strong>}{existingSubmission.feedback && <div className="faculty-feedback-note"><b>Instructor feedback</b><p>{existingSubmission.feedback}</p></div>}</div> : <>
        <label className="student-response-field">Your response<textarea value={response} onChange={(event) => setResponse(event.target.value)} placeholder="Write your answer for your instructor…" /></label>
        <button className="button button-primary" disabled={!canSubmit || !response.trim()} onClick={() => { onSubmit(selectedItem, undefined, response.trim()); setSelectedItemId(null); onCloseItem(); setResponse('') }}>Submit assignment <Send size={15} /></button>{!canSubmit && <p className="window-blocked-note">{windowStatus === 'upcoming' ? `Submissions open ${formatWindowDate(selectedItem.opensAt)}.` : 'The submission window set by your instructor has closed.'}</p>}
      </>}
    </section>
  }

  return <div className="coursework-page"><div className="coursework-filter-tabs" role="tablist" aria-label="Assignment status">{(['Pending', 'Completed'] as const).map((status) => <button role="tab" aria-selected={filter === status} className={filter === status ? 'active' : ''} key={status} onClick={() => setFilter(status)}>{status}<span>{items.filter((item) => status === 'Completed' ? isComplete(item) : !isComplete(item)).length}</span></button>)}</div><div className="coursework-card-grid">{visibleItems.map((item, index) => {
    const submission = submissions.find((entry) => entry.itemId === item.id)
    const subject = ismartSubjects.find((entry) => entry.code === item.subjectCode)
    const tint = subject?.tint ?? ['sky', 'mint', 'sand', 'lavender'][index % 4]
    return <article className={`coursework-bento tint-${tint}`} key={item.id}><div className="ismart-card-band"><span className="squircle-icon">{item.kind === 'AI Quiz' ? <Brain size={19} /> : <ClipboardCheck size={19} />}</span><ItemTypePill kind={item.kind} /><span className="period-chip">{item.period}</span></div><div className="ismart-card-body"><span className="subject-tag">{item.subjectCode} · {subject?.name ?? 'Coursework'}</span><h3>{item.title}</h3>{filter === 'Completed' ? <p>Submitted {submission?.submittedAt ?? 'today'}</p> : <SubmissionWindow opensAt={item.opensAt} closesAt={item.closesAt} fallback={item.dueDate ?? 'this week'} compact />}{filter === 'Completed' && (submission?.score !== undefined ? <span className="score-chip">Score · {submission.score}%</span> : <span className="status-chip">Submitted · awaiting review</span>)}<button className="card-action" onClick={() => setSelectedItemId(item.id)}>{item.kind === 'AI Quiz' ? filter === 'Completed' ? 'Review quiz' : 'Take quiz' : 'Review work'} <ArrowRight size={15} /></button></div></article>
  })}</div>{visibleItems.length === 0 && <EmptyCourseContent text={`Your ${filter.toLowerCase()} coursework will appear here.`} />}</div>
}

export function FacultySubjectsView({ courseItems, additionalSubjects = [], selectedSubjectCode, setSelectedSubjectCode, period, setPeriod, onCreate, onPublishItem, onPublish, onUpdate, onCourseGuide, archivedCodes, setArchivedCodes }: {
  courseItems: CourseItem[]
  additionalSubjects?: AcademicSubject[]
  archivedCodes: string[]
  setArchivedCodes: (update: string[] | ((current: string[]) => string[])) => void
  onUpdate: (itemId: string, updates: Partial<CourseItem>) => void
  onCourseGuide: () => void
  onPublish: (item: Omit<CourseItem, 'id' | 'status'>) => void
  selectedSubjectCode: string
  setSelectedSubjectCode: (code: string) => void
  period: GradingPeriod
  setPeriod: (period: GradingPeriod) => void
  onCreate: (subjectCode: string, period: GradingPeriod) => void
  onPublishItem: (itemId: string) => void
}) {
  const [previewItem, setPreviewItem] = useState<CourseItem | null>(null)
  const [category, setCategory] = useState('All coursework')
  const [summaryItem, setSummaryItem] = useState<CourseItem | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  const allSubjects = [...ismartSubjects, ...additionalSubjects]
  const displaySubjects = allSubjects.filter((subject) => archivedCodes.includes(subject.code) === showArchived)
  const selected = displaySubjects.find((subject) => subject.code === selectedSubjectCode) ?? displaySubjects[0] ?? allSubjects[0]
  const items = courseItems.filter((item) => item.subjectCode === selected.code && item.period === period)
  const categoryItems = category === 'All coursework' ? items : items.filter((item) => category === 'Learning guides' ? item.kind === 'AI Learning Module' : category === 'Course materials' ? ['Material', 'Announcement'].includes(item.kind) : category === 'Assignments' ? item.kind === 'Assignment' : category === 'Quizzes' ? item.kind === 'AI Quiz' : category === 'Assessments' ? ['Assignment', 'AI Quiz'].includes(item.kind) : false)
  return <div className="faculty-subject-workspace"><div className="subject-archive-toolbar" role="tablist" aria-label="Subject status"><button role="tab" aria-selected={!showArchived} className={!showArchived ? 'active' : ''} onClick={() => setShowArchived(false)}>Active subjects <span>{allSubjects.length - archivedCodes.length}</span></button><button role="tab" aria-selected={showArchived} className={showArchived ? 'active' : ''} onClick={() => setShowArchived(true)}>Archived subjects <span>{archivedCodes.length}</span></button></div><div className="ismart-subject-picker">{displaySubjects.map((subject, index) => <button className={`ismart-subject-card tint-${subject.tint} ${selected.code === subject.code ? 'subject-card-selected' : ''}`} key={subject.code} onClick={() => setSelectedSubjectCode(subject.code)}><div className="ismart-card-band"><span className="squircle-icon"><SubjectIcon index={index} /></span><span className="status-chip">{subject.code}</span><ArrowUpRight className="card-corner-arrow" size={17} /></div><div className="ismart-card-body"><h3>{subject.name}</h3><p>{subject.instructor} · {subject.section}</p></div></button>)}</div>
    <section className="panel-card faculty-subject-detail"><div className="ismart-section-heading"><div><span className="eyebrow">YOUR SUBJECT · {selected.code}</span><h2>{selected.name}</h2><p>{selected.section} · Prof. {selected.instructor} · {selected.code === 'CS302' ? 32 : selected.code === 'IT401' ? 28 : selected.code === 'SEC4A' ? 25 : 0} enrolled students</p><p>{selected.description || `Manage ${selected.name} materials, activities, and student learning for ${selected.section}.`}</p></div><div className="faculty-subject-header-actions"><button className="button button-outline button-sm" onClick={() => setArchivedCodes((current) => archivedCodes.includes(selected.code) ? current.filter((code) => code !== selected.code) : [...current, selected.code])}>{archivedCodes.includes(selected.code) ? 'Restore subject' : 'Archive subject'}</button><button className="button button-primary" onClick={() => onCreate(selected.code, period)}><Plus data-icon="inline-start" size={16} /> Create course item</button></div></div><div className="faculty-grading-period-grid" aria-label="Grading periods">{gradingPeriods.map((item, index) => { const count = courseItems.filter((courseItem) => courseItem.subjectCode === selected.code && courseItem.period === item).length; return <button className={`faculty-period-card tint-${['sky', 'mint', 'sand', 'lavender'][index]} ${period === item ? 'active' : ''}`} key={item} aria-pressed={period === item} onClick={() => setPeriod(item)}><span className="squircle-icon"><BookOpen size={18} /></span><span><b>{item}</b><small>{count} {count === 1 ? 'item' : 'items'}</small></span><ArrowUpRight className="card-corner-arrow" size={17} /></button> })}</div><div className="faculty-workspace-tabs">{['Prelim', 'Midterm', 'Semi-Final', 'Final', 'Course guide'].map((tab) => <button key={tab} className={period === tab ? 'active' : ''} onClick={() => { if (tab === 'Course guide') onCourseGuide(); else if (gradingPeriods.includes(tab as GradingPeriod)) setPeriod(tab as GradingPeriod); else setCategory('Course materials') }}>{tab}</button>)}</div><div className="faculty-category-layout"><aside className="faculty-category-sidebar" aria-label="Coursework categories">{['Course materials', 'Learning guides', 'Assignments', 'Quizzes', 'Assessments'].map((entry) => { const count = entry === 'Assessments' ? items.filter((item) => ['Assignment', 'AI Quiz'].includes(item.kind)).length : entry === 'Course materials' ? items.filter((item) => ['Material', 'Announcement'].includes(item.kind)).length : entry === 'Learning guides' ? items.filter((item) => item.kind === 'AI Learning Module').length : entry === 'Assignments' ? items.filter((item) => item.kind === 'Assignment').length : items.filter((item) => item.kind === 'AI Quiz').length; return <button key={entry} className={category === entry ? 'active' : ''} onClick={() => setCategory(entry)}>{entry}<span>{count}</span></button> })}<button className="browse-coursework-link" onClick={() => setCategory('All coursework')}>Browse all coursework →</button></aside><div className="faculty-category-content"><div className="faculty-period-heading"><div><span className="eyebrow">{period.toUpperCase()}</span><h3>Published &amp; draft work</h3></div><span className="status-chip">{items.filter((item) => item.status === 'Published').length} published · {items.filter((item) => item.status === 'Draft').length} drafts</span></div>
      {categoryItems.length ? categoryItems.map((item) => <article className="faculty-coursework-row" key={item.id}><span className="squircle-icon faculty-item-icon">{item.kind === 'AI Quiz' ? <Brain size={18} /> : item.kind === 'Assignment' ? <ClipboardCheck size={18} /> : <FileText size={18} />}<PencilLine className="item-pen" size={12} /></span><div><div className="faculty-row-pills"><ItemTypePill kind={item.kind} /><span className={item.status === 'Published' ? 'status-chip status-published' : 'status-chip status-draft'}>{item.status}</span><span className="period-chip">{item.period}</span></div><h4>{item.title}</h4><p>{item.description}</p><span className="period-chip">Filed under {item.period}</span>{item.resourceFormat === 'YouTube video' && getYouTubeId(item.resourceUrl) && <img className="faculty-video-thumbnail" src={`https://img.youtube.com/vi/${getYouTubeId(item.resourceUrl)}/hqdefault.jpg`} alt={`${item.title} video preview`} />}{item.resourceUrl && <a className="faculty-resource-link" href={item.resourceUrl} target="_blank" rel="noreferrer">{item.resourceFormat === 'YouTube video' ? <Play size={14} /> : <FileText size={14} />} {item.resourceUrl}</a>}{item.fileName && <span className="status-chip"><FileText size={14} /> {item.fileName}</span>}{(item.opensAt || item.closesAt) && <SubmissionWindow opensAt={item.opensAt} closesAt={item.closesAt} compact />}</div><div className="faculty-row-actions">{item.kind === 'AI Learning Module' && <div className="faculty-ai-actions"><button className="button button-outline button-sm" onClick={() => setSummaryItem(item)}><Sparkles size={14} /> Edit module</button></div>}{item.status === 'Published' ? <button className="button button-outline button-sm" onClick={() => setPreviewItem(item)}>Preview as Student</button> : <button className="button button-primary button-sm" onClick={() => onPublishItem(item.id)}>Publish draft</button>}</div></article>) : <EmptyCourseContent text={`Create a lesson, material, assignment, or quiz for ${period}.`} />}
      </div></div>
      {previewItem && <div className="student-preview-card faculty-student-preview"><div className="ismart-section-heading"><div><span className="eyebrow">PREVIEW AS STUDENT · {previewItem.subjectCode} · {previewItem.period}</span><h3>{previewItem.title}</h3></div><button className="button button-outline button-sm" onClick={() => setPreviewItem(null)}>Close preview</button></div><p>{previewItem.description}</p><ItemTypePill kind={previewItem.kind} /></div>}
    </section>
    {summaryItem && <FacultySummaryDialog item={summaryItem} onClose={() => setSummaryItem(null)} onPublish={onPublish} onUpdate={onUpdate} />}
  </div>
}

function CreateSubjectDialog({ onClose, onCreate, existingSubjects }: { onClose: () => void; onCreate: (subject: AcademicSubject) => void; existingSubjects: AcademicSubject[] }) {
  const [form, setForm] = useState({ title: '', description: '', code: '', section: '', academicPeriod: '2026–2027 · Semester 1', gradeYear: '' })
  const [days, setDays] = useState([{ day: 'Monday', start: '09:00', end: '10:00' }])
  const [error, setError] = useState('')
  const updateDay = (index: number, key: 'day' | 'start' | 'end', value: string) => setDays((current) => current.map((entry, entryIndex) => entryIndex === index ? { ...entry, [key]: value } : entry))
  const submit = (event: any) => {
    event.preventDefault()
    const code = (form.code.trim().toUpperCase() || `${form.title.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)}${Math.floor(100 + Math.random() * 900)}`).slice(0, 12)
    if (existingSubjects.some((subject) => subject.code === code)) { setError('That class code is already in use.'); return }
    onCreate({ code, name: form.title.trim(), instructor: 'Jamie Dela Cruz', section: form.section.trim(), progress: 0, tint: 'lavender', description: form.description.trim(), academicPeriod: form.academicPeriod, gradeYear: form.gradeYear.trim(), classSchedule: days })
  }
  return <div className="subject-dialog-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="subject-dialog" role="dialog" aria-modal="true" aria-labelledby="create-subject-title"><header className="subject-dialog-header"><span className="squircle-icon"><BookOpen size={20} /></span><div><span className="eyebrow">A NEW CLASS</span><h2 id="create-subject-title">Create subject</h2><p>Add class details and a weekly schedule.</p></div><button type="button" className="subject-dialog-close" onClick={onClose} aria-label="Close create subject"><X size={18} /></button></header><form onSubmit={submit} className="subject-dialog-form"><label>Subject title<input required value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="e.g. Introduction to Biology" /></label><label>Description <span>(optional)</span><textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="A short note about this class" /></label><div className="subject-dialog-fields"><label>Class code <span>(auto if left blank)</span><input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} placeholder="e.g. BIO101" maxLength={12} /></label><label>Section<input required value={form.section} onChange={(event) => setForm({ ...form, section: event.target.value })} placeholder="e.g. BSIT · Section 2A" /></label><label>Academic period<select value={form.academicPeriod} onChange={(event) => setForm({ ...form, academicPeriod: event.target.value })}><option>2026–2027 · Semester 1</option><option>2026–2027 · Semester 2</option><option>2026–2027 · Summer</option></select></label><label>Grade or year<input required value={form.gradeYear} onChange={(event) => setForm({ ...form, gradeYear: event.target.value })} placeholder="e.g. Year 2" /></label></div><fieldset className="subject-schedule-fields"><legend>Class schedule</legend>{days.map((entry, index) => <div className="subject-schedule-row" key={index}><label><span className={index > 0 ? 'sr-only' : ''}>Day</span><select aria-label={`Day for class meeting ${index + 1}`} value={entry.day} onChange={(event) => updateDay(index, 'day', event.target.value)}>{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((day) => <option key={day}>{day}</option>)}</select></label><label><span className={index > 0 ? 'sr-only' : ''}>Starts</span><input aria-label={`Start time for class meeting ${index + 1}`} type="time" value={entry.start} onChange={(event) => updateDay(index, 'start', event.target.value)} /></label><label><span className={index > 0 ? 'sr-only' : ''}>Ends</span><input aria-label={`End time for class meeting ${index + 1}`} type="time" value={entry.end} onChange={(event) => updateDay(index, 'end', event.target.value)} /></label><button type="button" className="subject-dialog-close" aria-label={`Remove ${entry.day}`} disabled={days.length === 1} onClick={() => setDays((current) => current.filter((_, dayIndex) => dayIndex !== index))}><X size={16} /></button></div>)}<button type="button" className="subtle-button" onClick={() => setDays((current) => [...current, { day: 'Tuesday', start: '09:00', end: '10:00' }])}><Plus size={15} /> Add day</button></fieldset>{error && <p role="alert" className="tt-error">{error}</p>}<button className="button button-primary subject-dialog-submit" type="submit">Create subject <ArrowRight size={15} /></button></form></section></div>
}

function QuestionDraftEditor({ question, index, onChange }: { question: QuizQuestion; index: number; onChange: (updated: QuizQuestion) => void }) {
  return <fieldset className="quiz-question-card"><legend>Question {index + 1}</legend><label>Prompt<input value={question.prompt} onChange={(event) => onChange({ ...question, prompt: event.target.value })} /></label><div className="quiz-draft-choices">{question.choices.map((choice, choiceIndex) => <label key={choiceIndex}>Option {String.fromCharCode(65 + choiceIndex)}<input value={choice} onChange={(event) => { const choices = [...question.choices]; choices[choiceIndex] = event.target.value; onChange({ ...question, choices }) }} /></label>)}</div><label>Answer key<select value={question.correctIndex} onChange={(event) => onChange({ ...question, correctIndex: Number(event.target.value) })}>{question.choices.map((_, choiceIndex) => <option key={choiceIndex} value={choiceIndex}>Option {String.fromCharCode(65 + choiceIndex)}</option>)}</select></label></fieldset>
}

export function FacultyStudioView({ initialSubjectCode, initialPeriod, courseItems, onSaveDraft, onPublish, onContinue }: {
  initialSubjectCode: string
  initialPeriod: GradingPeriod
  courseItems: CourseItem[]
  onSaveDraft: (item: Omit<CourseItem, 'id' | 'status'>) => void
  onPublish: (item: Omit<CourseItem, 'id' | 'status'>) => void
  onContinue: (item: Omit<CourseItem, 'id' | 'status'>) => void
}) {
  const [mode, setMode] = useState('Structured Lesson')
  const [kind, setKind] = useState<CourseItemKind>('AI Learning Module')
  const [subjectCode, setSubjectCode] = useState(initialSubjectCode)
  const [period, setPeriod] = useState<GradingPeriod>(initialPeriod)
  const [title, setTitle] = useState('')
  const [source, setSource] = useState('')
  const [sourceMaterialId, setSourceMaterialId] = useState('')
  const [assetName, setAssetName] = useState('')
  const [generated, setGenerated] = useState(false)
  const [previewAsStudent, setPreviewAsStudent] = useState(false)
  const [questionCount, setQuestionCount] = useState(5)
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [moduleOutline, setModuleOutline] = useState('Learning goals\nKey concepts\nGuided practice\nReflection prompt')
  const selectedSubject = ismartSubjects.find((subject) => subject.code === subjectCode) ?? ismartSubjects[0]
  const sourceMaterials = courseItems.filter((item) => item.status === 'Published' && item.subjectCode === subjectCode && ['Material', 'AI Learning Module'].includes(item.kind))
  const selectedSourceMaterial = courseItems.find((item) => item.id === sourceMaterialId)
  const quizMode = kind === 'AI Quiz'
  const [opensAt, setOpensAt] = useState('2026-12-14T08:00')
  const [closesAt, setClosesAt] = useState('2026-12-19T17:00')
  const isCoursework = kind === 'Assignment' || kind === 'AI Quiz'
  const windowInvalid = isCoursework && (!opensAt || !closesAt || closesAt <= opensAt)
  const hasSource = Boolean(source.trim() || assetName || selectedSourceMaterial)

  const generateDraft = () => {
    if (!title.trim() || !subjectCode || !period || !hasSource) return
    const generatedQuestions = quizMode
      ? Array.from({ length: questionCount }, (_, index) => ({
          id: `draft-q-${index + 1}`,
          prompt: `Question ${index + 1}: Which idea best explains ${source.trim() ? 'the key concept in your source' : 'the course topic'}?`,
          choices: ['A related concept', 'A common misconception', 'The best-supported answer'],
          correctIndex: 2,
        }))
      : undefined
    if (generatedQuestions) setQuestions(generatedQuestions)
    setGenerated(true)
    onContinue({ ...buildItem(), questions: generatedQuestions })
  }

  const buildItem = (): Omit<CourseItem, 'id' | 'status'> => ({
    title: title.trim(), kind, subjectCode, period,
    description: source.trim() || selectedSourceMaterial?.title || assetName || `${mode} draft for ${selectedSubject.name}.`,
    dueDate: isCoursework ? formatWindowDate(closesAt) : undefined,
    opensAt: isCoursework ? opensAt : undefined,
    closesAt: isCoursework ? closesAt : undefined,
    fileName: assetName || undefined,
    questions: quizMode ? questions : undefined,
  })

  return <div className="faculty-studio-page"><section className="panel-card faculty-studio-workspace"><div className="ismart-section-heading"><div><span className="eyebrow">FACULTY AUTHORING</span><h2>Build a course resource</h2><p>Choose a subject and grading period, prepare a draft, then review before publishing.</p></div><span className="squircle-icon"><Sparkles size={20} /></span></div>
    <div className="faculty-studio-tabs" role="tablist" aria-label="What would you like to make?">{['Material', 'Learning module', 'Assignment', 'Quiz / assessment'].map((label) => <button role="tab" aria-selected={mode === label} className={mode === label ? 'active' : ''} key={label} onClick={() => { setMode(label); setGenerated(false); setKind(label === 'Material' ? 'Material' : label === 'Assignment' ? 'Assignment' : label === 'Quiz / assessment' ? 'AI Quiz' : 'AI Learning Module') }}>{label}</button>)}</div>
    <div className="faculty-studio-form-grid"><label>Subject<select required value={subjectCode} onChange={(event) => { setSubjectCode(event.target.value); setSourceMaterialId(''); setAssetName(''); setGenerated(false) }}>{ismartSubjects.map((subject) => <option value={subject.code} key={subject.code}>{subject.code} · {subject.name}</option>)}</select></label><label>Grading period<select required value={period} onChange={(event) => { setPeriod(event.target.value as GradingPeriod); setGenerated(false) }}>{gradingPeriods.map((item) => <option key={item}>{item}</option>)}</select></label><label>Content type<select value={kind} onChange={(event) => { setKind(event.target.value as CourseItemKind); setGenerated(false) }}><option>Material</option><option>AI Learning Module</option><option>Assignment</option><option>AI Quiz</option></select></label><label>Reference material<select value={sourceMaterialId} onChange={(event) => setSourceMaterialId(event.target.value)}><option value="">Use pasted or uploaded source</option>{sourceMaterials.map((item) => <option value={item.id} key={item.id}>{item.title} · {item.period}</option>)}</select></label><label>Title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Normalization practice" /></label></div>
    <label className="faculty-source-field">Source material or instructions<textarea value={source} onChange={(event) => setSource(event.target.value)} placeholder="Paste reading notes, lesson objectives, or assignment instructions…" /></label>
    <div className="faculty-asset-picker"><label className="faculty-file-button"><input type="file" accept="application/pdf,video/*,.pdf" onChange={(event) => { const fileName = event.currentTarget.files?.[0]?.name ?? ''; if (!fileName) return; setAssetName(fileName); const fileTitle = fileName.replace(/\.[^.]+$/, ''); setTitle((current) => current.trim() || fileTitle); onContinue({ ...buildItem(), title: title.trim() || fileTitle, fileName }) }} aria-label="Upload a PDF or video material" /><span><Plus size={15} /> Upload PDF or video</span></label><span>{assetName || 'PDF, reading, video, or link may be attached in this preview.'}</span></div>
    {quizMode && <div className="question-count-row"><label>Question count<select value={questionCount} onChange={(event) => setQuestionCount(Number(event.target.value))}><option value={3}>3 questions</option><option value={5}>5 questions</option><option value={8}>8 questions</option></select></label><span>Multiple choice · answer keys editable</span></div>}
    {isCoursework && <fieldset className="submission-window-fields"><legend><span className="eyebrow">SUBMISSION WINDOW</span><small>Students can submit only between these times.</small></legend><label>Opens<input type="datetime-local" value={opensAt} onChange={(event) => setOpensAt(event.target.value)} /></label><label>Closes<input type="datetime-local" value={closesAt} min={opensAt} onChange={(event) => setClosesAt(event.target.value)} /></label>{windowInvalid && <p className="tt-error" role="alert">The window must close after it opens.</p>}</fieldset>}
    <div className="faculty-generate-row"><p><ShieldCheck size={15} /> Drafts remain private until you publish them.</p><button className="button button-primary" disabled={!title.trim() || !hasSource || windowInvalid} onClick={generateDraft}><Sparkles size={16} /> Prepare draft</button></div>
  </section>
  {generated && <section className="panel-card review-edit-workspace"><div className="ismart-section-heading"><div><span className="eyebrow">REVIEW &amp; EDIT</span><h2>{quizMode ? 'Review quiz questions' : 'Review your course draft'}</h2><p>{selectedSubject.code} · {period} · Draft preview</p></div><label className="preview-student-toggle"><input type="checkbox" checked={previewAsStudent} onChange={(event) => setPreviewAsStudent(event.target.checked)} /> Preview as Student</label></div>
    {quizMode ? <div className="generated-question-list">{questions.map((question, index) => <QuestionDraftEditor key={question.id} question={question} index={index} onChange={(updated) => setQuestions((current) => current.map((entry) => entry.id === updated.id ? updated : entry))} />)}</div> : <><label className="review-title-field">Editable title<input value={title} onChange={(event) => setTitle(event.target.value)} /></label><label className="review-outline-field">Lesson sections<textarea value={moduleOutline} onChange={(event) => setModuleOutline(event.target.value)} /><small>One section per line · click in the outline to edit</small></label>{previewAsStudent && <div className="student-preview-card"><span className="eyebrow">STUDENT PREVIEW · {selectedSubject.code} · {period}</span><h3>{title}</h3><p>{moduleOutline.split('\n').filter(Boolean).join(' · ')}</p></div>}</>}
    {quizMode && previewAsStudent && <div className="student-preview-card"><span className="eyebrow">STUDENT PREVIEW · {selectedSubject.code} · {period}</span><h3>{title}</h3><p>{questions.length} multiple-choice questions · answer key hidden from students.</p></div>}
    <div className="review-action-row"><button className="button button-outline" onClick={() => onSaveDraft(buildItem())}>Save Draft</button><button className="button button-primary" onClick={() => { onPublish(buildItem()); setGenerated(false) }}>Publish <ArrowRight size={15} /></button></div>
  </section>}
  </div>
}

export function FacultySendToSubjectView({ draft, onBack, onSaveDraft, onPublish }: {
  draft: Omit<CourseItem, 'id' | 'status'>
  onBack: () => void
  onSaveDraft: (item: Omit<CourseItem, 'id' | 'status'>) => void
  onPublish: (item: Omit<CourseItem, 'id' | 'status'>) => void
}) {
  const [title, setTitle] = useState(draft.title)
  const [subjectCode, setSubjectCode] = useState(draft.subjectCode)
  const [period, setPeriod] = useState<GradingPeriod>(draft.period)
  const [description, setDescription] = useState(draft.description)
  const [questions, setQuestions] = useState<QuizQuestion[]>(draft.questions ?? [])
  const [opensAt, setOpensAt] = useState(draft.opensAt ?? '')
  const [closesAt, setClosesAt] = useState(draft.closesAt ?? '')
  const subject = ismartSubjects.find((item) => item.code === subjectCode) ?? ismartSubjects[0]
  const item = { ...draft, title: title.trim(), subjectCode, period, description, questions: draft.kind === 'AI Quiz' ? questions : undefined, opensAt: draft.kind === 'Assignment' || draft.kind === 'AI Quiz' ? opensAt : undefined, closesAt: draft.kind === 'Assignment' || draft.kind === 'AI Quiz' ? closesAt : undefined }
  return <div className="faculty-studio-page"><section className="panel-card faculty-studio-workspace"><button className="subtle-button" onClick={onBack}><ArrowLeft size={15} /> Back to studio</button><div className="ismart-section-heading"><div><span className="eyebrow">SEND TO SUBJECT</span><h2>Review before students see it</h2><p>Choose where this material belongs and confirm its details before publishing.</p></div><span className="squircle-icon"><Send size={19} /></span></div><div className="faculty-studio-form-grid"><label>Subject<select value={subjectCode} onChange={(event) => setSubjectCode(event.target.value)}>{ismartSubjects.map((item) => <option value={item.code} key={item.code}>{item.code} · {item.name}</option>)}</select></label><label>Grading period<select value={period} onChange={(event) => setPeriod(event.target.value as GradingPeriod)}>{gradingPeriods.map((item) => <option key={item}>{item}</option>)}</select></label><label>Material type<input value={draft.kind} readOnly /></label><label>Title<input value={title} onChange={(event) => setTitle(event.target.value)} /></label></div><label className="faculty-source-field">Student-facing instructions<textarea value={description} onChange={(event) => setDescription(event.target.value)} /></label>{draft.fileName && <div className="faculty-asset-picker"><span><FileText size={16} /> Attached file</span><strong>{draft.fileName}</strong></div>}{draft.resourceUrl && <a className="faculty-resource-link" href={draft.resourceUrl} target="_blank" rel="noreferrer">{draft.resourceFormat === 'YouTube video' ? <Play size={15} /> : <FileText size={15} />} Preview attached {draft.resourceFormat === 'YouTube video' ? 'video' : 'resource'} <ArrowRight size={14} /></a>}{(draft.kind === 'Assignment' || draft.kind === 'AI Quiz') && <fieldset className="submission-window-fields"><legend><span className="eyebrow">SUBMISSION WINDOW</span></legend><label>Opens<input type="datetime-local" value={opensAt} onChange={(event) => setOpensAt(event.target.value)} /></label><label>Closes<input type="datetime-local" value={closesAt} min={opensAt} onChange={(event) => setClosesAt(event.target.value)} /></label></fieldset>}{draft.kind === 'AI Quiz' && <div className="generated-question-list">{questions.map((question, index) => <QuestionDraftEditor key={question.id} question={question} index={index} onChange={(updated) => setQuestions((current) => current.map((entry) => entry.id === updated.id ? updated : entry))} />)}</div>}<div className="student-preview-card"><span className="eyebrow">STUDENT DESTINATION · {subject.code} · {period}</span><h3>{title || 'Untitled material'}</h3><p>{description || 'No student instructions added.'}</p>{draft.kind === 'AI Quiz' && <small>{questions.length} questions · answer key editable before publishing</small>}</div><div className="review-action-row"><button className="button button-outline" onClick={() => onSaveDraft(item)}>Save as draft</button><button className="button button-primary" disabled={!item.title} onClick={() => onPublish(item)}>Send to students <Send size={15} /></button></div></section></div>
}

export function FacultySubmissionView({ submissions, courseItems, onReview }: { submissions: StudentSubmission[]; courseItems: CourseItem[]; onReview: (id: string, score: number, feedback: string) => void }) {
  const [reviewId, setReviewId] = useState<string | null>(null)
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [score, setScore] = useState('85')
  const [feedback, setFeedback] = useState('')
  const publishedItems = courseItems.filter((item) => item.status === 'Published' && ['AI Learning Module', 'Assignment', 'AI Quiz'].includes(item.kind))
  const selectedTask = publishedItems.find((item) => item.id === selectedTaskId)
  const activeSubmissions = selectedTaskId ? submissions.filter((submission) => submission.itemId === selectedTaskId) : submissions
  return <div className="faculty-submissions-page"><section className="grading-summary panel-card"><div><span className="eyebrow">SUBMISSIONS &amp; GRADING</span><h2>Student work, in one review queue.</h2><p>Select an activity, quiz, or assignment to inspect completion and grade student work.</p></div><div className="grading-count"><b>{submissions.filter((item) => item.status === 'Needs review').length}</b><span>awaiting review</span></div></section>
    {publishedItems.length > 0 && <section className="panel-card grading-tasks-panel"><div className="ismart-section-heading"><div><span className="eyebrow">PUBLISHED CLASSWORK</span><h3>Activities &amp; assignments</h3></div></div><div className="grading-task-list">{publishedItems.map((task) => { const taskSubmissions = submissions.filter((submission) => submission.itemId === task.id); const awaiting = taskSubmissions.filter((submission) => submission.status === 'Needs review').length; const graded = taskSubmissions.filter((submission) => submission.score !== undefined); const average = graded.length ? Math.round(graded.reduce((total, submission) => total + (submission.score ?? 0), 0) / graded.length) : null; const isActive = selectedTaskId === task.id; return <button type="button" className={`grading-task-button${isActive ? ' is-active' : ''}`} aria-pressed={isActive} key={task.id} onClick={() => setSelectedTaskId(isActive ? null : task.id)}><span className="grading-task-copy"><b>{task.title}</b><small>{task.subjectCode} · {task.period} · {task.kind}</small></span><span className="grading-task-progress"><b>{taskSubmissions.length} submitted</b><small>{awaiting} to grade{average !== null ? ` · ${average}% average` : ''}</small></span><ArrowRight size={16} /></button> })}</div></section>}
    {activeSubmissions.length ? <section className="panel-card submissions-panel">{activeSubmissions.map((item) => <article className="submission-row" key={item.id}><span className="squircle-icon"><ClipboardCheck size={17} /></span><span className="submission-student"><b>Alex Morgan</b><small>{item.subjectCode} · {item.title} · {item.period}</small></span><span className="submission-date">{item.submittedAt}</span><span className={item.status === 'Reviewed' ? 'status-chip status-published' : 'status-chip status-draft'}>{item.status}{item.score !== undefined ? ` · ${item.score}%` : ''}</span><button className="button button-outline button-sm" onClick={() => { setReviewId(reviewId === item.id ? null : item.id); setScore(String(item.score ?? 85)); setFeedback(item.feedback ?? '') }}>{reviewId === item.id ? 'Close review' : 'Review work'} <ArrowRight size={14} /></button>{reviewId === item.id && <div className="faculty-review-form"><div className="faculty-submission-response"><b>Student response</b><p>{item.response || 'No written response supplied.'}</p></div><label>Score (%)<input type="number" min={0} max={100} value={score} onChange={(event) => setScore(event.target.value)} /></label><label>Feedback<textarea value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="Add a note for the student…" /></label><button className="button button-primary button-sm" onClick={() => { onReview(item.id, Number(score), feedback); setReviewId(null) }}>Save review <Check size={14} /></button></div>}</article>)}</section> : <div className="academic-empty"><span className="squircle-icon"><ClipboardCheck size={17} /></span><b>{selectedTask ? 'No submissions yet' : 'Select a classwork item'}</b><p>{selectedTask ? `${selectedTask.title} has no student submissions yet. Once work is submitted, completion and grading details will appear here.` : 'Choose a published activity, quiz, or assignment above to inspect its submissions and grades.'}</p></div>}
  </div>
}
