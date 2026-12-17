'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ClipboardList, GraduationCap } from 'lucide-react'
import { gradingPeriods, ismartSubjects, type GradingPeriod } from '@/components/ismart-academic-workspaces'

const periodDetails: Record<GradingPeriod, { focus: string; milestones: string[]; weight: string }> = {
  Prelim: { focus: 'Build the foundations and shared vocabulary for the course.', milestones: ['Course orientation and learning goals', 'Core concepts and vocabulary', 'Guided practice and first reflection'], weight: '25%' },
  Midterm: { focus: 'Connect foundational concepts to applied examples.', milestones: ['Review the core framework', 'Analyze a worked case', 'Apply concepts in a short activity'], weight: '25%' },
  'Semi-Final': { focus: 'Develop fluency through synthesis and independent practice.', milestones: ['Compare related ideas', 'Complete a cumulative practice set', 'Explain a solution with evidence'], weight: '25%' },
  Final: { focus: 'Bring learning together in a final demonstration of understanding.', milestones: ['Revisit course outcomes', 'Complete the culminating project', 'Reflect on next steps'], weight: '25%' },
}

export function CourseGuideView({ subjectCode, onBack }: { subjectCode: string; onBack: () => void }) {
  const [period, setPeriod] = useState<GradingPeriod>('Prelim')
  const subject = ismartSubjects.find((entry) => entry.code === subjectCode) ?? ismartSubjects[0]
  const detail = periodDetails[period]
  return <main className="course-guide-view">
    <button className="back-link" onClick={onBack}><ArrowLeft size={15} /> Back to subjects</button>
    <section className={`course-guide-hero tint-${subject.tint}`}>
      <span className="course-guide-mark"><BookOpen size={22} /></span>
      <span className="eyebrow">COURSE GUIDE · {subject.code}</span>
      <h1>{subject.name}</h1>
      <p>{subject.description ?? `A clear path through ${subject.name}, organized around four grading periods and practical learning milestones.`}</p>
      <div className="course-guide-meta"><span><GraduationCap size={16} /> {subject.section}</span><span><ClipboardList size={16} /> Prof. {subject.instructor}</span></div>
    </section>
    <section className="course-guide-periods" aria-label="Grading period guide">
      <div className="ismart-section-heading"><div><span className="eyebrow">YOUR LEARNING PATH</span><h2>Four periods, one connected course.</h2></div><span className="status-chip">Grading breakdown · 100%</span></div>
      <div className="course-guide-tabs" role="tablist" aria-label="Choose grading period">{gradingPeriods.map((entry) => <button role="tab" aria-selected={period === entry} className={period === entry ? 'active' : ''} key={entry} onClick={() => setPeriod(entry)}>{entry}<small>{periodDetails[entry].weight}</small></button>)}</div>
      <article className="course-guide-detail" key={period}>
        <div className="course-guide-period-heading"><span className="course-guide-number">{String(gradingPeriods.indexOf(period) + 1).padStart(2, '0')}</span><div><span className="eyebrow">{period.toUpperCase()} · {detail.weight} OF COURSE GRADE</span><h3>{period} learning plan</h3><p>{detail.focus}</p></div></div>
        <div className="course-guide-milestones">{detail.milestones.map((milestone, index) => <div className="course-guide-milestone" key={milestone}><span><CheckCircle2 size={17} /></span><div><small>MILESTONE {String(index + 1).padStart(2, '0')}</small><b>{milestone}</b></div><ArrowRight size={15} /></div>)}</div>
        <div className="course-guide-footer"><span>Assessment and activity details are posted in the matching subject period.</span><button className="button button-primary button-sm" onClick={() => setPeriod(gradingPeriods[(gradingPeriods.indexOf(period) + 1) % gradingPeriods.length])}>Next period <ArrowRight size={14} /></button></div>
      </article>
    </section>
  </main>
}
