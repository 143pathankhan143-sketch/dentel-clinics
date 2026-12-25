import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import type { Service } from '../data/clinic.js';

const THEME_ACCENT: Record<string, string> = {
  blue: '#205ec7',
  violet: '#7940c6',
  amber: '#d97706',
  cyan: '#0891b2',
  rose: '#e11d63',
  green: '#0b7a6e',
  purple: '#7c3aed',
};

export default function TreatmentCard({ service, onExplore }: { service: Service; onExplore: (service: Service) => void }) {
  const [flipped, setFlipped] = useState(false);
  const panelId = useId();
  const frontButton = useRef<HTMLButtonElement>(null);
  const backHeading = useRef<HTMLHeadingElement>(null);
  const interacted = useRef(false);
  const hoverEnterTimer = useRef<number | undefined>(undefined);
  const hoverLeaveTimer = useRef<number | undefined>(undefined);
  const accent = THEME_ACCENT[service.theme] ?? '#205ec7';

  useEffect(() => {
    if (!interacted.current) return;
    const frame = requestAnimationFrame(() => {
      (flipped ? backHeading.current : frontButton.current)?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [flipped]);

  // Clear pending hover flips when the card unmounts (e.g. after filtering).
  useEffect(() => () => {
    window.clearTimeout(hoverEnterTimer.current);
    window.clearTimeout(hoverLeaveTimer.current);
  }, []);

  type FlipSource = 'click' | 'hover' | 'escape';

  function flip(value: boolean, source: FlipSource) {
    // Only click / keyboard flips move focus. Hover flips must not steal focus
    // from a mouse user who is just looking at the card.
    interacted.current = source !== 'hover';
    setFlipped(value);
  }

  function canHover(): boolean {
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  function handleMouseEnter() {
    if (!canHover()) return;
    window.clearTimeout(hoverLeaveTimer.current);
    // Short delay so a click on the flip button still wins over the hover flip.
    window.clearTimeout(hoverEnterTimer.current);
    hoverEnterTimer.current = window.setTimeout(() => flip(true, 'hover'), 250);
  }

  function handleMouseLeave() {
    if (!canHover()) return;
    window.clearTimeout(hoverEnterTimer.current);
    window.clearTimeout(hoverLeaveTimer.current);
    hoverLeaveTimer.current = window.setTimeout(() => flip(false, 'hover'), 150);
  }

  return (
    <article
      className={`treatment-card ${flipped ? 'is-flipped' : ''}`}
      aria-label={`${service.name} treatment card`}
      data-service-card
      data-service-id={service.id}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && flipped) {
          event.stopPropagation();
          flip(false, 'escape');
        }
      }}
    >
      <div className="treatment-card-inner">
        <div
          className="treatment-front flex min-h-0 flex-col overflow-hidden rounded-[26px] border border-slate-200 bg-white shadow-card"
          aria-hidden={flipped}
          {...(flipped ? { inert: true } : {})}
        >
          <div className="relative h-[210px] shrink-0 overflow-hidden bg-sky-soft sm:h-[230px]">
            <img
              src={service.image}
              alt={service.imageAlt}
              width={service.imageWidth}
              height={service.imageHeight}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-transparent to-ink/50" aria-hidden="true" />
            <span
              className="absolute top-4 left-4 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.14em] text-white uppercase"
              style={{ backgroundColor: accent }}
            >
              {service.typeLabel}
            </span>
            <span className="absolute top-4 right-5 font-sans font-extrabold text-sm text-white" aria-hidden="true">{service.number}</span>
            <span className="absolute bottom-4 left-5 text-[28px] leading-none" aria-hidden="true">{service.emoji}</span>
          </div>
          <div className="flex flex-1 flex-col px-6 pt-6 pb-5">
            <h3 className="font-sans font-extrabold text-[27px] leading-tight font-semibold text-ink">{service.name}</h3>
            <p className="mt-3 flex-1 text-[13.5px] leading-[1.85] text-slate-600">{service.description}</p>
            <button
              ref={frontButton}
              type="button"
              className="mt-6 flex w-full items-center justify-between gap-4 border-t border-slate-200 pt-4 text-sm font-bold"
              style={{ color: accent }}
              aria-label={`Explore ${service.name}`}
              aria-expanded={flipped}
              aria-controls={panelId}
              onClick={() => flip(true, 'click')}
            >
              <span className="text-[11px] tracking-[0.18em] uppercase">Flip to explore</span>
              <span className="inline-flex size-8 items-center justify-center rounded-full" style={{ backgroundColor: `${accent}1a` }}>
                <RotateCcw size={15} strokeWidth={1.8} />
              </span>
            </button>
          </div>
        </div>

        <div
          id={panelId}
          className="treatment-back flex min-h-0 flex-col overflow-hidden rounded-[26px] border bg-white p-6 shadow-card"
          style={{ borderColor: `${accent}33` }}
          aria-hidden={!flipped}
          {...(!flipped ? { inert: true } : {})}
        >
          <div className="flex min-h-[29px] items-center justify-between gap-3">
            <span
              className="rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.14em] uppercase"
              style={{ color: accent, borderColor: `${accent}55` }}
            >
              {service.typeLabel}
            </span>
            <button type="button" className="inline-flex items-center gap-1 px-1 py-1 text-[11px] font-bold" style={{ color: accent }} onClick={() => flip(false, 'click')} aria-label={`Show ${service.name} overview`}>
              <ArrowLeft size={15} /> Back
            </button>
          </div>
          <h3 ref={backHeading} tabIndex={-1} className="mt-5 font-sans font-extrabold text-[27px] leading-tight font-semibold text-ink outline-none">
            {service.name}
          </h3>
          <p className="mt-3 text-[13.5px] leading-[1.85] text-slate-600">{service.backSummary}</p>
          <dl className="mt-6 grid grid-cols-3 gap-3 border-y border-slate-100 py-4">
            {service.metrics.map((metric) => (
              <div key={metric.label}>
                <dt className="text-[10px] font-semibold tracking-[0.12em] text-slate-500 uppercase">{metric.label}</dt>
                <dd className="mt-1 text-sm font-extrabold" style={{ color: accent }}>{metric.value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="What to discuss">
            {service.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-mint px-3 py-1 text-[11px] font-semibold text-teal-deep">{tag}</span>
            ))}
          </div>
          <p className="mt-5 text-[12px] leading-relaxed text-slate-500">Your dentist will confirm suitability and your individual care plan.</p>
          <button
            type="button"
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-bold text-white transition hover:brightness-110"
            style={{ backgroundColor: accent }}
            onClick={() => onExplore(service)}
            aria-label={`Learn about ${service.name}`}
          >
            Learn more <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </article>
  );
}
