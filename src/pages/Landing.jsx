import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ExternalLink,
  Languages,
  MessageSquareWarning,
  Mic,
  QrCode,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import { BrandLockup, BrandMark } from '../components/Brand'
import LanguagePills from '../components/LanguagePills'
import { useApp } from '../context/AppContext'

gsap.registerPlugin(ScrollTrigger)

const CURRENT_YEAR = new Date().getFullYear()

const STEPS = [
  { key: 'step1', Icon: Mic },
  { key: 'step2', Icon: MessageSquareWarning },
  { key: 'step3', Icon: ShieldCheck },
  { key: 'step4', Icon: Sparkles },
]

export default function Landing() {
  const { t, user } = useApp()
  const rootRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mm = gsap.matchMedia()
    let lenis = null
    let ctx = null
    let tick = null

    if (!reduce) {
      lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)

      ctx = gsap.context(() => {
        // Hero: word-by-word reveal.
        gsap.from('.hero-word', {
          yPercent: 120,
          opacity: 0,
          duration: 0.9,
          ease: 'power4.out',
          stagger: 0.08,
          delay: 0.15,
        })
        gsap.from('.hero-fade', {
          y: 18,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.12,
          delay: 0.5,
        })
        gsap.from('.hero-visual', {
          scale: 0.85,
          opacity: 0,
          duration: 1.1,
          ease: 'power3.out',
          delay: 0.25,
        })
        gsap.to('.hero-float', {
          y: -14,
          duration: 3.2,
          ease: 'sine.inOut',
          yoyo: true,
          repeat: -1,
        })
        gsap.to('.hero-orbit', { rotate: 360, duration: 26, ease: 'none', repeat: -1 })

        // Problem cards stagger in.
        gsap.from('.problem-card', {
          y: 46,
          opacity: 0,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.14,
          scrollTrigger: { trigger: '.problem-grid', start: 'top 82%' },
        })

        // Pinned how-it-works on desktop, plain stagger on small screens.
        mm.add('(min-width: 768px)', () => {
          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: '.how-section',
              start: 'top top',
              end: '+=1500',
              pin: '.how-pin',
              scrub: 0.6,
            },
          })
          gsap.utils.toArray('.how-step').forEach((step, index) => {
            timeline.fromTo(
              step,
              { opacity: 0.2, x: index % 2 ? 40 : -40 },
              { opacity: 1, x: 0, duration: 1 },
              index * 0.9,
            )
            timeline.to('.how-progress', { scaleX: (index + 1) / STEPS.length, duration: 1 }, index * 0.9)
          })
        })
        mm.add('(max-width: 767px)', () => {
          gsap.utils.toArray('.how-step').forEach((step) => {
            gsap.from(step, {
              y: 24,
              opacity: 0,
              duration: 0.6,
              scrollTrigger: { trigger: step, start: 'top 88%' },
            })
          })
        })

        gsap.utils.toArray('[data-reveal]').forEach((element) => {
          gsap.from(element, {
            y: 24,
            opacity: 0,
            duration: 0.7,
            ease: 'power3.out',
            scrollTrigger: { trigger: element, start: 'top 88%' },
          })
        })
      }, rootRef)
    }

    return () => {
      ctx?.revert()
      mm.revert()
      if (tick) gsap.ticker.remove(tick)
      if (lenis) lenis.destroy()
    }
  }, [])

  return (
    <div ref={rootRef} className="overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-3 focus:py-2 focus:text-white"
      >
        {t('skipToContent')}
      </a>

      <header className="sticky top-0 z-40 border-b border-ink/5 bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:px-6">
          <BrandLockup compact subtitle={t('tagline2')} />
          <nav className="ml-auto hidden items-center gap-5 text-[13px] font-semibold text-ink-soft md:flex">
            <a className="kp-link" href="#problem">
              {t('navSafety')}
            </a>
            <a className="kp-link" href="#how">
              {t('navHow')}
            </a>
            <a className="kp-link" href="#demo">
              {t('heroLive')}
            </a>
            <a className="kp-link" href="#languages">
              {t('navLanguages')}
            </a>
          </nav>
          <LanguagePills className="ml-auto md:ml-0" />
          <Link
            to={user ? '/dashboard' : '/login'}
            className="kp-btn hidden min-h-11 items-center gap-1.5 rounded-full bg-brand px-4 text-[13px] font-bold text-white shadow-lg shadow-brand/20 sm:inline-flex"
          >
            {user ? t('navDashboard') : t('navLogin')}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main id="main">
        <section className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-14 pt-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:pb-20 lg:pt-16">
          <div className="relative z-10">
            <span className="hero-fade inline-flex items-center gap-1.5 rounded-full border border-brand/20 bg-white/70 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
              <BadgeCheck size={13} aria-hidden="true" />
              {t('heroBadge')}
            </span>

            <h1 className="mt-4 text-[38px] font-bold leading-[1.02] tracking-tight text-ink sm:text-[56px] lg:text-[62px]">
              {t('heroTitle2').split(' ').map((word, index) => (
                <span key={`${word}-${index}`} className="inline-block overflow-hidden pb-1 align-bottom">
                  <span className="hero-word inline-block">{word}&nbsp;</span>
                </span>
              ))}
            </h1>

            <p className="hero-fade mt-4 max-w-xl text-[16px] leading-relaxed text-ink-soft sm:text-[18px]">
              {t('heroLead')}
            </p>

            <div className="hero-fade mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                className="hero-cta relative"
                onMouseMove={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect()
                  event.currentTarget.style.setProperty('--kx', `${((event.clientX - rect.left) / rect.width) * 100}%`)
                  event.currentTarget.style.setProperty('--ky', `${((event.clientY - rect.top) / rect.height) * 100}%`)
                  event.currentTarget.dataset.glow = 'on'
                }}
                onMouseLeave={(event) => {
                  delete event.currentTarget.dataset.glow
                }}
              >
                <span className="hero-glow" aria-hidden="true" />
                <Link
                  to={user ? '/dashboard' : '/login'}
                  className="kp-btn relative inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-brand px-7 text-[17px] font-bold text-white shadow-xl shadow-brand/25 sm:w-auto"
                >
                  {t('heroCta')}
                  <ArrowRight size={19} aria-hidden="true" />
                </Link>
              </div>
              <p className="text-[12.5px] text-ink-soft">{t('heroCtaHint')}</p>
            </div>

            <p className="hero-fade mt-6 flex items-center gap-2 text-[12px] text-ink-soft">
              <ShieldCheck size={15} className="text-brand" aria-hidden="true" />
              {t('trust1Title')} · {t('trust2Title')}
            </p>
          </div>

          <HeroVisual t={t} />
        </section>

        <section id="problem" className="relative border-y border-ink/5 bg-white/45 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div data-reveal className="max-w-2xl">
              <h2 className="text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                {t('problemTitle')}
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft sm:text-base">{t('problemLead')}</p>
            </div>

            <div className="problem-grid mt-8 grid gap-4 md:grid-cols-3">
              <ProblemCard
                tone="rose"
                Icon={Building2}
                title={t('problem1Title')}
                body={t('problem1Body')}
                tag={t('problem1Tag')}
              />
              <ProblemCard
                tone="amber"
                Icon={Zap}
                title={t('problem2Title')}
                body={t('problem2Body')}
                tag={t('problem2Tag')}
              />
              <ProblemCard
                tone="brand"
                Icon={QrCode}
                title={t('problem3Title')}
                body={t('problem3Body')}
                tag={t('problem3Tag')}
              />
            </div>
          </div>
        </section>

        <section id="how" className="how-section relative">
          <div className="how-pin mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:min-h-svh lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-16">
            <div>
              <h2 className="text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                {t('howTitle')}
              </h2>
              <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-ink-soft sm:text-base">{t('howLead')}</p>
              <div className="mt-6 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-ink/10">
                <span className="how-progress block h-full w-full origin-left scale-x-0 rounded-full bg-brand" />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-[11.5px] font-semibold text-ink-soft">
                  EN · हिं · ಕ
                </span>
                <span className="rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-[11.5px] font-semibold text-ink-soft">
                  15s
                </span>
                <span className="rounded-full border border-ink/10 bg-white/70 px-3 py-1 text-[11.5px] font-semibold text-ink-soft">
                  1930
                </span>
              </div>
            </div>

            <ol className="relative grid gap-3 sm:gap-4">
              {STEPS.map(({ key, Icon }, index) => (
                <li
                  key={key}
                  className="how-step flex items-start gap-3.5 rounded-3xl border border-ink/10 bg-white/85 p-4 shadow-sm sm:p-5"
                >
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
                    <Icon size={22} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft/70">
                      {String(index + 1).padStart(2, '0')}
                    </p>
                    <h3 className="text-[17px] font-bold text-ink">{t(`${key}Title`)}</h3>
                    <p className="mt-0.5 text-[13.5px] leading-snug text-ink-soft">{t(`${key}Body`)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="demo" className="border-y border-ink/5 bg-white/45 py-14 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <div data-reveal className="mx-auto max-w-xl text-center">
              <h2 className="text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                {t('demoTitle')}
              </h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-soft">{t('demoLead')}</p>
            </div>
            <div data-reveal className="mt-7">
              <RiskLoop t={t} />
            </div>
          </div>
        </section>

        <section id="languages" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
            <div data-reveal>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand/10 text-brand">
                <Languages size={22} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-[28px] font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                {t('langTitle')}
              </h2>
              <p className="mt-2 max-w-md text-[14.5px] leading-relaxed text-ink-soft">{t('langLead')}</p>
              <p className="mt-3 text-[12.5px] text-ink-soft/80">{t('langNote')}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: t('langEn'), sample: 'Pause before you pay.' },
                { label: t('langHi'), sample: 'भुगतान से पहले, रुकिए।' },
                { label: t('langKn'), sample: 'ಪಾವತಿಸುವ ಮೊದಲು, ನಿಲ್ಲಿಸಿ.' },
              ].map((language) => (
                <div
                  key={language.label}
                  className="rounded-3xl border border-ink/10 bg-white/80 p-4 text-center shadow-sm"
                >
                  <p className="text-[13px] font-bold uppercase tracking-wide text-brand">{language.label}</p>
                  <p className="mt-2 text-[17px] font-semibold leading-snug text-ink">{language.sample}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-ink/5 bg-brand text-white">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
            <h2 className="text-[24px] font-bold tracking-tight sm:text-3xl">{t('trustHeading')}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                { title: t('trust1Title'), body: t('trust1Body') },
                { title: t('trust2Title'), body: t('trust2Body') },
                { title: t('trust3Title'), body: t('trust3Body') },
              ].map((item) => (
                <div key={item.title} className="rounded-3xl border border-white/15 bg-white/10 p-4">
                  <BadgeCheck size={20} className="text-emerald-300" aria-hidden="true" />
                  <h3 className="mt-2 text-[16px] font-bold">{item.title}</h3>
                  <p className="mt-1 text-[13px] leading-snug text-white/75">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-sm">
            <BrandLockup subtitle={t('footerLine')} />
            <p className="mt-3 text-[12px] leading-relaxed text-ink-soft">{t('footerRights')}</p>
          </div>
          <div className="flex flex-col gap-2 text-[13px] font-semibold text-ink-soft sm:items-end">
            <p className="text-ink">{t('footerTeam')}</p>
            <a
              href="https://github.com/your-org/kavachpause"
              target="_blank"
              rel="noreferrer"
              className="kp-link inline-flex items-center gap-1.5"
            >
              <ExternalLink size={15} aria-hidden="true" />
              {t('footerGithub')} (placeholder)
            </a>
            <Link to="/login" className="kp-link inline-flex items-center gap-1.5 text-brand">
              {t('heroCta')}
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-3 border-t border-ink/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11.5px] text-ink-soft/70">{t('footerLine')}</p>
          <p className="text-[11.5px] text-ink-soft/70">
            © {CURRENT_YEAR} Sanfinity · {t('footerRights')}
          </p>
        </div>
      </footer>
    </div>
  )
}

function HeroVisual({ t }) {
  const [glow, setGlow] = useState({ x: 50, y: 50, active: false })

  return (
    <div className="hero-visual relative mx-auto flex w-full max-w-md flex-col items-center">
      <div className="relative grid aspect-square w-full max-w-[340px] place-items-center">
        <span className="hero-orbit absolute inset-2 rounded-full border border-dashed border-brand/25" aria-hidden="true" />
        <span className="absolute inset-8 rounded-full bg-brand/5" aria-hidden="true" />
        <span className="absolute inset-16 rounded-full border border-brand/15" aria-hidden="true" />

        <div className="hero-float relative z-10 flex flex-col items-center">
          <BrandMark className="h-40 w-40 rounded-[26%] shadow-2xl shadow-brand/20 sm:h-48 sm:w-48" />
          <span className="mt-3 rounded-full border border-brand/15 bg-white/85 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand shadow-sm">
            {t('brandName')}
          </span>
        </div>
      </div>

      <div
        className="hero-cta-glow relative -mt-4 w-full max-w-[300px] rounded-3xl border border-ink/10 bg-white/90 p-3 shadow-lg"
          onMouseMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            setGlow({
              x: ((event.clientX - rect.left) / rect.width) * 100,
              y: ((event.clientY - rect.top) / rect.height) * 100,
              active: true,
            })
          }}
          onMouseLeave={() => setGlow((current) => ({ ...current, active: false }))}
          aria-hidden="true"
        >
          <span
            className="pointer-events-none absolute inset-0 rounded-3xl opacity-70 transition-opacity"
            style={{
              background: glow.active
                ? `radial-gradient(120px circle at ${glow.x}% ${glow.y}%, rgba(13,107,88,0.18), transparent 70%)`
                : 'radial-gradient(120px circle at 50% 50%, rgba(13,107,88,0.12), transparent 70%)',
            }}
          />
          <div className="relative flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white">
              <Mic size={17} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">
                {t('heroLive')}
              </p>
              <p className="truncate text-[12.5px] font-semibold text-ink">“{t('demoPause')}”</p>
            </div>
          </div>
      </div>
    </div>
  )
}

