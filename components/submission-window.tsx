import { CalendarClock } from 'lucide-react'

export type WindowStatus = 'open' | 'upcoming' | 'closed' | 'unset'

// The workspace narrative is fixed to "Monday, December 14", so window status is evaluated
// against that moment to stay deterministic between server and client renders.
export const PREVIEW_NOW = '2026-12-14T09:00'

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function parseLocal(value: string) {
  const [datePart, timePart = '00:00'] = value.split('T')
  const [year, month, day] = datePart.split('-').map(Number)
  const [hour, minute] = timePart.split(':').map(Number)
  return new Date(year, (month ?? 1) - 1, day ?? 1, hour ?? 0, minute ?? 0)
}

export function formatClock(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  if (Number.isNaN(hour)) return time
  const suffix = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour % 12 === 0 ? 12 : hour % 12
  return `${displayHour}:${String(minute ?? 0).padStart(2, '0')} ${suffix}`
}

export function formatWindowDate(value?: string) {
  if (!value) return ''
  const date = parseLocal(value)
  if (Number.isNaN(date.getTime())) return value
  const time = value.split('T')[1] ?? '00:00'
  return `${weekdays[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()} · ${formatClock(time)}`
}

export function getWindowStatus(opensAt?: string, closesAt?: string): WindowStatus {
  if (!opensAt && !closesAt) return 'unset'
  const now = parseLocal(PREVIEW_NOW).getTime()
  if (opensAt && now < parseLocal(opensAt).getTime()) return 'upcoming'
  if (closesAt && now > parseLocal(closesAt).getTime()) return 'closed'
  return 'open'
}

const statusLabel: Record<WindowStatus, string> = {
  open: 'Open for submission',
  upcoming: 'Not open yet',
  closed: 'Submission closed',
  unset: 'No window set',
}

export function SubmissionWindow({ opensAt, closesAt, fallback, compact = false }: {
  opensAt?: string
  closesAt?: string
  fallback?: string
  compact?: boolean
}) {
  const status = getWindowStatus(opensAt, closesAt)
  if (status === 'unset') return fallback ? <p className="window-fallback">Due {fallback}</p> : null

  return <div className={`submission-window window-${status} ${compact ? 'submission-window-compact' : ''}`}>
    <span className="submission-window-icon" aria-hidden="true"><CalendarClock size={compact ? 14 : 17} /></span>
    <div className="submission-window-copy">
      <span className="submission-window-status">{statusLabel[status]}</span>
      <span className="submission-window-range">
        <span><small>Opens</small> {formatWindowDate(opensAt) || 'Anytime'}</span>
        <span><small>Closes</small> {formatWindowDate(closesAt) || 'No deadline'}</span>
      </span>
    </div>
  </div>
}
