import { clinic, hoursForDay, services } from '../data/clinic.js';

export interface TimeSlot {
  value: string;
  label: string;
  start: number;
  end: number;
}

const slots: TimeSlot[] = [
  { value: 'morning', label: '10:00 AM – 12:00 PM', start: 600, end: 720 },
  { value: 'midday', label: '12:00 PM – 2:00 PM', start: 720, end: 840 },
  { value: 'afternoon', label: '2:00 PM – 5:00 PM', start: 840, end: 1020 },
  { value: 'evening', label: '5:00 PM – 9:00 PM', start: 1020, end: 1260 },
];

export const appointmentTreatments: string[] = ['General consultation', ...services.map((service) => service.name), 'Other dental concern'];

export interface IndiaClock {
  date: string;
  weekday: string;
  minutes: number;
  dayOfWeek: number;
}

export function indiaClock(now: Date = new Date()): IndiaClock {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(now).map(({ type, value }) => [type, value]),
  ) as Record<string, string>;
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    weekday: parts.weekday,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
    dayOfWeek: new Date(`${parts.year}-${parts.month}-${parts.day}T12:00:00+05:30`).getUTCDay(),
  };
}

export function maxAppointmentDate(now: Date = new Date()): string {
  return indiaClock(new Date(now.getTime() + 90 * 86400000)).date;
}

export function isSunday(date: string): boolean {
  return Boolean(date) && new Date(`${date}T12:00:00+05:30`).getUTCDay() === 0;
}

export function availableSlots(date: string, now: Date = new Date()): TimeSlot[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const today = indiaClock(now);
  if (date < today.date || date > maxAppointmentDate(now)) return [];
  const dayHours = hoursForDay(new Date(`${date}T12:00:00+05:30`).getUTCDay());
  if (!dayHours) return [];
  // A window is only bookable while it has not started yet, and only if it
  // ends by the day's closing time (Sunday ends at 2 PM).
  return slots.filter(
    (slot) => slot.end <= dayHours.closes && (date !== today.date || slot.start > today.minutes),
  );
}

/** Normalises Indian mobile numbers, accepting +91 / 91 / 0 trunk prefixes. */
export function normalisePhone(raw: string): string {
  if (!raw || !/^[+\d\s()-]+$/.test(raw)) return '';
  let digits = raw.replace(/\D/g, '');
  if (digits.length === 13 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : '';
}

export interface RequestValues {
  name?: string;
  phone?: string;
  date?: string;
  time?: string;
  treatment?: string;
}

export type RequestErrors = Partial<Record<'name' | 'phone' | 'date' | 'time' | 'treatment', string>>;

export function validateRequest(values: RequestValues, now: Date = new Date()): RequestErrors {
  const errors: RequestErrors = {};
  const name = String(values.name ?? '').trim();
  if (name.length < 2 || name.length > 80) errors.name = 'Please enter your full name (2–80 characters).';
  if (!normalisePhone(String(values.phone ?? ''))) errors.phone = 'Please enter a valid 10-digit Indian mobile number.';
  const date = String(values.date ?? '');
  const today = indiaClock(now).date;
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date)
    && !Number.isNaN(Date.parse(`${date}T12:00:00+05:30`))
    && indiaClock(new Date(`${date}T12:00:00+05:30`)).date === date;
  if (!validDate) errors.date = 'Please choose a valid preferred date.';
  else if (date < today) errors.date = 'Please choose today or a future date.';
  else if (date > maxAppointmentDate(now)) errors.date = 'Please choose a date within the next 90 days.';
  if (!appointmentTreatments.includes(String(values.treatment ?? ''))) errors.treatment = 'Please choose a treatment or general consultation.';
  if (!availableSlots(date, now).some((slot) => slot.value === values.time)) {
    errors.time = 'Please choose an available time window for this date.';
  }
  return errors;
}

export function formatAppointmentDate(date: string): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  }).format(new Date(`${date}T12:00:00+05:30`));
}

export function appointmentMessage(values: RequestValues): string {
  const slot = slots.find((item) => item.value === values.time);
  return [
    `Hello ${clinic.name}, I would like to request an appointment.`,
    '',
    `Name: ${String(values.name ?? '').trim()}`,
    `Mobile: +91 ${normalisePhone(String(values.phone ?? ''))}`,
    `Enquiry: ${values.treatment ?? ''}`,
    `Preferred date: ${formatAppointmentDate(String(values.date ?? ''))}`,
    `Preferred time: ${slot?.label || ''} (IST)`,
    '',
    'Please confirm availability, the appointment time, and consultation fees. Thank you!',
  ].join('\n');
}

export function appointmentUrl(values: RequestValues): string {
  return `${clinic.whatsapp}?text=${encodeURIComponent(appointmentMessage(values))}`;
}
