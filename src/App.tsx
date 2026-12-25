import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import NumberFlow from '@number-flow/react';
import {
  ArrowUpRight, BadgeCheck, CalendarDays, Check, ChevronRight, Clock3, Heart,
  MapPin, Menu, MessageCircle, Phone, Plus, ShieldCheck, Sparkles, Star, X,
} from 'lucide-react';
import AppointmentForm from './components/AppointmentForm.js';
import TreatmentCard from './components/TreatmentCard.js';
import Modal from './components/Modal.js';
import { GoogleMark, ToothMark, TreatmentIcon, WhatsAppMark } from './components/Icons.js';
import { clinic, faqs, filters, formatMinutes, hoursForDay, openingHours, services, type Service } from './data/clinic.js';
import { indiaClock } from './lib/appointments.js';

gsap.registerPlugin(ScrollTrigger);

const navItems: Array<[string, string]> = [
  ['home', 'Home'], ['services', 'Services'], ['about', 'About us'],
  ['reviews', 'Reviews'], ['faq', 'FAQs'], ['contact', 'Contact'],
];
const chatUrl = `${clinic.whatsapp}?text=${encodeURIComponent('Hello SARDA DENTAL CARE, I would like to know more about a dental appointment. Could you please help me?')}`;
const marqueeItems = services.map((service) => service.name);

type ModalState =
  | { type: 'photo'; src: string; alt: string; title: string; caption: string }
  | { type: 'booking'; treatment: string }
  | { type: 'service'; service: Service }
  | { type: 'privacy' }
  | null;

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function Brand({ onClick }: { onClick?: () => void }) {
  return (
    <a href="#home" className="flex items-center gap-3" aria-label="SARDA DENTAL CARE home" onClick={onClick}>
      <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-teal-deep text-white shadow-card">
        <ToothMark className="size-7" />
      </span>
      <span className="leading-none">
        <span className="block text-[22px] font-extrabold tracking-wide text-ink">SARDA<span className="text-teal-bright">.</span></span>
        <span className="mt-1 block text-[9px] font-bold tracking-[0.32em] text-slate-500">DENTAL CARE</span>
      </span>
    </a>
  );
}

function Stars({ className = '', size = 15 }: { className?: string; size?: number }) {
  return (
    <span className={`inline-flex items-center gap-0.5 text-amber-500 ${className}`} role="img" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }, (_, index) => <Star key={index} size={size} fill="currentColor" strokeWidth={0} aria-hidden="true" />)}
    </span>
  );
}

function Eyebrow({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 text-[11px] font-extrabold tracking-[0.22em] uppercase ${dark ? 'text-teal-bright' : 'text-teal-deep'}`}>
      <span className={`h-px w-8 ${dark ? 'bg-teal-bright' : 'bg-teal-deep'}`} aria-hidden="true" /> {children}
    </span>
  );
}

function LiveStatus() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const time = indiaClock(now);
  const todayHours = hoursForDay(time.dayOfWeek);
  const open = Boolean(todayHours) && time.minutes >= todayHours!.opens && time.minutes < todayHours!.closes;
  const nextHours = hoursForDay((time.dayOfWeek + 1) % 7);
  const text = open && todayHours
    ? `Open now · Until ${formatMinutes(todayHours.closes)}`
    : todayHours && time.minutes < todayHours.opens
      ? `Opens today at ${formatMinutes(todayHours.opens)}`
      : `Opens tomorrow at ${formatMinutes(nextHours?.opens ?? 600)}`;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-bold ${open ? 'bg-mint text-teal-deep' : 'bg-amber-50 text-amber-800'}`}>
      <span className={`size-2 rounded-full ${open ? 'bg-teal-bright animate-pulse-dot' : 'bg-amber-500'}`} aria-hidden="true" />
      {text}
      <span className="sr-only">, India Standard Time</span>
    </span>
  );
}