const TONES = {
  rose: 'bg-rose-50 text-rose-600',
  amber: 'bg-amber-50 text-amber-600',
  brand: 'bg-brand/10 text-brand',
}

function ProblemCard({ Icon, title, body, tag, tone }) {
  const ref = useRef(null)

  const onMove = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.matchMedia('(pointer: coarse)').matches) return
    const card = ref.current
    const rect = card.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    card.style.transform = `perspective(700px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) translateY(-4px)`
  }

  const reset = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <article
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className="problem-card kp-card rounded-3xl border border-ink/10 bg-white/85 p-5 shadow-sm"
    >
      <span className={`grid h-11 w-11 place-items-center rounded-2xl ${TONES[tone] || TONES.brand}`}>
        <Icon size={22} aria-hidden="true" />
      </span>
      <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-soft/60">{tag}</p>
      <h3 className="mt-1 text-[18px] font-bold text-ink">{title}</h3>
      <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{body}</p>
    </article>
  )
}

/** Looping Safe → High Risk meter + 15-second countdown ring preview. */
function RiskLoop({ t }) {
  const meterRef = useRef(null)
  const labelRef = useRef(null)
  const ringRef = useRef(null)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const radius = 54
    const circumference = 2 * Math.PI * radius

    if (ringRef.current) {
      ringRef.current.style.strokeDasharray = String(circumference)
    }

    if (reduce) {
      if (labelRef.current) labelRef.current.textContent = t('riskHigh')
      if (meterRef.current) meterRef.current.style.left = '82%'
      if (ringRef.current) ringRef.current.style.strokeDashoffset = '0'
      return undefined
    }

    const state = { value: 0 }
    const labels = [t('riskSafe'), t('riskCaution'), t('riskHigh')]
    const ctx = gsap.context(() => {
      const timeline = gsap.timeline({ repeat: -1, repeatDelay: 1.4, defaults: { ease: 'power2.inOut' } })

      timeline
        .set(state, { value: 4 })
        .set(ringRef.current, { strokeDashoffset: circumference })
        .call(() => {
          if (labelRef.current) labelRef.current.textContent = labels[0]
        })
        .to(meterRef.current, { left: '4%', duration: 0.01 })
        .to({}, { duration: 0.9 })
        .to(state, {
          value: 78,
          duration: 2.6,
          onUpdate: () => {
            if (meterRef.current) meterRef.current.style.left = `${Math.min(94, state.value)}%`
            if (labelRef.current) {
              labelRef.current.textContent =
                state.value >= 60 ? labels[2] : state.value >= 25 ? labels[1] : labels[0]
            }
          },
        })
        .to({}, { duration: 0.7 })
        .to(ringRef.current, {
          strokeDashoffset: 0,
          duration: 2.4,
          ease: 'none',
        })
    })

    return () => ctx.revert()
  }, [t])

  return (
    <div className="mx-auto grid max-w-3xl gap-4 rounded-[2rem] border border-ink/10 bg-white/90 p-4 shadow-xl shadow-brand/5 sm:grid-cols-[1.15fr_0.85fr] sm:p-6">
      <div className="rounded-3xl border border-ink/8 bg-parchment/80 p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-soft">{t('demoRisk')}</p>
        <p ref={labelRef} className="mt-2 text-3xl font-bold tracking-tight text-rose-600">
          {t('riskSafe')}
        </p>
        <div className="relative mt-5 h-3 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500">
          <span
            ref={meterRef}
            className="absolute -top-1 h-5 w-5 -translate-x-1/2 rounded-full bg-white ring-4 ring-ink/10"
            style={{ left: '4%' }}
            aria-hidden="true"
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] font-semibold uppercase tracking-wide text-ink-soft/80">
          <span>{t('riskSafe')}</span>
          <span>{t('riskCaution')}</span>
          <span>{t('riskHigh')}</span>
        </div>
        <p className="mt-4 text-[12px] leading-snug text-ink-soft">{t('demoCaption')}</p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-3xl bg-brand-deep p-4 text-white">
        <div className="relative h-36 w-36">
          <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
            <circle cx="64" cy="64" r="54" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="8" />
            <circle
              ref={ringRef}
              cx="64"
              cy="64"
              r="54"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-bold leading-none">15</span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white/60">
              {t('secondsLeft')}
            </span>
          </div>
        </div>
        <p className="mt-3 text-center text-[14px] font-semibold">{t('demoPause')}</p>
        <p className="mt-1 text-center text-[10.5px] uppercase tracking-[0.12em] text-white/50">
          {t('demoLoopNote')}
        </p>
      </div>
    </div>
  )
}
