'use client'

import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, FileText, Link2, Play, Plus, Send, ShieldCheck, Sparkles, Timer, Upload } from 'lucide-react'
import { gradingPeriods, ismartSubjects, type CourseItem, type GradingPeriod, type QuizQuestion } from '@/components/ismart-academic-workspaces'

const answerLetter = (index: number) => String.fromCharCode(65 + index)

export function StudentTimedQuizPlayer({ item, onSubmit, onBack }: { item: CourseItem; onSubmit: (item: CourseItem, score: number | undefined, response: string) => void; onBack: () => void }) {
  const questions = item.questions?.length ? item.questions : [{ id: 'sample-1', prompt: 'Which choice best describes the main idea in this activity?', choices: ['A supporting detail', 'The central idea supported by evidence', 'An unrelated example', 'A personal preference'], correctIndex: 1 }]
  const [started, setStarted] = useState(false)
  const [index, setIndex] = useState(0)
  const [seconds, setSeconds] = useState(30)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [complete, setComplete] = useState(false)
  const [showInsights, setShowInsights] = useState(false)
  const [showReview, setShowReview] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [focusWarnings, setFocusWarnings] = useState(0)
  const current = questions[index]
  const correct = questions.filter((question) => answers[question.id] === question.correctIndex).length
  const score = Math.round((correct / questions.length) * 100)
  const response = `${questions.map((question) => `${question.prompt}\nYour answer: ${question.choices[answers[question.id]] ?? 'No answer selected'}\nCorrect answer: ${question.choices[question.correctIndex]}`).join('\n\n')}\n\nFocus-change flags: ${focusWarnings}`
  const finish = () => {
    setComplete(true)
    if (!submitted) {
      onSubmit(item, score, response)
      setSubmitted(true)
    }
  }
  const advance = () => {
    if (index < questions.length - 1) {
      setIndex((value) => value + 1)
      setSeconds(30)
    } else finish()
  }

  useEffect(() => {
    if (!started || complete) return
    const flagFocusChange = () => setFocusWarnings((count) => count + 1)
    const handleVisibilityChange = () => { if (document.visibilityState === 'hidden') flagFocusChange() }
    window.addEventListener('blur', flagFocusChange)
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      window.removeEventListener('blur', flagFocusChange)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [started, complete])

  useEffect(() => {
    if (!started || complete) return
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) {
        window.clearInterval(timer)
        window.setTimeout(() => {
          if (index < questions.length - 1) {
            setIndex((currentIndex) => currentIndex + 1)
            setSeconds(30)
          } else setComplete(true)
        }, 0)
        return 0
      }
      return value - 1
    }), 1000)
    return () => window.clearInterval(timer)
  }, [started, complete, index, questions.length])

  useEffect(() => {
    if (complete && !submitted) {
      onSubmit(item, score, response)
      setSubmitted(true)
    }
  }, [complete, submitted, onSubmit, item, score, response])

  if (!started) return <section className="timed-quiz-shell panel-card"><button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back to assignments</button><div className="quiz-start-card"><span className="eyebrow">{item.subjectCode} · {item.period}</span><h2>{item.title}</h2><p>{questions.length} questions · 30 seconds per question</p><div className="quiz-instruction"><BookOpen size={17} /> Choose the best answer for each question. Your answers are reviewed when you finish.</div><p className="focus-monitor-note"><ShieldCheck size={15} /> Focus changes are recorded as review flags, not treated as proof of misconduct.</p><button className="button button-primary" onClick={() => setStarted(true)}>Start {item.kind === 'AI Quiz' ? 'quiz' : 'practice'} <ArrowRight size={16} /></button></div></section>

  if (complete) return <section className="timed-quiz-shell panel-card"><div className="quiz-completion-card"><span className="eyebrow">{item.subjectCode} · {item.period}</span><h2>Nice work. You finished.</h2><div className="quiz-result-ring" style={{ '--score': `${score}%` } as CSSProperties}><span><b>{score}%</b><small>score</small></span></div><p className="quiz-result-points">{correct} of {questions.length} correct</p><button className="button button-primary" onClick={() => setShowInsights((value) => !value)}><Sparkles size={16} /> {showInsights ? 'Hide AI insights' : 'View AI insights'}</button>{showInsights && <div className="quiz-insights" role="status"><small>Preview guidance · AI is not connected</small><b>What you know</b><p>{correct ? `You got ${correct} ${correct === 1 ? 'answer' : 'answers'} right. Keep using evidence to choose the strongest response.` : 'You stayed with the questions. A quick review of the key ideas will help you build confidence.'}</p><b>What to review next</b><p>Revisit the questions you missed and compare your choice with the explanation in the answer review.</p></div>}<details className="quiz-answer-review" open={showReview} onToggle={(event) => setShowReview((event.currentTarget as HTMLDetailsElement).open)}><summary>Answer review <span>{questions.length} questions</span></summary><div className="quiz-answer-list">{questions.map((question, questionIndex) => <article key={question.id}><span className="eyebrow">QUESTION {questionIndex + 1}</span><b>{question.prompt}</b><p>Your answer: {question.choices[answers[question.id]] ?? 'No answer selected'}</p><p className="correct-answer"><Check size={14} /> Correct answer: {question.choices[question.correctIndex]}</p></article>)}</div></details><div className="quiz-result-actions"><button className="button button-outline" onClick={onBack}>Back to assignments</button><button className="button button-outline" onClick={() => { setStarted(false); setComplete(false); setSubmitted(false); setIndex(0); setSeconds(30); setAnswers({}); setShowInsights(false) }}>Try again</button></div></div></section>

  return <section className="timed-quiz-shell panel-card"><button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back to assignments</button><div className="quiz-player-header"><div><span className="eyebrow">{item.subjectCode} · {item.period}</span><h2>{item.title}</h2><span className="focus-flag-indicator" role="status"><ShieldCheck size={14} /> Focus flags: {focusWarnings}</span></div><span className="quiz-timer" aria-live="polite"><Timer size={16} /> 0:{String(seconds).padStart(2, '0')}</span></div><div className="quiz-progress-copy"><span>Question {index + 1} of {questions.length}</span><span>{Math.round(((index + 1) / questions.length) * 100)}% complete</span></div><div className="quiz-progress-track"><i style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div><fieldset className="quiz-player-question"><legend>{current.prompt}</legend><div className="quiz-player-options">{current.choices.map((choice, choiceIndex) => <label className={answers[current.id] === choiceIndex ? 'is-selected' : ''} key={`${current.id}-${choiceIndex}`}><input type="radio" name={current.id} checked={answers[current.id] === choiceIndex} onChange={() => setAnswers((value) => ({ ...value, [current.id]: choiceIndex }))} /><span className="quiz-option-letter">{answerLetter(choiceIndex)}</span><span>{choice}</span></label>)}</div></fieldset><div className="quiz-player-footer"><span>{Object.keys(answers).length} answer{Object.keys(answers).length === 1 ? '' : 's'} selected</span><button className="button button-primary" onClick={advance}>{index === questions.length - 1 ? 'Submit' : 'Next question'} <ArrowRight size={15} /></button></div></section>
}

