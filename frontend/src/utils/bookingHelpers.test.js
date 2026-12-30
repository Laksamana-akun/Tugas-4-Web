import { describe, it, expect } from 'vitest';
import {
  calculateBookingTotal,
  filterCourtBookings,
  formatBookingDate,
} from './bookingHelpers.js';

describe('calculateBookingTotal', () => {
  it('menghitung total dengan diskon normal (happy path)', () => {
    const price = 150000;
    const hours = 2;
    const discount = 10;

    
    const result = calculateBookingTotal(price, hours, discount);

    
    expect(result).toBe(270000);
  });

  it('menangani durasi 0 sebagai edge case', () => {
    const result = calculateBookingTotal(150000, 0, 0);
    expect(result).toBe(0);
  });

  it('melempar error untuk durasi negatif atau diskon di luar rentang', () => {
    expect(() => calculateBookingTotal(150000, -1, 0)).toThrow(RangeError);
    expect(() => calculateBookingTotal(150000, 1, 150)).toThrow(RangeError);
  });
});

describe('filterCourtBookings', () => {
  const sample = [
    { id: 1, courtName: 'Court 1', playerName: 'Laksa', status: 'CONFIRMED' },
    { id: 2, courtName: 'Court 2', playerName: 'Budi', status: 'CANCELLED' },
  ];

  it('memfilter berdasarkan query dan status tanpa memutasi array asli', () => {
    const snapshot = structuredClone(sample);
    const result = filterCourtBookings(sample, { query: 'laksa', status: 'CONFIRMED' });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
    expect(sample).toEqual(snapshot);
  });

  it('mengembalikan array kosong jika tidak ada yang cocok', () => {
    const result = filterCourtBookings(sample, { query: 'tidak-ada', status: 'ALL' });
    expect(result).toEqual([]);
  });

  it('menangani input bookings non-array secara aman', () => {
    expect(filterCourtBookings(null, { query: 'a' })).toEqual([]);
  });
});

describe('formatBookingDate', () => {
  it('memformat ISO string valid', () => {
    const formatted = formatBookingDate('2026-12-01T10:00:00.000Z');
    expect(formatted).not.toBe('-');
  });

  it('mengembalikan fallback untuk string kosong', () => {
    expect(formatBookingDate('')).toBe('-');
  });

  it('mengembalikan fallback untuk tanggal tidak valid', () => {
    expect(formatBookingDate('bukan-tanggal')).toBe('-');
  });
});
