'use client'

import { useRef, type PointerEvent } from 'react'

export function CampusStage() {
  const sceneRef = useRef<HTMLDivElement>(null)

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const scene = sceneRef.current
    if (!scene || event.pointerType === 'touch') return
    const bounds = scene.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    scene.style.setProperty('--tilt-x', `${(-y * 7).toFixed(2)}deg`)
    scene.style.setProperty('--tilt-y', `${(x * 9).toFixed(2)}deg`)
    scene.style.setProperty('--glare-x', `${((x + 0.5) * 100).toFixed(1)}%`)
    scene.style.setProperty('--glare-y', `${((y + 0.5) * 100).toFixed(1)}%`)
  }

  const resetTilt = () => {
    const scene = sceneRef.current
    if (!scene) return
    scene.style.setProperty('--tilt-x', '0deg')
    scene.style.setProperty('--tilt-y', '0deg')
  }

  return (
    <section className="campus-stage" aria-labelledby="campus-stage-title">
      <div className="stage-floor" aria-hidden="true" />
      <header className="stage-heading" data-reveal="up">
        <span className="stage-kicker">ISMART · LEARNING IN A NEW DIMENSION</span>
        <h2 id="campus-stage-title" className="text-balance">One connected campus for every curious mind.</h2>
      </header>
      <div className="stage-scene" ref={sceneRef} onPointerMove={handlePointerMove} onPointerLeave={resetTilt}>
        <div className="stage-float">
          <figure className="stage-card">
            <img
              src="/images/smartcampus-3d-learning.png"
              alt="A 3D campus learning world with a library, study spaces, and floating academic tools"
            />
            <span className="stage-glare" aria-hidden="true" />
          </figure>
        </div>
      </div>
    </section>
  )
}