export function FacultyMaterialStudio({ initialSubjectCode, initialPeriod, onContinue, onBack }: { initialSubjectCode: string; initialPeriod: GradingPeriod; onContinue: (draft: Omit<CourseItem, 'id' | 'status'>) => void; onBack?: () => void }) {
  const [type, setType] = useState('Material')
  const [format, setFormat] = useState<'Upload material' | 'YouTube video' | 'Add link'>('Upload material')
  const [title, setTitle] = useState('')
  const [subjectCode, setSubjectCode] = useState(initialSubjectCode)
  const [period, setPeriod] = useState<GradingPeriod>(initialPeriod)
  const [notes, setNotes] = useState('')
  const [fileName, setFileName] = useState('')
  const [url, setUrl] = useState('')
  const materialTypes = ['Material', 'Announcement', 'Assignment', 'Quiz']
  const validUrl = !url || /^https?:\/\//i.test(url)
  const kind: CourseItem['kind'] = type === 'Assignment' ? 'Assignment' : type === 'Quiz' ? 'AI Quiz' : type === 'Announcement' ? 'Announcement' : 'Material'
  const canContinue = title.trim() && (format === 'Upload material' ? Boolean(fileName) : validUrl && Boolean(url))
  const youtubeId = useMemo(() => url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)?.[1], [url])
  const submit = () => onContinue({ title: title.trim(), kind, subjectCode, period, description: notes.trim() || `${format} for ${title.trim()}.`, fileName: format === 'Upload material' ? fileName : undefined, resourceUrl: url ? format === 'Upload material' ? url : url.trim() : undefined, resourceFormat: format, dueDate: undefined })
  return <div className="faculty-studio-page"><section className="panel-card material-composer"><button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back to subjects</button><div className="ismart-section-heading"><div><span className="eyebrow">CREATE COURSEWORK</span><h2>Share something useful.</h2><p>Add a resource, then choose where students should find it.</p></div><span className="squircle-icon"><Upload size={19} /></span></div><div className="faculty-studio-tabs material-type-tabs" role="tablist" aria-label="Coursework type">{materialTypes.map((entry) => <button role="tab" aria-selected={type === entry} className={type === entry ? 'active' : ''} key={entry} onClick={() => setType(entry)}>{entry}</button>)}</div><div className="faculty-studio-form-grid"><label>Title<input required value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Week 3 reading on research ethics" /></label><label>Subject<select value={subjectCode} onChange={(event) => setSubjectCode(event.target.value)}>{ismartSubjects.map((subject) => <option key={subject.code} value={subject.code}>{subject.code} · {subject.name}</option>)}</select></label></div><fieldset className="material-format-picker"><legend>Material format</legend><div>{(['Upload material', 'YouTube video', 'Add link'] as const).map((entry) => <button type="button" className={format === entry ? 'active' : ''} key={entry} onClick={() => { setFormat(entry); setUrl(''); setFileName('') }}>{entry === 'Upload material' ? <Upload size={17} /> : entry === 'YouTube video' ? <Play size={17} /> : <Link2 size={17} />}{entry}</button>)}</div></fieldset>{format === 'Upload material' ? <label className="material-upload-zone"><input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={(event) => { const file = event.currentTarget.files?.[0]; if (!file) return; setFileName(file.name); setUrl(URL.createObjectURL(file)) }} /><span className="squircle-icon"><FileText size={20} /></span><b>{fileName || 'Choose a file to upload'}</b><small>PDF, DOCX, or PPTX</small></label> : <label className="material-url-field">{format === 'YouTube video' ? 'YouTube URL' : 'Reference URL'}<input type="url" value={url} onChange={(event) => setUrl(event.target.value)} placeholder={format === 'YouTube video' ? 'https://www.youtube.com/watch?v=…' : 'https://…'} aria-invalid={!validUrl} />{format === 'YouTube video' && youtubeId && <span className="youtube-preview"><img src={`https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`} alt="YouTube video thumbnail preview" /><span><Play size={16} /> Video preview</span></span>}{!validUrl && <small role="alert">Enter a full URL starting with http:// or https://.</small>}</label>}<label className="faculty-source-field">Notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Add teaching notes for this material" /></label><fieldset className="grading-period-selector"><legend>Grading period <span>Required</span></legend><div>{gradingPeriods.map((entry) => <button type="button" key={entry} className={period === entry ? 'active' : ''} aria-pressed={period === entry} onClick={() => setPeriod(entry)}>{entry}</button>)}</div><small>Students will find this under Course Materials in the selected period.</small></fieldset><label className="optional-attachment">Optional attachments<input type="file" multiple onChange={(event) => { const names = Array.from(event.currentTarget.files ?? []).map((file) => file.name); if (names.length) setFileName((current) => current || names[0]) }} /></label><div className="material-composer-actions"><button className="button button-outline" onClick={onBack}>Cancel</button><button className="button button-primary" disabled={!canContinue} onClick={submit}>Review and send <Send size={15} /></button></div></section></div>
}