function StatCounter({ value, label, sublabel }: { value: number; label: string; sublabel: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [displayed, setDisplayed] = useState(() => (prefersReducedMotion() ? value : 0));

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const node = ref.current;
    if (!node) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (time: number) => {
        const progress = Math.min((time - start) / 1300, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplayed(Math.round(value * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    observer.observe(node);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [value]);

  return (
    <div ref={ref} className="text-center sm:text-left">
      <p className="font-sans font-extrabold text-5xl font-semibold text-white sm:text-6xl">
        <NumberFlow value={displayed} />
      </p>
      <p className="mt-2 text-sm font-extrabold tracking-wide text-teal-bright uppercase">{label}</p>
      <p className="mt-1 text-sm text-slate-300">{sublabel}</p>
    </div>
  );
}

const ROTATING_WORDS = ['smiles.', 'confidence.', 'freshness.', 'health.', 'comfort.'];

function RotatingWord() {
  const [reduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [text, setText] = useState(() => (reduced ? ROTATING_WORDS[0] : ''));

  useEffect(() => {
    if (reduced) {
      setText(ROTATING_WORDS[0]);
      return undefined;
    }
    let wordIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer: number;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      const word = ROTATING_WORDS[wordIndex];
      if (!deleting) {
        charIndex = Math.min(charIndex + 1, word.length);
        setText(word.slice(0, charIndex));
        if (charIndex === word.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1900);
          return;
        }
        timer = window.setTimeout(tick, 78);
      } else {
        charIndex = Math.max(charIndex - 1, 0);
        setText(word.slice(0, charIndex));
        if (charIndex === 0) {
          deleting = false;
          wordIndex = (wordIndex + 1) % ROTATING_WORDS.length;
          timer = window.setTimeout(tick, 320);
          return;
        }
        timer = window.setTimeout(tick, 38);
      }
    };

    timer = window.setTimeout(tick, 450);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [reduced]);

  return (
    <span className="inline-block">
      <span>{text}</span>
      {!reduced && <span className="hero-caret" aria-hidden="true" />}
    </span>
  );
}

export default function App() {
  const appRef = useRef<HTMLDivElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [activeFilter, setActiveFilter] = useState('all');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [modal, setModal] = useState<ModalState>(null);
  const filteredServices = activeFilter === 'all' ? services : services.filter((service) => service.category === activeFilter);

  // Smooth scrolling (Lenis) + scroll-triggered reveals (GSAP). Both honour reduced motion.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId = 0;
    const lenis = new Lenis({ anchors: true, lerp: 0.11 });
    const raf = (time: number) => { lenis.raf(time); rafId = requestAnimationFrame(raf); };
    rafId = requestAnimationFrame(raf);
    const ctx = gsap.context(() => {
      gsap.from('[data-hero]', { opacity: 0, y: 26, duration: 0.75, stagger: 0.09, ease: 'power3.out', clearProps: 'all' });
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((element) => {
        gsap.from(element, {
          opacity: 0, y: 28, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 88%' },
          clearProps: 'all',
        });
      });
    }, appRef);
    return () => {
      cancelAnimationFrame(rafId);
      ctx.revert();
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActiveSection(entry.target.id); });
    }, { rootMargin: '-15% 0px -65% 0px', threshold: 0 });
    navItems.forEach(([id]) => { const section = document.getElementById(id); if (section) observer.observe(section); });
    return () => { window.removeEventListener('scroll', onScroll); observer.disconnect(); };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousFocus = document.activeElement;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setMobileOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) previousFocus.focus({ preventScroll: true });
    };
  }, [mobileOpen]);

  function bookVisit(treatment = 'General consultation') {
    setMobileOpen(false);
    setModal({ type: 'booking', treatment });
  }

  function goToSection(id: string) {
    setMobileOpen(false);
    setActiveSection(id);
  }

  return (
    <div ref={appRef} className="min-h-screen overflow-x-clip">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-full focus:bg-teal-deep focus:px-5 focus:py-3 focus:font-bold focus:text-white">Skip to content</a>

      <header className={`sticky top-0 z-50 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl transition-shadow ${scrolled ? 'header-scrolled' : ''}`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <Brand onClick={() => goToSection('home')} />
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {navItems.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className={`relative rounded-full px-4 py-2.5 text-[14px] font-bold transition ${activeSection === id ? 'bg-mint text-teal-deep' : 'text-slate-600 hover:bg-mist hover:text-ink'}`}
                aria-current={activeSection === id ? 'location' : undefined}
                onClick={() => goToSection(id)}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a className="hidden items-center gap-2 text-[14px] font-bold text-ink xl:inline-flex" href={clinic.phoneHref} aria-label={`Call SARDA DENTAL CARE on ${clinic.phone}`}>
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-sky-soft text-ink-2"><Phone size={16} /></span>
              70207 51388
            </a>
            <button className="header-book inline-flex items-center gap-2 rounded-full bg-teal-deep px-5 py-3 text-[14px] font-bold text-white shadow-glow transition hover:bg-teal-bright" onClick={() => bookVisit()}>
              Book a visit <ArrowUpRight size={16} />
            </button>
            <button className="inline-flex size-11 items-center justify-center rounded-full border border-slate-200 bg-white text-ink lg:hidden" onClick={() => setMobileOpen(!mobileOpen)} aria-expanded={mobileOpen} aria-controls="mobile-navigation" aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <>
            <div className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />
            <nav id="mobile-navigation" aria-label="Mobile navigation" className="fixed top-[104px] right-4 left-4 z-50 rounded-[24px] border border-slate-200 bg-white p-4 shadow-lift lg:hidden">
              {navItems.map(([id, label]) => (
                <a key={id} href={`#${id}`} className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-[15px] font-bold text-ink hover:bg-mint" onClick={() => goToSection(id)}>
                  {label} <ChevronRight size={16} className="text-teal-deep" />
                </a>
              ))}
              <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-teal-deep px-5 py-4 text-[15px] font-bold text-white" onClick={() => bookVisit()}>Book an appointment <ArrowUpRight size={17} /></button>
              <a href={clinic.phoneHref} className="mt-3 flex items-center justify-center gap-2 rounded-full border border-slate-200 px-5 py-3.5 text-[15px] font-bold text-ink"><Phone size={16} /> {clinic.phone}</a>
            </nav>
          </>
        )}
      </header>

      <main id="main">
        <section className="relative overflow-hidden bg-gradient-to-br from-mint via-white to-sky-soft" id="home" aria-labelledby="hero-title">
          <div className="pointer-events-none absolute -top-32 -right-32 size-[420px] rounded-full bg-teal-bright/20 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-40 -left-24 size-[360px] rounded-full bg-amber-300/25 blur-3xl" aria-hidden="true" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pt-12 pb-16 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:pt-20 lg:pb-24">
            <div>
              <span data-hero className="inline-flex items-center gap-2 rounded-full border border-teal-deep/20 bg-white px-4 py-2 text-[12px] font-extrabold tracking-[0.16em] text-teal-deep uppercase shadow-card">
                <Sparkles size={14} /> Your smile, our priority
              </span>
              <h1 data-hero id="hero-title" className="mt-6 font-sans text-[52px] leading-[1.02] font-extrabold tracking-tight text-ink sm:text-7xl lg:text-[84px]">
                A little care.
                <span aria-hidden="true" className="mt-1 block text-teal-deep">A lifetime of<br /><RotatingWord /></span>
                <span className="sr-only">A lifetime of happy smiles.</span>
              </h1>
              <p data-hero className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
                Your neighbourhood dental clinic in Signal Camp, Latur. Let’s make a little time for a healthier, more confident you.
              </p>
              <div data-hero className="mt-8 flex flex-wrap items-center gap-4">
                <button className="inline-flex items-center gap-2 rounded-full bg-teal-deep px-7 py-4 text-[15px] font-bold text-white shadow-glow transition hover:bg-teal-bright" onClick={() => bookVisit()}>
                  Book an appointment <ArrowUpRight size={18} />
                </button>
                <a className="inline-flex items-center gap-2 rounded-full border-2 border-ink/10 bg-white px-7 py-[14px] text-[15px] font-bold text-ink transition hover:border-teal-deep hover:text-teal-deep" href={clinic.phoneHref}>
                  <Phone size={16} /> Let’s talk
                </a>
              </div>
              <div data-hero className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-4">
                <LiveStatus />
                <span className="inline-flex items-center gap-2 text-sm font-bold text-ink"><Stars size={15} /> {clinic.rating} · {clinic.reviewCount} Google reviews</span>
              </div>
            </div>

            <div data-hero className="relative mx-auto w-full max-w-[520px]">
              <figure className="hero-image relative overflow-hidden rounded-[36px] border-8 border-white shadow-lift">
                <button className="block w-full" aria-label="View the supplied portrait" onClick={() => setModal({ type: 'photo', src: './images/clinic/clinic-portrait-full.webp', alt: 'Portrait supplied for SARDA Dental Care', title: 'A personal approach to your smile', caption: 'Photograph supplied for SARDA DENTAL CARE.' })}>
                  <img src="./images/clinic/clinic-portrait.webp" alt="Portrait supplied for SARDA Dental Care" width="770" height="773" fetchPriority="high" className="aspect-square w-full object-cover object-[50%_45%]" />
                </button>
                <figcaption className="absolute right-4 bottom--4 rounded-2xl bg-ink/55 px-4 py-2.5 text-[13px] font-bold text-white backdrop-blur-md">Care that feels personal.</figcaption>
              </figure>
              <div className="absolute -bottom-5 -left-4 animate-float rounded-3xl border border-slate-200 bg-white p-4 shadow-lift sm:-left-8">
                <div className="flex items-center gap-3">
                  <GoogleMark className="size-8" />
                  <div>
                    <p className="flex items-baseline gap-2 font-sans font-extrabold text-2xl font-semibold text-ink">{clinic.rating} <Stars size={13} /></p>
                    <p className="text-[12px] font-semibold text-slate-500">Loved in {clinic.reviewCount} Google reviews</p>
                  </div>
                  <BadgeCheck size={20} className="text-teal-bright" />
                </div>
              </div>
              <div className="absolute -top-4 -right-3 rounded-full bg-coral px-4 py-2 text-[12px] font-extrabold tracking-wider text-white uppercase shadow-card sm:-right-5">
                All 7 days
              </div>
            </div>
          </div>
        </section>

        <section className="bg-ink" aria-label="Clinic at a glance">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-3 sm:px-8 lg:py-16">
            <StatCounter value={clinic.reviewCount} label="Five-star reviews" sublabel="A little love from our community" />
            <StatCounter value={7} label="Days a week" sublabel="Care that fits into your week" />
            <StatCounter value={clinic.clinicians.length} label="Clinicians" sublabel="Root canal, implants & gum care" />
          </div>
        </section>

        <div className="overflow-hidden bg-teal-deep py-3.5" aria-label="Treatments offered">
          <div className="flex w-max animate-marquee items-center gap-8 whitespace-nowrap hover:[animation-play-state:paused]">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex items-center gap-8" aria-hidden={copy === 1}>
                {marqueeItems.map((name) => (
                  <span key={`${copy}-${name}`} className="inline-flex items-center gap-8 text-[13px] font-extrabold tracking-[0.18em] text-white uppercase">
                    {name} <ToothMark className="size-4 text-teal-bright" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        <section className="section services-section py-20 sm:py-28" id="services" aria-labelledby="services-title">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div data-reveal>
                <Eyebrow>Explore dental care</Eyebrow>
                <h2 id="services-title" className="mt-4 font-sans text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                  Care for every<br /><span className="font-sans font-extrabold text-teal-deep">kind of smile.</span>
                </h2>
              </div>
              <div data-reveal className="lg:text-right">
                <p className="text-lg leading-relaxed text-slate-600">From everyday dental questions to a smile you feel more confident about, start by exploring your options.</p>
                <button className="mt-4 inline-flex items-center gap-2 text-[15px] font-bold text-teal-deep underline-offset-4 hover:underline" onClick={() => bookVisit()}>Not sure where to start? Let’s talk <ArrowUpRight size={16} /></button>
              </div>
            </div>
            <div className="mt-10 flex flex-wrap gap-2.5" role="group" aria-label="Filter dental treatments">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  className={`rounded-full px-5 py-3 text-sm font-bold transition ${activeFilter === filter.id ? 'bg-ink text-white shadow-card' : 'border border-slate-300 bg-white text-slate-700 hover:border-teal-deep hover:text-teal-deep'}`}
                  aria-pressed={activeFilter === filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <p className="sr-only" role="status">{filteredServices.length} treatments shown</p>
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3" data-card-count={filteredServices.length}>
              {filteredServices.map((service) => (
                <TreatmentCard key={`${activeFilter}-${service.id}`} service={service} onExplore={(selected) => setModal({ type: 'service', service: selected })} />
              ))}
            </div>
            <p className="mt-8 flex items-center justify-center gap-2 text-center text-sm font-semibold text-slate-500"><ShieldCheck size={16} className="text-teal-deep" /> Common treatments are shown for information. Please call to confirm availability, suitability and fees.</p>
          </div>
        </section>

        <section className="bg-cream py-20 sm:py-28" id="about" aria-labelledby="about-title">
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2">
            <div data-reveal>
              <figure className="about-image overflow-hidden rounded-[32px] shadow-lift">
                <button className="block w-full" aria-label="View full clinic photo" onClick={() => setModal({ type: 'photo', src: './images/clinic/clinic-exterior-full.webp', alt: 'SARDA DENTAL CARE entrance and illuminated clinic sign', title: 'SARDA DENTAL CARE · Signal Camp, Latur', caption: 'Clinic exterior photograph supplied for this website.' })}>
                  <img src="./images/clinic/clinic-exterior.webp" alt="SARDA DENTAL CARE entrance and illuminated clinic sign" width="1200" height="1008" loading="lazy" className="aspect-[1.19] w-full object-cover" />
                </button>
                <figcaption className="bg-ink px-5 py-3.5 text-sm font-bold text-white">SARDA DENTAL CARE · Signal Camp, Latur</figcaption>
              </figure>
              <div className="clinic-specialists mt-6 grid gap-4 sm:grid-cols-2" role="group" aria-label="Clinician details from the supplied clinic sign">
                {clinic.clinicians.map((clinician) => (
                  <article key={clinician.name} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
                    <h3 className="font-sans font-extrabold text-xl font-semibold text-ink">{clinician.name}</h3>
                    <p className="mt-1 text-[12px] font-extrabold tracking-wider text-teal-deep uppercase">{clinician.qualification}</p>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{clinician.focus}</p>
                  </article>
                ))}
              </div>
            </div>
            <div data-reveal>
              <Eyebrow>Hello, we’re SARDA Dental Care</Eyebrow>
              <h2 id="about-title" className="mt-4 font-sans text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-6xl">
                Right here in Latur.<br /><span className="font-sans font-extrabold text-teal-deep">Right here for you.</span>
              </h2>
              <p className="mt-6 text-lg leading-relaxed text-slate-600">Good dental care starts with a conversation. Whether it’s time for a check-up or there’s something about your smile you’d like to discuss, take that first step with us.</p>
              <p className="mt-4 leading-relaxed text-slate-600">You’ll find SARDA DENTAL CARE in Signal Camp, near Shri Deshikendra High School Playground. Familiar surroundings. A convenient next step for your smile.</p>
              <div className="mt-8 space-y-5">
                {[
                  { icon: <CalendarDays size={19} />, title: 'A little easier to make time', text: 'Open every day, with evening hours Monday to Saturday.' },
                  { icon: <MapPin size={19} />, title: 'A little closer to home', text: 'Easy to locate in the Signal Camp neighbourhood.' },
                  { icon: <MessageCircle size={19} />, title: 'A simple place to start', text: 'Call or WhatsApp to discuss your visit and current fees.' },
                ].map((feature) => (
                  <div key={feature.title} className="flex gap-4">
                    <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-mint text-teal-deep">{feature.icon}</span>
                    <div><h3 className="font-bold text-ink">{feature.title}</h3><p className="mt-1 text-[15px] leading-relaxed text-slate-600">{feature.text}</p></div>
                  </div>
                ))}
              </div>
              <button className="mt-9 inline-flex items-center gap-2 rounded-full bg-teal-deep px-7 py-4 text-[15px] font-bold text-white shadow-glow transition hover:bg-teal-bright" onClick={() => bookVisit()}>Let’s talk about your smile <ArrowUpRight size={17} /></button>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28" aria-labelledby="visit-title">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div data-reveal className="mx-auto max-w-2xl text-center">
              <Eyebrow>Small steps. A healthier you.</Eyebrow>
              <h2 id="visit-title" className="mt-4 font-sans text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Your next visit, <span className="font-sans font-extrabold text-teal-deep">made simple.</span></h2>
              <p className="mt-4 text-lg text-slate-600">No complicated sign-ups. Just a conversation with your clinic.</p>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {[
                { icon: <CalendarDays size={26} strokeWidth={1.5} />, title: 'Make a little time', text: 'Choose your preferred date and tell us what you’d like to discuss.' },
                { icon: <WhatsAppMark className="size-7" />, title: 'Say hello on WhatsApp', text: 'Review your appointment request and send it directly to the clinic.' },
                { icon: <Check size={26} strokeWidth={1.6} />, title: 'Get your visit confirmed', text: 'The clinic will confirm availability, fees and a convenient time with you.' },
              ].map((step, index) => (
                <article key={step.title} data-reveal className="group rounded-[28px] border border-slate-200 bg-white p-7 shadow-card transition hover:-translate-y-1 hover:shadow-lift">
                  <div className="flex items-start justify-between">
                    <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-teal-deep text-white">{step.icon}</span>
                    <span className="font-sans font-extrabold text-4xl text-slate-200 transition group-hover:text-teal-bright/40">{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h3 className="mt-6 text-xl font-extrabold text-ink">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate-600">{step.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-ink py-20 sm:py-28" id="reviews" aria-labelledby="reviews-title">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2">
            <div data-reveal>
              <Eyebrow dark>A little love from Latur</Eyebrow>
              <h2 id="reviews-title" className="mt-4 font-sans text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">Good words.<br /><span className="font-sans font-extrabold text-teal-bright">Even better smiles.</span></h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">A {clinic.rating} rating from {clinic.reviewCount} Google reviews. Explore what patients have shared and get to know your neighbourhood dental clinic.</p>
              <a href={clinic.maps} className="mt-7 inline-flex items-center gap-2 text-[15px] font-bold text-teal-bright underline-offset-4 hover:underline" target="_blank" rel="noopener noreferrer">Read the reviews on Google <ArrowUpRight size={17} /></a>
              <p className="mt-6 text-sm text-slate-400">Based on the shared Google listing snapshot.<br />Ratings and review counts may change.</p>
            </div>
            <div data-reveal className="rounded-[32px] bg-white p-7 shadow-lift sm:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-5">
                <span className="inline-flex items-center gap-2 text-sm font-extrabold text-ink"><GoogleMark className="size-5" /> Google reviews</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-3 py-1.5 text-[11px] font-extrabold tracking-wider text-teal-deep uppercase"><BadgeCheck size={13} /> Patient ratings</span>
              </div>
              <div className="grid gap-8 py-7 sm:grid-cols-[auto_1fr] sm:items-center">
                <div className="text-center">
                  <p className="font-sans font-extrabold text-6xl font-semibold text-ink">{clinic.rating}<span className="text-3xl text-slate-400">/5</span></p>
                  <Stars size={20} className="mt-3 justify-center" />
                  <p className="mt-2 text-sm text-slate-500">Based on {clinic.reviewCount} reviews</p>
                </div>
                <div className="space-y-2.5">
                  {clinic.reviewBreakdown.map(({ stars, count }) => (
                    <div className="review-bar-row flex items-center gap-2.5 text-sm" key={stars}>
                      <span className="w-3 font-bold text-slate-600">{stars}</span>
                      <Star size={11} fill="currentColor" strokeWidth={0} aria-hidden="true" className="text-amber-500" />
                      <span className="review-bar h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <span className="block h-full rounded-full bg-amber-500" style={{ width: clinic.reviewCount ? `${(count / clinic.reviewCount) * 100}%` : '0%' }} />
                      </span>
                      <span className="review-bar-count w-7 text-right font-bold text-slate-600">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-mint px-5 py-4">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-teal-deep"><Heart size={16} /> {clinic.reviewCount} reviews. {clinic.reviewCount} five-star ratings.</span>
                <a href={clinic.maps} aria-label="View SARDA DENTAL CARE on Google Maps" target="_blank" rel="noopener noreferrer"><ArrowUpRight size={20} className="text-teal-deep" /></a>
              </div>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-28" id="faq" aria-labelledby="faq-title">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div data-reveal>
              <Eyebrow>Good questions. Simple answers.</Eyebrow>
              <h2 id="faq-title" className="mt-4 font-sans text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">A little clarity.<br /><span className="font-sans font-extrabold text-teal-deep">A lot less worry.</span></h2>
              <p className="mt-5 text-lg leading-relaxed text-slate-600">A few things you might like to know before we say hello.</p>
              <div className="mt-8 flex items-center gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-card">
                <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-mint text-teal-deep"><MessageCircle size={24} /></span>
                <div>
                  <strong className="text-ink">Still have something on your mind?</strong>
                  <a href={chatUrl} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-1.5 text-sm font-bold text-teal-deep underline-offset-4 hover:underline">We’re a message away <ArrowUpRight size={14} /></a>
                </div>
              </div>
            </div>
            <div data-reveal className="divide-y divide-slate-200 rounded-[28px] border border-slate-200 bg-white shadow-card">
              {faqs.map((faq, index) => (
                <article key={faq.question} className="px-6 sm:px-7">
                  <h3>
                    <button id={`faq-question-${index}`} aria-expanded={openFaq === index} aria-controls={`faq-answer-${index}`} onClick={() => setOpenFaq(openFaq === index ? null : index)} className="flex w-full items-center justify-between gap-4 py-5 text-left text-[16px] font-bold text-ink">
                      <span>{faq.question}</span>
                      <span className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full transition ${openFaq === index ? 'rotate-45 bg-teal-deep text-white' : 'bg-mint text-teal-deep'}`}><Plus size={16} /></span>
                    </button>
                  </h3>
                  <div id={`faq-answer-${index}`} role="region" aria-labelledby={`faq-question-${index}`} hidden={openFaq !== index}>
                    <p className="pb-6 leading-relaxed text-slate-600">{faq.answer}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-sky-soft/60 py-20 sm:py-28" id="contact" aria-labelledby="contact-title">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr]">
              <div data-reveal>
                <Eyebrow>Let’s make you smile</Eyebrow>
                <h2 id="contact-title" className="mt-4 font-sans text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">Make a little time<br /><span className="font-sans font-extrabold text-teal-deep">for your smile.</span></h2>
                <p className="mt-5 text-lg leading-relaxed text-slate-600">Have a question? Ready for a visit? We’re just a call or a message away.</p>
                <div className="mt-9 space-y-6">
                  <div className="flex gap-4">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-teal-deep shadow-card"><Phone size={20} /></span>
                    <div>
                      <span className="text-[11px] font-extrabold tracking-[0.18em] text-slate-500 uppercase">Let’s talk</span>
                      <a className="block text-lg font-extrabold text-ink" href={clinic.phoneHref}>{clinic.phone}</a>
                      <a href={chatUrl} className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-teal-deep underline-offset-4 hover:underline" target="_blank" rel="noopener noreferrer">Or say hello on WhatsApp <ArrowUpRight size={13} /></a>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-teal-deep shadow-card"><MapPin size={20} /></span>
                    <div>
                      <span className="text-[11px] font-extrabold tracking-[0.18em] text-slate-500 uppercase">Come say hello</span>
                      <p className="mt-1 leading-relaxed text-slate-600">Near Shri Deshikendra High School Playground,<br />Signal Camp, Latur, Maharashtra — 413531</p>
                      <a href={clinic.directions} className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-teal-deep underline-offset-4 hover:underline" target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight size={13} /></a>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-teal-deep shadow-card"><Clock3 size={20} /></span>
                    <div>
                      <span className="text-[11px] font-extrabold tracking-[0.18em] text-slate-500 uppercase">A time that works for you</span>
                      <dl className="mt-2 space-y-1.5">
                        {openingHours.map((entry) => (
                          <div key={entry.days.join('-')} className="flex items-baseline justify-between gap-6 text-[15px]">
                            <dt className="font-semibold text-slate-600">{entry.days.includes(0) ? 'Sunday' : 'Monday – Saturday'}</dt>
                            <dd className="font-bold text-ink">{formatMinutes(entry.opens)} – {formatMinutes(entry.closes)}</dd>
                          </div>
                        ))}
                      </dl>
                      <div className="mt-4"><LiveStatus /></div>
                      <p className="mt-3 text-[13px] text-slate-500">All times in IST. Please call ahead on public holidays.</p>
                    </div>
                  </div>
                </div>
              </div>
              <div data-reveal className="booking-card rounded-[32px] border border-slate-200 bg-white p-6 shadow-lift sm:p-8">
                <AppointmentForm />
              </div>
            </div>
            <div data-reveal className="mt-10 grid overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-card lg:grid-cols-[0.8fr_1.2fr]">
              <div className="p-7 sm:p-9">
                <Eyebrow>A little closer to home</Eyebrow>
                <h3 className="mt-3 font-sans text-3xl font-extrabold tracking-tight text-ink">We’re in your<br /><span className="font-sans font-extrabold text-teal-deep">neighbourhood.</span></h3>
                <p className="mt-3 leading-relaxed text-slate-600">Signal Camp, Latur<br />Near Shri Deshikendra<br />High School Playground</p>
                <a className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-ink/10 px-6 py-3 text-sm font-bold text-ink transition hover:border-teal-deep hover:text-teal-deep" href={clinic.directions} target="_blank" rel="noopener noreferrer"><MapPin size={15} /> Get directions <ArrowUpRight size={14} /></a>
              </div>
              <div className="map-embed relative min-h-[320px]">
                <iframe title="SARDA DENTAL CARE location in Signal Camp, Latur" src="https://maps.google.com/maps?q=18.3971121%2C76.5697103&z=16&output=embed" width="850" height="340" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="block h-full min-h-[320px] w-full border-0" />
                <a className="map-open-link absolute right-4 bottom-4 z-10 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[12px] font-bold text-ink-2 shadow-card" href={clinic.maps} target="_blank" rel="noopener noreferrer">Open in Google Maps <ArrowUpRight size={13} /></a>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 pb-24 sm:px-8" aria-labelledby="closing-title">
          <div data-reveal className="relative mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-gradient-to-br from-teal-deep via-teal-bright to-teal-deep px-7 py-12 shadow-lift sm:px-12">
            <ToothMark className="absolute -top-8 -right-6 size-56 text-white/10" />
            <div className="relative flex flex-wrap items-center justify-between gap-8">
              <div>
                <Eyebrow dark>One small step. So much to smile about.</Eyebrow>
                <h2 id="closing-title" className="mt-3 font-sans text-4xl font-extrabold tracking-tight text-white sm:text-5xl">Your next chapter?<br /><span className="font-sans font-extrabold">A healthier smile.</span></h2>
              </div>
              <div className="flex flex-col items-start gap-4">
                <button className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-[15px] font-bold text-teal-deep shadow-card transition hover:-translate-y-0.5" onClick={() => bookVisit()}>Let’s book your visit <ArrowUpRight size={17} /></button>
                <a href={clinic.phoneHref} className="inline-flex items-center gap-2 text-sm font-bold text-white"><Phone size={15} /> {clinic.phone}</a>
                <span className="text-sm text-teal-100">Here for you, all 7 days a week.</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-ink pb-28 text-slate-300 sm:pb-8">
        <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-8">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_0.9fr_1fr]">
            <div>
              <Brand onClick={() => goToSection('home')} />
              <p className="mt-5 max-w-xs leading-relaxed">A little care. A lifetime of happy smiles.<br />Your neighbourhood dental clinic in Signal Camp, Latur.</p>
              <div className="mt-6 flex gap-3">
                <a href={chatUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat with SARDA DENTAL CARE on WhatsApp" className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-teal-deep"><WhatsAppMark className="size-5" /></a>
                <a href={clinic.phoneHref} aria-label="Call SARDA DENTAL CARE" className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-teal-deep"><Phone size={18} /></a>
                <a href={clinic.maps} target="_blank" rel="noopener noreferrer" aria-label="Find SARDA DENTAL CARE on Google Maps" className="inline-flex size-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-teal-deep"><MapPin size={18} /></a>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-extrabold tracking-[0.16em] text-white uppercase">Around the clinic</h3>
              <nav className="mt-5 flex flex-col gap-3" aria-label="Footer">
                <a href="#about" className="hover:text-teal-bright">About us</a>
                <a href="#services" className="hover:text-teal-bright">Explore dental care</a>
                <a href="#reviews" className="hover:text-teal-bright">Google reviews</a>
                <a href="#faq" className="hover:text-teal-bright">Your questions, answered</a>
                <a href="#contact" className="hover:text-teal-bright">Find us</a>
              </nav>
            </div>
            <div>
              <h3 className="text-sm font-extrabold tracking-[0.16em] text-white uppercase">Let’s care for your smile</h3>
              <div className="mt-5 flex flex-col gap-3">
                {services.slice(0, 4).map((service) => (
                  <button key={service.id} className="text-left hover:text-teal-bright" onClick={() => setModal({ type: 'service', service })}>{service.name}</button>
                ))}
                <button className="inline-flex items-center gap-1.5 font-bold text-teal-bright" onClick={() => bookVisit()}>Request an appointment <ArrowUpRight size={13} /></button>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-extrabold tracking-[0.16em] text-white uppercase">Come say hello</h3>
              <p className="mt-5 leading-relaxed">Near Shri Deshikendra High School Playground, Signal Camp,<br />Latur, Maharashtra — 413531</p>
              <a href={clinic.phoneHref} className="mt-4 block font-extrabold text-white">{clinic.phone}</a>
              <span className="mt-2 block">Mon–Sat · {clinic.hours.weekday}<br />Sunday · {clinic.hours.sunday}</span>
            </div>
          </div>
          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 py-6 text-sm">
            <span>© {new Date().getFullYear()} SARDA DENTAL CARE. All rights reserved.</span>
            <span className="inline-flex items-center gap-1.5">Made for healthier, happier smiles. <Heart size={12} className="text-coral" /></span>
            <button className="font-bold text-white underline-offset-4 hover:underline" onClick={() => setModal({ type: 'privacy' })}>Privacy notice</button>
          </div>
          <p className="pb-8 text-[13px] leading-relaxed text-slate-400">Clinic photographs were supplied for this website. Treatment images are illustrative, not SARDA patient results. Dental information is general; your dentist will confirm the care appropriate for you.</p>
        </div>
      </footer>

      <a className="fixed right-5 bottom-24 z-40 hidden items-center gap-3 rounded-full bg-[#22c55e] py-3 pr-5 pl-3 text-white shadow-lift transition hover:brightness-105 sm:inline-flex" href={chatUrl} target="_blank" rel="noopener noreferrer" aria-label="Chat with SARDA DENTAL CARE on WhatsApp">
        <span className="inline-flex size-10 items-center justify-center rounded-full bg-white/20"><WhatsAppMark className="size-5" /></span>
        <span className="text-left leading-tight"><span className="block text-sm font-extrabold">Let’s talk</span><span className="block text-[11px] font-semibold opacity-90">on WhatsApp</span></span>
        <ArrowUpRight size={16} />
      </a>
      <div className="mobile-bottom-bar fixed inset-x-0 bottom-0 z-50 grid grid-cols-2 gap-3 border-t border-slate-200 bg-white/95 p-3 backdrop-blur-xl sm:hidden">
        <a href={clinic.phoneHref} className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-ink/10 py-3.5 text-sm font-bold text-ink"><Phone size={17} /> Call the clinic</a>
        <button className="inline-flex items-center justify-center gap-2 rounded-full bg-teal-deep py-3.5 text-sm font-bold text-white shadow-card" onClick={() => bookVisit()}><CalendarDays size={17} /> Book a visit <ArrowUpRight size={14} /></button>
      </div>

      {modal?.type === 'photo' && (
        <Modal key="photo" label={modal.title} onClose={() => setModal(null)}>
          <figure className="clinic-lightbox">
            <img src={modal.src} alt={modal.alt} className="max-h-[72dvh] w-full rounded-3xl object-contain" />
            <figcaption className="mt-4">
              <span className="text-[11px] font-extrabold tracking-[0.2em] text-teal-deep uppercase">{modal.title}</span>
              <p className="mt-1 text-sm text-slate-600">{modal.caption}</p>
            </figcaption>
          </figure>
        </Modal>
      )}
      {modal?.type === 'booking' && (
        <Modal key="booking" label="Request an appointment at SARDA DENTAL CARE" onClose={() => setModal(null)}>
          <span className="text-[11px] font-extrabold tracking-[0.2em] text-teal-deep uppercase">A little time for your smile</span>
          <div className="mt-4"><AppointmentForm initialTreatment={modal.treatment} compact /></div>
        </Modal>
      )}
      {modal?.type === 'service' && (
        <Modal key="service" label={`About ${modal.service.name}`} onClose={() => setModal(null)}>
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-mint text-teal-deep"><TreatmentIcon type={modal.service.icon} className="size-9" /></span>
          <span className="mt-5 block text-[11px] font-extrabold tracking-[0.2em] text-teal-deep uppercase">Understanding your options</span>
          <h2 className="mt-2 font-sans font-extrabold text-3xl font-semibold text-ink">{modal.service.name}</h2>
          <p className="mt-3 leading-relaxed text-slate-600">{modal.service.detail}</p>
          <ul className="mt-5 space-y-2.5">
            {modal.service.points.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-[15px] text-slate-700"><Check size={16} className="mt-0.5 shrink-0 text-teal-deep" /> {point}</li>
            ))}
          </ul>
          <div className="mt-6 flex gap-3 rounded-2xl bg-mint p-4">
            <ShieldCheck size={20} className="shrink-0 text-teal-deep" />
            <p className="text-sm leading-relaxed text-slate-700">This is general dental information, not a confirmed service listing. The clinic will confirm availability, suitability, treatment details and fees.</p>
          </div>
          <button className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-teal-deep px-6 py-4 text-[15px] font-bold text-white transition hover:bg-teal-bright" onClick={() => bookVisit(modal.service.name)}>Ask about this treatment <ArrowUpRight size={16} /></button>
          <a className="mt-4 flex items-center justify-center gap-2 text-sm font-bold text-ink" href={clinic.phoneHref}><Phone size={14} /> Or call {clinic.phone}</a>
        </Modal>
      )}
      {modal?.type === 'privacy' && (
        <Modal key="privacy" label="Privacy notice" onClose={() => setModal(null)}>
          <ShieldCheck size={34} className="text-teal-deep" />
          <span className="mt-4 block text-[11px] font-extrabold tracking-[0.2em] text-teal-deep uppercase">Your details, your choice</span>
          <h2 className="mt-2 font-sans font-extrabold text-3xl font-semibold text-ink">A little note<br /><span>about privacy.</span></h2>
          <div className="mt-4 space-y-4 leading-relaxed text-slate-600">
            <p>The appointment form prepares a message in your browser. This website does not save appointment details to a server or submit them automatically.</p>
            <p>When you choose “Send request on WhatsApp”, WhatsApp opens with your draft message. Nothing is sent to the clinic until you send the message yourself. WhatsApp’s privacy policy applies when you use that service.</p>
            <p>The Google Maps embed and external Google links connect to Google. Google’s privacy policy applies to those services. Fonts and website images are hosted with this website. No analytics or advertising trackers have been added.</p>
            <p>For questions about information you have shared directly with the clinic, call <a className="font-bold text-teal-deep underline-offset-4 hover:underline" href={clinic.phoneHref}>{clinic.phone}</a>.</p>
          </div>
        </Modal>
      )}
    </div>
  );
}
