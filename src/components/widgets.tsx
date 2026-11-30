import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { Heart } from 'lucide-react'
import './widgets.css'

const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Types a sentence out once, the way the library's "逐字回复" bubble does. */
export function TypeLine({ text, className = '', speed = 62, delay = 420 }: { text: string; className?: string; speed?: number; delay?: number }) {
  const [shown, setShown] = useState(() => (prefersReduced() ? text.length : 0))
  useEffect(() => {
    if (prefersReduced()) { setShown(text.length); return }
    setShown(0)
    let index = 0, timer = 0
    const start = window.setTimeout(function step() {
      index += 1
      setShown(index)
      if (index < text.length) timer = window.setTimeout(step, speed)
    }, delay)
    return () => { window.clearTimeout(start); window.clearTimeout(timer) }
  }, [text, speed, delay])
  return <span className={`type-line ${className}`} aria-label={text}>
    <span aria-hidden="true">{text.slice(0, shown)}{shown < text.length && <span className="type-caret" />}</span>
  </span>
}

/** Squishy press feedback for the main calls to action. */
export function JellyLink({ className = '', children, ...rest }: { className?: string; children: ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a className={`jelly-button ${className}`} {...rest}>{children}</a>
}

/** The jelly like button: your own taps, not an invented number. */
export function JellyLike({ label = '我懂' }: { label?: string }) {
  const [taps, setTaps] = useState(0)
  const [pop, setPop] = useState(0)
  return <button type="button" className={`jelly-like ${taps ? 'is-liked' : ''}`} aria-pressed={taps > 0} aria-label={taps ? `已按 ${taps} 次，${label}` : label} onClick={() => { setTaps(value => value + 1); setPop(value => value + 1) }}>
    <span className="jelly-like-icon" key={pop}><Heart size={18} strokeWidth={1.8} /></span>
    <span className="jelly-like-text">{taps ? `懂了${taps > 1 ? ' ×' + taps : ''}` : label}</span>
  </button>
}

export interface DockAction { id: string; label: string; icon: ReactNode; active?: boolean; onClick: () => void }
/** A macOS-style dock: icons grow and lift as the pointer travels across them. */
export function Dock({ actions, label }: { actions: DockAction[]; label: string }) {
  return <div className="dock" role="toolbar" aria-label={label}>
    {actions.map(action => <button key={action.id} type="button" className={`dock-item ${action.active ? 'is-active' : ''}`} onClick={action.onClick} aria-pressed={action.active} aria-label={action.label} title={action.label}>
      {action.icon}
      <span className="dock-tip" aria-hidden="true">{action.label}</span>
    </button>)}
  </div>
}

/** A clicky rotary knob that turns the model instead of a thermostat. */
export function Knob({ value, onChange, label, disabled = false }: { value: number; onChange: (degrees: number) => void; label: string; disabled?: boolean }) {
  const drag = useRef<{ y: number; start: number } | null>(null)
  const [dragging, setDragging] = useState(false)
  const commit = (degrees: number) => onChange(((Math.round(degrees) % 360) + 360) % 360)
  return <div className={`knob ${disabled ? 'is-disabled' : ''} ${dragging ? 'is-dragging' : ''}`}
    role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={359} aria-valuenow={value} aria-valuetext={`${value} 度`} tabIndex={disabled ? -1 : 0}
    onPointerDown={event => {
      if (disabled) return
      drag.current = { y: event.clientY, start: value }
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    }}
    onPointerMove={event => {
      if (!drag.current) return
      commit(drag.current.start + (drag.current.y - event.clientY) * 1.4)
    }}
    onPointerUp={() => { drag.current = null; setDragging(false) }}
    onPointerCancel={() => { drag.current = null; setDragging(false) }}
    onKeyDown={event => {
      if (disabled) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') { event.preventDefault(); commit(value - 5) }
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') { event.preventDefault(); commit(value + 5) }
      if (event.key === 'Home') { event.preventDefault(); commit(0) }
      if (event.key === 'End') { event.preventDefault(); commit(180) }
    }}>
    <span className="knob-ticks" aria-hidden="true">{Array.from({ length: 48 }, (_, tick) => <span key={tick} className={tick % 4 === 0 ? 'is-major' : ''} style={{ '--tick': tick } as CSSProperties} />)}</span>
    <span className="knob-indicator" style={{ '--angle': value } as CSSProperties} aria-hidden="true" />
    <span className="knob-face"><span className="knob-value">{String(value).padStart(3, '0')}<em>°</em></span><span className="knob-hint">拖动</span></span>
  </div>
}