const defaultSummarySections = (name: string) => [
  { title: 'Start with the key idea', content: `Identify the main purpose of ${name} and the concepts that support it.` },
  { title: 'Notice the important details', content: 'Look for definitions, examples, and evidence that connect to the central idea.' },
  { title: 'Put it into practice', content: 'Use the ideas in a short example, then explain why your approach makes sense.' },
  { title: 'Check your understanding', content: 'Summarize the main point in your own words and list one question to revisit.' },
]

export function FacultySummaryDialog({ item, onClose, onPublish, onUpdate }: { item: CourseItem; onClose: () => void; onPublish: (draft: Omit<CourseItem, 'id' | 'status'>) => void; onUpdate: (itemId: string, updates: Partial<CourseItem>) => void }) {
  const isEditingModule = item.kind === 'AI Learning Module'
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState(isEditingModule ? item.title : `${item.title} · Learning guide`)
  const [overview, setOverview] = useState(isEditingModule ? item.description : `This guide organizes the main ideas from ${item.title} into clear steps, examples, and a short review.`)
  const [sections, setSections] = useState(item.summarySections?.length ? item.summarySections : defaultSummarySections(item.title))
  const [practiceQuestions, setPracticeQuestions] = useState<QuizQuestion[]>(item.questions ?? [])
  useEffect(() => { const timer = window.setTimeout(() => setLoading(false), 700); return () => window.clearTimeout(timer) }, [item.id])
  const updateSection = (index: number, key: 'title' | 'content', value: string) => setSections((current) => current.map((section, sectionIndex) => sectionIndex === index ? { ...section, [key]: value } : section))
  return <div className="summary-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="summary-modal" role="dialog" aria-modal="true" aria-labelledby="summary-dialog-title"><header className="summary-modal-header"><div><span className="eyebrow">FACULTY EDITOR</span><h2 id="summary-dialog-title">{isEditingModule ? 'Edit learning module' : 'Summarize and organize material'}</h2><p>Review every section before it reaches students.</p></div><button className="subject-dialog-close" onClick={onClose} aria-label="Close summary editor">×</button></header>{loading ? <div className="summary-loading" role="status"><span className="summary-spinner" /><b>Reading the material and preparing a draft...</b><small>AI is not connected in this preview; review and edit this sample before publishing.</small></div> : <><div className="summary-editor-scroll"><label>Title<input value={title} onChange={(event) => setTitle(event.target.value)} /></label><label>Overview<textarea value={overview} onChange={(event) => setOverview(event.target.value)} rows={3} /></label>{sections.map((section, index) => <fieldset className="summary-section-editor" key={index}><legend>Section {index + 1}</legend><label>Title<input value={section.title} onChange={(event) => updateSection(index, 'title', event.target.value)} /></label><label>Content<textarea value={section.content} onChange={(event) => updateSection(index, 'content', event.target.value)} rows={3} /></label></fieldset>)}<section className="module-practice-editor"><div className="ismart-section-heading"><div><span className="eyebrow">PRACTICE</span><h3>Practice questions</h3></div><button className="subtle-button" onClick={() => setPracticeQuestions((current) => [...current, { id: `practice-${Date.now()}`, prompt: '', choices: ['', '', '', ''], correctIndex: 0 }])}><Plus size={15} /> Add question</button></div>{practiceQuestions.map((question, index) => <fieldset className="module-question-editor" key={question.id}><legend>{String(index + 1).padStart(2, '0')} · Multiple choice</legend><label>Question<input value={question.prompt} onChange={(event) => setPracticeQuestions((current) => current.map((entry) => entry.id === question.id ? { ...entry, prompt: event.target.value } : entry))} /></label><div className="module-choice-editor">{question.choices.map((choice, choiceIndex) => <label key={choiceIndex}>Option {String.fromCharCode(65 + choiceIndex)}<input value={choice} onChange={(event) => setPracticeQuestions((current) => current.map((entry) => entry.id === question.id ? { ...entry, choices: entry.choices.map((value, valueIndex) => valueIndex === choiceIndex ? event.target.value : value) } : entry))} /></label>)}</div><div className="module-question-actions"><label>Correct answer<select value={question.correctIndex} onChange={(event) => setPracticeQuestions((current) => current.map((entry) => entry.id === question.id ? { ...entry, correctIndex: Number(event.target.value) } : entry))}>{question.choices.map((_, choiceIndex) => <option key={choiceIndex} value={choiceIndex}>Option {String.fromCharCode(65 + choiceIndex)}</option>)}</select></label><button className="subtle-button" disabled={index === 0} onClick={() => setPracticeQuestions((current) => { const next = [...current]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; return next })}>Move up</button><button className="subtle-button" onClick={() => setPracticeQuestions((current) => current.filter((entry) => entry.id !== question.id))}>Delete</button></div></fieldset>)}</section><button className="subtle-button" onClick={() => setSections((current) => [...current, { title: '', content: '' }])}><Plus size={15} /> Add section</button></div><footer className="summary-modal-actions"><button className="button button-outline" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={!title.trim() || !overview.trim()} onClick={() => { const updates = { title: title.trim(), description: overview.trim(), summarySections: sections, questions: practiceQuestions }; if (isEditingModule) onUpdate(item.id, updates); else onPublish({ ...updates, kind: 'AI Learning Module', subjectCode: item.subjectCode, period: item.period, resourceUrl: item.resourceUrl, resourceFormat: item.resourceFormat, fileName: item.fileName }); onClose() }}>{isEditingModule ? 'Save module' : 'Publish summary'} <ArrowRight size={15} /></button></footer></>}</section></div>
}

export function SectionReader({ sections, active, onSelect }: { sections?: { title: string; content: string }[]; active: number; onSelect: (value: number) => void }) {
  const safeSections = sections?.length ? sections : defaultSummarySections('this lesson')
  return <>{safeSections.map((section, index) => <button key={`${section.title}-${index}`} className={active === index ? 'active' : ''} onClick={() => onSelect(index)}><span>{String(index + 1).padStart(2, '0')}</span>{section.title || `Section ${index + 1}`}</button>)}</>
}
