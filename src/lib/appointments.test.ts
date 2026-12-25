import { describe, expect, it } from 'vitest';
import {
  availableSlots,
  indiaClock,
  isSunday,
  maxAppointmentDate,
  normalisePhone,
  validateRequest,
} from './appointments.js';

const mondayMorning = new Date('2026-11-23T04:00:00Z'); // 09:30 IST, Monday
const sundayMorning = new Date('2026-11-22T04:00:00Z'); // 09:30 IST, Sunday

describe('indiaClock', () => {
  it('converts to Asia/Kolkata', () => {
    const clock = indiaClock(mondayMorning);
    expect(clock.date).toBe('2026-11-23');
    expect(clock.minutes).toBe(570);
    expect(clock.weekday).toBe('Mon');
    expect(clock.dayOfWeek).toBe(1);
  });
});

describe('normalisePhone', () => {
  it('accepts plain, +91, 91 and 0-prefixed numbers', () => {
    expect(normalisePhone('98765 43210')).toBe('9876543210');
    expect(normalisePhone('+91 98765 43210')).toBe('9876543210');
    expect(normalisePhone('91 98765 43210')).toBe('9876543210');
    expect(normalisePhone('09876543210')).toBe('9876543210');
    expect(normalisePhone('+91 09876543210')).toBe('9876543210');
    expect(normalisePhone('+91 (987) 654-3210')).toBe('9876543210');
  });

  it('rejects short, landline-style and non-numeric input', () => {
    expect(normalisePhone('12345')).toBe('');
    expect(normalisePhone('0000000000')).toBe('');
    expect(normalisePhone('abc9876543210')).toBe('');
    expect(normalisePhone('')).toBe('');
  });
});

describe('availableSlots', () => {
  it('offers all four windows on a weekday morning', () => {
    expect(availableSlots('2026-11-23', mondayMorning).map((s) => s.value)).toEqual([
      'morning', 'midday', 'afternoon', 'evening',
    ]);
  });

  it('offers only morning and midday on Sunday', () => {
    expect(availableSlots('2026-11-22', sundayMorning).map((s) => s.value)).toEqual(['morning', 'midday']);
  });

  it('does not offer a window that has already started', () => {
    const at1159 = new Date('2026-11-23T06:29:00Z'); // 11:59 IST
    expect(availableSlots('2026-11-23', at1159).map((s) => s.value)).toEqual([
      'midday', 'afternoon', 'evening',
    ]);
  });

  it('returns nothing for past dates, beyond the 90-day horizon, or after close', () => {
    expect(availableSlots('2026-11-22', mondayMorning)).toEqual([]);
    expect(availableSlots('2027-02-22', mondayMorning)).toEqual([]);
    expect(availableSlots('2026-11-23', new Date('2026-11-23T16:00:00Z'))).toEqual([]); // 21:30 IST
    expect(availableSlots('not-a-date', mondayMorning)).toEqual([]);
  });
});

describe('isSunday / maxAppointmentDate', () => {
  it('detects Sundays in IST', () => {
    expect(isSunday('2026-11-22')).toBe(true);
    expect(isSunday('2026-11-23')).toBe(false);
  });
  it('caps booking at 90 days ahead', () => {
    expect(maxAppointmentDate(mondayMorning)).toBe('2027-02-21');
  });
});

describe('validateRequest', () => {
  const valid = { name: 'Demo Patient', phone: '9876543210', date: '2026-11-23', time: 'morning', treatment: 'General consultation' };

  it('accepts a valid request', () => {
    expect(validateRequest(valid, mondayMorning)).toEqual({});
  });

  it('reports every field for an empty request without throwing', () => {
    expect(Object.keys(validateRequest({}, mondayMorning)).sort()).toEqual([
      'date', 'name', 'phone', 'time', 'treatment',
    ]);
  });

  it('rejects impossible calendar dates and expired windows', () => {
    expect(validateRequest({ ...valid, date: '2026-11-31', time: 'morning' }, mondayMorning).date).toBeTruthy();
    expect(validateRequest({ ...valid, date: '2026-11-23', time: 'evening' }, new Date('2026-11-23T16:00:00Z')).time).toBeTruthy();
  });

  it('rejects 0-prefixed-but-invalid and unknown treatments', () => {
    expect(validateRequest({ ...valid, phone: '01234567890' }, mondayMorning).phone).toBeTruthy();
    expect(validateRequest({ ...valid, treatment: 'Fake treatment' }, mondayMorning).treatment).toBeTruthy();
  });
});
