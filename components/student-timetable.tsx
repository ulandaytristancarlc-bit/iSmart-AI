'use client'

import { useState } from 'react'
import { Bell, Check, Clock3, Pencil, Plus, Trash2 } from 'lucide-react'
import { formatClock } from '@/components/submission-window'

export const weekDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'] as const
export type WeekDay = (typeof weekDays)[number]
export type TimetableEntry = { id: string; day: WeekDay; start: string; end: string; subject: string; code: string; location: string }

export const MAX_TIMETABLE_SUBJECTS = 15

const dayNames: Record<WeekDay, string> = { MON: 'Monday', TUE: 'Tuesday', WED: 'Wednesday', THU: 'Thursday', FRI: 'Friday', SAT: 'Saturday', SUN: 'Sunday' }

export const timetableSeed: TimetableEntry[] = [
  { id: 'tt-1', day: 'MON', start: '10:30', end: '12:00', subject: 'Database Systems', code: 'CS302', location: 'Room 204' },
  { id: 'tt-2', day: 'MON', start: '13:00', end: '14:30', subject: 'Systems Analysis & Design', code: 'IT401', location: 'Room 108' },
  { id: 'tt-3', day: 'MON', start: '15:00', end: '16:30', subject: 'Cybersecurity Fundamentals', code: 'SEC4A', location: 'Lab 2' },
  { id: 'tt-4', day: 'TUE', start: '10:30', end: '12:00', subject: 'Database Systems', code: 'CS302', location: 'Room 204' },
  { id: 'tt-5', day: 'WED', start: '09:00', end: '10:30', subject: 'Systems Analysis & Design', code: 'IT401', location: 'Room 108' },
  { id: 'tt-6', day: 'THU', start: '13:00', end: '14:30', subject: 'Cybersecurity Fundamentals', code: 'SEC4A', location: 'Lab 2' },
  { id: 'tt-7', day: 'FRI', start: '08:00', end: '09:30', subject: 'Database Systems', code: 'CS302', location: 'Room 204' },
  { id: 'tt-8', day: 'SAT', start: '09:00', end: '11:00', subject: 'Discrete Mathematics', code: 'MATH204', location: 'Room 301' },
]

const toneFor = (code: string) => ['sky', 'mint', 'sand', 'lavender'][[...code].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4]

function validate(entries: TimetableEntry[]) {
  for (const entry of entries) {
    if (!entry.subject.trim()) return 'Every entry needs a subject name.'
    if (!entry.start || !entry.end) return `Add a start and end time for ${entry.subject}.`
    if (entry.end <= entry.start) return `${entry.subject} must end after it starts.`
  }
  return ''
}

