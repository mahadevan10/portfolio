import { useEffect, useState, useRef, useCallback } from 'react'
import { Bot, Compass, Cpu, Zap, ShieldCheck, Check, ArrowRight } from 'lucide-react'
import { profile } from '../data/profile'
import { projects } from '../data/projects'

const SUBAGENTS = [
  { id: 'research', label: 'RESEARCH', detail: '8 live builds', icon: Compass },
  { id: 'quant', label: 'QUANT', detail: 'Metrics & stack', icon: Cpu },
  { id: 'infra', label: 'INFRA', detail: 'Asset buffers', icon: Zap },
]

const AGENT_LOGS = [
  {
    agent: 'LEADER',
    text: 'Waking subagents... negotiating token budget vs. coffee intake.',
    stage: 0,
  },
  {
    agent: 'RESEARCH',
    text: 'Indexing Winbold architecture & 8 production deployments.',
    stage: 1,
  },
  {
    agent: 'INFRA',
    text: 'Pre-decoding typography & visual buffers for zero-lag scroll.',
    stage: 2,
  },
  {
    agent: 'RISK_GATE',
    text: 'Pydantic contract check: hallucination_rate == 0.00. Handing off UI.',
    stage: 3,
  },
]

function preloadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    let settled = false

    const finish = () => {
      if (settled) return
      settled = true
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {}).finally(resolve)
      } else {
        resolve()
      }
    }

    img.onload = finish
    img.onerror = () => {
      if (!settled) {
        settled = true
        resolve()
      }
    }
    img.src = src

    if (img.complete) {
      finish()
    }
  })
}

