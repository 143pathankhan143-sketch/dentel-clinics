import { useEffect, useId, useRef, useState } from 'react';
import { ArrowRight, CalendarDays, Check, CheckCircle2, ChevronDown, Copy, Phone, ShieldCheck } from 'lucide-react';
import { clinic } from '../data/clinic.js';
import {
  appointmentMessage,
  appointmentTreatments,
  appointmentUrl,
  availableSlots,
  formatAppointmentDate,
  indiaClock,
  isSunday,
  maxAppointmentDate,
  validateRequest,
  type RequestErrors,
} from '../lib/appointments.js';
import { WhatsAppMark } from './Icons.js';

interface AppointmentFormProps {
  initialTreatment?: string;
  compact?: boolean;
}

const inputClass =
  'w-full rounded-2xl border border-slate-300 bg-white px-4 py-3.5 text-[15px] text-ink transition placeholder:text-slate-400 focus:border-teal-bright focus:ring-4 focus:ring-teal-bright/15 focus:outline-none';

export default function AppointmentForm({ initialTreatment = 'General consultation', compact = false }: AppointmentFormProps) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const readyRef = useRef<HTMLHeadingElement>(null);
  const [values, setValues] = useState({ name: '', phone: '', date: '', time: '', treatment: initialTreatment });
  const [errors, setErrors] = useState<RequestErrors>({});
  const [ready, setReady] = useState(false);
  const [copyStatus, setCopyStatus] = useState('');
  const [clock, setClock] = useState(() => new Date());
  const dateSlots = availableSlots(values.date, clock);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (ready) readyRef.current?.focus();
  }, [ready]);

  function change(event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value, ...(name === 'date' ? { time: '' } : {}) }));
    setErrors((previous) => ({ ...previous, [name]: '', ...(name === 'date' ? { time: '' } : {}) }));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const nextErrors = validateRequest(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(nextErrors)[0];
      window.requestAnimationFrame(() => {
        const target = formRef.current?.elements.namedItem(first);
        if (target instanceof HTMLElement) target.focus();
      });
      return;
    }
    setReady(true);
  }

  async function copyRequest() {
    try {
      if (!navigator.clipboard) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(appointmentMessage(values));
      setCopyStatus('Request copied. You can paste it into your message to the clinic.');
    } catch {
      setCopyStatus('Copy is unavailable in this browser. Please use the WhatsApp button or call the clinic.');
    }
  }

  const fieldProps = (name: keyof typeof values) => ({
    id: `${id}-${name}`,
    name,
    value: values[name],
    onChange: change,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${id}-${name}-error` : undefined,
  });

  const fieldError = (name: keyof typeof values) => errors[name] ? (
    <span className="field-error mt-2 block text-[13px] font-semibold text-red-600" id={`${id}-${name}-error`}>{errors[name]}</span>
  ) : null;

  if (ready) {
    return (
      <div className="appointment-ready rounded-[28px] bg-mint p-6 sm:p-8">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-teal-deep text-white"><CheckCircle2 size={26} strokeWidth={1.7} /></span>
        <span className="mt-5 block text-[11px] font-extrabold tracking-[0.2em] text-teal-deep uppercase">Your request is ready</span>
        <h3 ref={readyRef} tabIndex={-1} className="mt-2 font-sans font-extrabold text-[32px] leading-tight font-semibold text-ink outline-none">
          One last step.<br />Let’s get in touch.
        </h3>
        <p className="mt-3 text-[15px] leading-relaxed text-slate-600">Send your request to the clinic on WhatsApp. <strong className="text-ink">This is not a confirmed booking.</strong></p>
        <dl className="mt-6 divide-y divide-teal-deep/10 rounded-2xl border border-teal-deep/15 bg-white px-5">
          <div className="flex items-center justify-between gap-4 py-3"><dt className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Name</dt><dd className="text-sm font-bold text-ink">{values.name.trim()}</dd></div>
          <div className="flex items-center justify-between gap-4 py-3"><dt className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Enquiry</dt><dd className="text-right text-sm font-bold text-ink">{values.treatment}</dd></div>
          <div className="flex items-center justify-between gap-4 py-3"><dt className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Preferred date</dt><dd className="text-sm font-bold text-ink">{formatAppointmentDate(values.date)}</dd></div>
          <div className="flex items-center justify-between gap-4 py-3"><dt className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">Time · IST</dt><dd className="text-sm font-bold text-ink">{dateSlots.find((slot) => slot.value === values.time)?.label || 'Please reconfirm with the clinic'}</dd></div>
        </dl>
        <a className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#22c55e] px-6 py-4 text-[15px] font-bold text-white shadow-card transition hover:brightness-105" href={appointmentUrl(values)} target="_blank" rel="noopener noreferrer">
          <WhatsAppMark className="size-5" /> Send request on WhatsApp <ArrowRight size={17} />
        </a>
        <p className="mt-4 flex items-center justify-center gap-2 text-center text-[13px] font-semibold text-slate-600"><ShieldCheck size={15} className="shrink-0 text-teal-deep" /> Your visit is confirmed only after the clinic responds.</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <button type="button" className="text-sm font-bold text-teal-deep underline-offset-4 hover:underline" onClick={() => { setReady(false); setCopyStatus(''); }}>Edit request</button>
          <button type="button" className="inline-flex items-center gap-2 text-sm font-bold text-teal-deep underline-offset-4 hover:underline" onClick={copyRequest}><Copy size={14} /> Copy request</button>
        </div>
        <p className="copy-status mt-3 min-h-5 text-center text-[13px] text-slate-600" role="status">{copyStatus}</p>
        <a className="mt-3 flex items-center justify-center gap-2 text-sm font-bold text-ink" href={clinic.phoneHref}><Phone size={14} /> Prefer to call? {clinic.phone}</a>
      </div>
    );
  }

  return (
    <form className={`appointment-form ${compact ? 'appointment-form-compact' : ''}`} onSubmit={submit} noValidate ref={formRef}>
      <div className="flex items-center gap-4">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-mint text-teal-deep"><CalendarDays size={23} strokeWidth={1.6} /></span>
        <div>
          <h3 className="font-sans font-extrabold text-[28px] leading-tight font-semibold text-ink">Let’s plan your visit.</h3>
          <p className="text-sm text-slate-500">A little time for a healthier smile.</p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="form-field">
          <label htmlFor={`${id}-name`} className="mb-2 block text-[13px] font-bold text-ink">Your name <span className="text-coral">*</span></label>
          <input {...fieldProps('name')} type="text" autoComplete="name" placeholder="Full name" maxLength={80} required className={inputClass} />
          {fieldError('name')}
        </div>
        <div className="form-field">
          <label htmlFor={`${id}-phone`} className="mb-2 block text-[13px] font-bold text-ink">Mobile number <span className="text-coral">*</span></label>
          <div className="phone-input flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-4 transition focus-within:border-teal-bright focus-within:ring-4 focus-within:ring-teal-bright/15">
            <span className="text-[15px] font-bold text-slate-500">+91</span>
            <input {...fieldProps('phone')} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="Your mobile number" maxLength={18} required className="w-full border-0 bg-transparent py-3.5 text-[15px] text-ink focus:outline-none" />
          </div>
          {fieldError('phone')}
        </div>
        <div className="form-field sm:col-span-2">
          <label htmlFor={`${id}-treatment`} className="mb-2 block text-[13px] font-bold text-ink">What can we help you with? <span className="text-coral">*</span></label>
          <div className="select-wrap relative">
            <select {...fieldProps('treatment')} required className={`${inputClass} appearance-none pr-12`}>
              {appointmentTreatments.map((treatment) => <option key={treatment}>{treatment}</option>)}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-slate-500" />
          </div>
          {fieldError('treatment')}
        </div>
        <div className="form-field">
          <label htmlFor={`${id}-date`} className="mb-2 block text-[13px] font-bold text-ink">Preferred date <span className="text-coral">*</span></label>
          <input {...fieldProps('date')} type="date" min={indiaClock(clock).date} max={maxAppointmentDate(clock)} required className={inputClass} />
          {fieldError('date')}
        </div>
        <div className="form-field">
          <label htmlFor={`${id}-time`} className="mb-2 block text-[13px] font-bold text-ink">Preferred time <span className="text-coral">*</span></label>
          <div className="select-wrap relative">
            <select {...fieldProps('time')} disabled={!values.date || !dateSlots.length} required className={`${inputClass} appearance-none pr-12 disabled:bg-slate-100 disabled:text-slate-400`}>
              <option value="">{values.date ? 'Choose a time' : 'Choose a date first'}</option>
              {dateSlots.map((slot) => <option value={slot.value} key={slot.value}>{slot.label}</option>)}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-slate-500" />
          </div>
          {fieldError('time')}
        </div>
      </div>
      {values.date && isSunday(values.date) && <p className="schedule-note mt-4 flex items-center gap-2 rounded-2xl bg-mint px-4 py-3 text-sm font-semibold text-teal-deep"><Check size={15} /> Sunday visits: 10:00 AM – 2:00 PM.</p>}
      {values.date && !dateSlots.length && <p className="schedule-note schedule-note-alert mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-800">No time windows are available for this date. Please choose a future date.</p>}
      <button className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-teal-deep px-6 py-4 text-[15px] font-bold text-white shadow-glow transition hover:bg-teal-bright" type="submit">Prepare appointment request <ArrowRight size={18} /></button>
      <p className="form-privacy mt-4 flex items-start gap-2 text-[13px] leading-relaxed text-slate-500"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-teal-deep" /><span>Nothing is sent automatically. You’ll review your request, then send it on WhatsApp. The clinic will confirm availability.</span></p>
    </form>
  );
}