export function StudentTimetable({ schedule, onSave, remindersEnabled, setRemindersEnabled, onFocus, showNotice }: {
  schedule: TimetableEntry[]
  onSave: (next: TimetableEntry[]) => void
  remindersEnabled: boolean
  setRemindersEnabled: (value: boolean) => void
  onFocus: () => void
  showNotice: (text: string) => void
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState<TimetableEntry[]>(schedule)
  const [error, setError] = useState('')
  const atCapacity = draft.length >= MAX_TIMETABLE_SUBJECTS

  const beginEdit = () => { setDraft(schedule.map((entry) => ({ ...entry }))); setError(''); setIsEditing(true) }
  const cancelEdit = () => { setDraft(schedule); setError(''); setIsEditing(false) }
  const updateEntry = (id: string, field: keyof TimetableEntry, value: string) => setDraft((current) => current.map((entry) => entry.id === id ? { ...entry, [field]: value } : entry))
  const removeEntry = (id: string) => setDraft((current) => current.filter((entry) => entry.id !== id))
  const addEntry = () => {
    if (atCapacity) return
    setDraft((current) => [...current, { id: crypto.randomUUID(), day: 'MON', start: '08:00', end: '09:00', subject: '', code: '', location: '' }])
  }
  const saveEdit = () => {
    const problem = validate(draft)
    if (problem) { setError(problem); return }
    onSave(draft.map((entry) => ({ ...entry, code: entry.code.trim().toUpperCase(), subject: entry.subject.trim() })))
    setError('')
    setIsEditing(false)
  }

  return <div className="tt-page">
    <section className="panel-card tt-panel">
      <div className="panel-heading">
        <div><span className="eyebrow">YOUR WEEKLY TIMETABLE · MONDAY – SUNDAY</span><h2>Class schedule</h2><p>Move a class to another day or fix a time whenever you need to. Changes stay in this preview session.</p></div>
        <div className="schedule-actions">
          <span className="tt-capacity" aria-live="polite">{(isEditing ? draft : schedule).length} / {MAX_TIMETABLE_SUBJECTS} subjects</span>
          {isEditing ? <><button className="button button-outline button-sm" onClick={cancelEdit}>Cancel</button><button className="button button-primary button-sm" onClick={saveEdit}><Check size={14} /> Save timetable</button></> : <button className="button button-primary button-sm" onClick={beginEdit}><Pencil size={14} /> Edit timetable</button>}
        </div>
      </div>

      {isEditing ? <div className="tt-editor">
        <div className="tt-editor-head" aria-hidden="true"><span>Day</span><span>Start</span><span>End</span><span>Subject</span><span>Code</span><span>Room</span><span /></div>
        {draft.map((entry, index) => <div className="tt-editor-row" key={entry.id}>
          <label><span className="sr-only">Day for entry {index + 1}</span><select value={entry.day} onChange={(event) => updateEntry(entry.id, 'day', event.target.value)}>{weekDays.map((day) => <option key={day} value={day}>{dayNames[day]}</option>)}</select></label>
          <label><span className="sr-only">Start time for entry {index + 1}</span><input type="time" value={entry.start} onChange={(event) => updateEntry(entry.id, 'start', event.target.value)} /></label>
          <label><span className="sr-only">End time for entry {index + 1}</span><input type="time" value={entry.end} onChange={(event) => updateEntry(entry.id, 'end', event.target.value)} /></label>
          <label><span className="sr-only">Subject for entry {index + 1}</span><input value={entry.subject} placeholder="Subject name" maxLength={60} onChange={(event) => updateEntry(entry.id, 'subject', event.target.value)} /></label>
          <label><span className="sr-only">Subject code for entry {index + 1}</span><input value={entry.code} placeholder="Code" maxLength={10} onChange={(event) => updateEntry(entry.id, 'code', event.target.value)} /></label>
          <label><span className="sr-only">Room for entry {index + 1}</span><input value={entry.location} placeholder="Room" maxLength={30} onChange={(event) => updateEntry(entry.id, 'location', event.target.value)} /></label>
          <button className="tt-remove" onClick={() => removeEntry(entry.id)} aria-label={`Remove ${entry.subject || `entry ${index + 1}`}`}><Trash2 size={15} /></button>
        </div>)}
        <div className="tt-editor-foot">
          <button className="button button-outline button-sm" onClick={addEntry} disabled={atCapacity}><Plus size={14} /> Add subject</button>
          <small>{atCapacity ? `You've reached the ${MAX_TIMETABLE_SUBJECTS}-subject limit.` : `${MAX_TIMETABLE_SUBJECTS - draft.length} slots left`}</small>
          {error && <p className="tt-error" role="alert">{error}</p>}
        </div>
      </div> : <div className="tt-week" role="list" aria-label="Weekly timetable">
        {weekDays.map((day) => {
          const entries = schedule.filter((entry) => entry.day === day).sort((a, b) => a.start.localeCompare(b.start))
          return <section className="tt-day" role="listitem" key={day} aria-label={dayNames[day]}>
            <header><b>{day}</b><small>{entries.length ? `${entries.length} class${entries.length > 1 ? 'es' : ''}` : 'Free'}</small></header>
            {entries.length ? entries.map((entry) => <button className={`tt-class tint-${toneFor(entry.code || entry.subject)}`} key={entry.id} onClick={beginEdit} aria-label={`Edit ${entry.subject} on ${dayNames[day]}`}>
              <span className="tt-time">{formatClock(entry.start)} – {formatClock(entry.end)}</span>
              <b>{entry.subject}</b>
              <small>{[entry.code, entry.location].filter(Boolean).join(' · ')}</small>
            </button>) : <p className="tt-free">No classes</p>}
          </section>
        })}
      </div>}
    </section>

    <div className="tt-side">
      <section className="panel-card schedule-reminders"><div className="reminder-icon"><Bell size={18} /></div><span className="eyebrow">REMINDERS</span><h2>Keep a gentle nudge.</h2><p>Choose whether this preview shows class and task reminders.</p><label className="reminder-toggle"><span><b>Schedule reminders</b><small>{remindersEnabled ? 'Enabled in this preview' : 'Paused in this preview'}</small></span><input type="checkbox" checked={remindersEnabled} onChange={(event) => { setRemindersEnabled(event.target.checked); showNotice(event.target.checked ? 'Reminders enabled for this preview.' : 'Reminders paused for this preview.') }} /></label></section>
      <section className="panel-card schedule-focus"><span className="eyebrow">STUDY TIME</span><h2>Make room to focus.</h2><p>Choose a session from 30 minutes to 2 hours.</p><button className="button button-outline button-sm" onClick={onFocus}><Clock3 size={15} /> Set focus duration</button></section>
    </div>
  </div>
}