export default function AgentLoader({ onComplete }) {
  const [stage, setStage] = useState(0)
  const [assetProgress, setAssetProgress] = useState(0)
  const [decodedCount, setDecodedCount] = useState(0)
  const [exiting, setExiting] = useState(false)
  const completedRef = useRef(false)
  const exitTimerRef = useRef(null)

  const assetUrls = useRef([
    profile.photo,
    ...projects.map((p) => p.image).filter(Boolean),
  ]).current

  const triggerExit = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    setStage(4)
    setAssetProgress(100)
    setExiting(true)
    document.body.style.overflow = ''

    exitTimerRef.current = window.setTimeout(() => {
      onComplete?.()
    }, 360)
  }, [onComplete])

  // Lock page scroll while loader overlay is active
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
      if (exitTimerRef.current) {
        window.clearTimeout(exitTimerRef.current)
      }
    }
  }, [])

  // Keyboard shortcut to skip (Escape / Enter)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        triggerExit()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [triggerExit])

  // Run multi-agent handshake sequence + real font/image pre-decoding in parallel
  useEffect(() => {
    let cancelled = false
    const timers = []

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    let sequenceDone = false
    let assetsDone = false
    const totalTasks = assetUrls.length + 1 // +1 for document.fonts.ready
    let doneTasks = 0

    const maybeFinish = () => {
      if (cancelled || completedRef.current) return
      if (sequenceDone && assetsDone) {
        setStage(4)
        setAssetProgress(100)
        timers.push(window.setTimeout(triggerExit, prefersReducedMotion ? 80 : 260))
      }
    }

    const markTaskDone = (isImage = false) => {
      if (cancelled) return
      doneTasks += 1
      if (isImage) {
        setDecodedCount((c) => Math.min(assetUrls.length, c + 1))
      }
      const pct = Math.min(100, Math.round((doneTasks / totalTasks) * 100))
      setAssetProgress(pct)
    }

    // 1. Preload & decode all portfolio images + wait for fonts
    const fontPromise = (document.fonts?.ready ?? Promise.resolve())
      .catch(() => {})
      .finally(() => markTaskDone(false))

    const imagePromises = assetUrls.map((url) =>
      preloadImage(url).finally(() => markTaskDone(true))
    )

    // Hard safety cap of 2.8s so slow networks never stall the visitor
    const hardTimeout = new Promise((resolve) => {
      timers.push(window.setTimeout(resolve, 2800))
    })

    Promise.race([Promise.all([fontPromise, ...imagePromises]), hardTimeout]).then(() => {
      if (cancelled) return
      assetsDone = true
      setDecodedCount(assetUrls.length)
      setAssetProgress(100)
      maybeFinish()
    })

    // 2. Crisp staggered AI agent orchestration sequence
    if (prefersReducedMotion) {
      setStage(3)
      timers.push(
        window.setTimeout(() => {
          sequenceDone = true
          maybeFinish()
        }, 200)
      )
    } else {
      timers.push(window.setTimeout(() => !cancelled && setStage(1), 420))
      timers.push(window.setTimeout(() => !cancelled && setStage(2), 920))
      timers.push(window.setTimeout(() => !cancelled && setStage(3), 1460))
      timers.push(
        window.setTimeout(() => {
          if (cancelled) return
          sequenceDone = true
          maybeFinish()
        }, 1920)
      )
    }

    return () => {
      cancelled = true
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [assetUrls, triggerExit])

  const gatePassed = stage >= 4
  const stagePct = (Math.min(stage, 4) / 4) * 100
  const combinedProgress = gatePassed
    ? 100
    : Math.round(stagePct * 0.55 + assetProgress * 0.45)

  const leaderDone = stage >= 3
  const subagentsDone = stage >= 3

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Initializing multi-agent portfolio environment"
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-paper bg-grid-pattern px-4 py-6 transition-[opacity,transform] duration-[360ms] ease-out will-change-[opacity,transform] ${
        exiting ? 'opacity-0 scale-[1.015] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Radial ambient highlight (zero CSS blur cost) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[560px] w-[640px] -translate-x-1/2 -translate-y-1/2 rounded-full ambient-glow-gold"
      />

      <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-surface p-5 sm:p-6 card-institutional">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="relative flex h-2.5 w-2.5 shrink-0 items-center justify-center">
              {!gatePassed && (
                <span className="absolute inline-flex h-full w-full rounded-full bg-gold animate-pulse-ring" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full transition-colors duration-200 ${
                  gatePassed ? 'bg-emerald-400' : 'bg-gold'
                }`}
              />
            </span>
            <span className="truncate font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-200">
              MAHADEVAN.AI <span className="text-gold/60">//</span> AGENT SWARM
            </span>
          </div>

          <button
            type="button"
            onClick={triggerExit}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-400 transition-colors duration-150 hover:border-gold/40 hover:text-gold-light focus:outline-none focus:ring-1 focus:ring-gold/50"
          >
            <span>Skip</span>
            <ArrowRight size={12} />
          </button>
        </div>

        {/* Multi-Agent Orchestration DAG */}
        <div className="mt-5">
          {/* Tier 1: Leader Orchestrator */}
          <div className="flex justify-center">
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2 transition-colors duration-200 ${
                leaderDone
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-gold/45 bg-gold/10'
              }`}
            >
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                  leaderDone
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                    : 'border-gold/40 bg-gold/15 text-gold-light'
                }`}
              >
                <Bot size={15} />
              </div>
              <div>
                <div className="font-mono text-[11px] font-semibold tracking-wider text-white">
                  LEADER_AGENT
                </div>
                <div className="font-mono text-[9px] uppercase tracking-wider text-slate-400">
                  {leaderDone ? 'Graph Converged' : 'Dispatching DAG'}
                </div>
              </div>
            </div>
          </div>

          {/* SVG Fan-Out Signal Paths */}
          <svg
            viewBox="0 0 360 30"
            className="mx-auto block h-7 w-full max-w-[440px]"
            fill="none"
            aria-hidden="true"
          >
            {[60, 180, 300].map((targetX, idx) => {
              const active = stage >= idx
              const done = subagentsDone
              return (
                <path
                  key={targetX}
                  d={`M 180 0 C 180 15, ${targetX} 15, ${targetX} 30`}
                  stroke={done ? '#10b981' : active ? '#c5a059' : '#334155'}
                  strokeWidth={active ? '1.6' : '1.1'}
                  strokeDasharray={active && !done ? '4 4' : undefined}
                  className={active && !done ? 'animate-dash-flow' : undefined}
                />
              )
            })}
          </svg>

          {/* Tier 2: Parallel Specialist Subagents */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {SUBAGENTS.map((agent, idx) => {
              const Icon = agent.icon
              const isThinking = stage >= idx && stage < 3
              const isReady = stage >= idx + 1 || stage >= 3
              return (
                <div
                  key={agent.id}
                  className={`rounded-xl border p-2.5 sm:p-3 transition-colors duration-200 ${
                    isReady
                      ? 'border-emerald-500/35 bg-surface-elevated'
                      : isThinking
                        ? 'border-gold/45 bg-surface-elevated'
                        : 'border-white/[0.07] bg-paper/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                        isReady
                          ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-400'
                          : isThinking
                            ? 'border-gold/40 bg-gold/15 text-gold-light'
                            : 'border-white/10 bg-white/5 text-slate-500'
                      }`}
                    >
                      <Icon size={13} />
                    </div>
                    <span
                      className={`font-mono text-[9px] uppercase tracking-wider ${
                        isReady
                          ? 'text-emerald-400'
                          : isThinking
                            ? 'text-gold-light'
                            : 'text-slate-500'
                      }`}
                    >
                      {isReady ? 'OK' : isThinking ? 'RUN' : 'WAIT'}
                    </span>
                  </div>
                  <div className="mt-2 truncate font-mono text-[10px] sm:text-[11px] font-semibold text-white">
                    {agent.label}
                  </div>
                  <div className="truncate font-sans text-[10px] text-slate-400">
                    {agent.detail}
                  </div>
                </div>
              )
            })}
          </div>

          {/* SVG Convergence Paths */}
          <svg
            viewBox="0 0 360 30"
            className="mx-auto block h-7 w-full max-w-[440px]"
            fill="none"
            aria-hidden="true"
          >
            {[60, 180, 300].map((sourceX, idx) => {
              const ready = stage >= idx + 1 || stage >= 3
              return (
                <path
                  key={sourceX}
                  d={`M ${sourceX} 0 C ${sourceX} 15, 180 15, 180 30`}
                  stroke={gatePassed ? '#10b981' : ready ? '#c5a059' : '#334155'}
                  strokeWidth={ready ? '1.6' : '1.1'}
                  strokeDasharray={ready && !gatePassed ? '4 4' : undefined}
                  className={ready && !gatePassed ? 'animate-dash-flow' : undefined}
                />
              )
            })}
          </svg>

          {/* Tier 3: Pydantic Contract & Risk Gate */}
          <div className="flex justify-center">
            <div
              className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2 transition-colors duration-200 ${
                gatePassed
                  ? 'border-emerald-500/45 bg-emerald-500/15'
                  : stage >= 3
                    ? 'border-gold/45 bg-gold/10'
                    : 'border-white/[0.08] bg-paper/70'
              }`}
            >
              <div
                className={`flex h-6 w-6 items-center justify-center rounded-md border ${
                  gatePassed
                    ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-400'
                    : stage >= 3
                      ? 'border-gold/40 bg-gold/15 text-gold-light'
                      : 'border-white/10 bg-white/5 text-slate-500'
                }`}
              >
                {gatePassed ? <Check size={13} /> : <ShieldCheck size={13} />}
              </div>
              <div className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-wider">
                {gatePassed ? (
                  <span className="text-emerald-400">
                    CONTRACT VERIFIED · RENDERING PORTFOLIO
                  </span>
                ) : stage >= 3 ? (
                  <span className="text-gold-light">VALIDATING PYDANTIC SCHEMA...</span>
                ) : (
                  <span className="text-slate-400">PYDANTIC_RISK_GATE · STANDBY</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Entertaining Agent Transcript Strip */}
        <div className="mt-5 rounded-xl border border-white/[0.08] bg-paper/90 p-3 font-mono text-[11px]">
          <div className="space-y-1.5 min-h-[82px]">
            {AGENT_LOGS.map((entry) => {
              const visible = stage >= entry.stage
              const active = stage === entry.stage && !gatePassed
              return (
                <div
                  key={entry.agent}
                  className={`flex items-baseline gap-2 transition-[opacity,transform] duration-200 ${
                    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1 pointer-events-none'
                  }`}
                >
                  <span
                    className={`w-[78px] shrink-0 text-[10px] font-semibold ${
                      gatePassed || stage > entry.stage
                        ? 'text-emerald-400'
                        : active
                          ? 'text-gold-light'
                          : 'text-slate-500'
                    }`}
                  >
                    [{entry.agent}]
                  </span>
                  <span className="text-slate-300 leading-snug">{entry.text}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* GPU-composited Progress Bar & Telemetry */}
        <div className="mt-4">
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
            <span>
              {gatePassed
                ? 'Buffers locked · 0ms frame jank'
                : `Warming assets · ${decodedCount}/${assetUrls.length} decoded`}
            </span>
            <span className="tabular-nums font-semibold text-gold-light">
              {combinedProgress}%
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full w-full origin-left rounded-full bg-gradient-to-r from-gold via-gold-light to-emerald-400 transition-transform duration-200 ease-out will-change-transform"
              style={{ transform: `scaleX(${combinedProgress / 100})` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
