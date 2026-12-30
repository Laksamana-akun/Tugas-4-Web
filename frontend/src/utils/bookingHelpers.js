export function calculateBookingTotal(pricePerHour, durationHours, discountPercent = 0) {
  if (
    typeof pricePerHour !== 'number' ||
    typeof durationHours !== 'number' ||
    typeof discountPercent !== 'number' ||
    Number.isNaN(pricePerHour) ||
    Number.isNaN(durationHours) ||
    Number.isNaN(discountPercent)
  ) {
    throw new TypeError('Harga, durasi, dan diskon harus berupa angka valid');
  }
  if (pricePerHour < 0 || durationHours < 0) {
    throw new RangeError('Harga dan durasi tidak boleh negatif');
  }
  if (discountPercent < 0 || discountPercent > 100) {
    throw new RangeError('Diskon harus berada di rentang 0 sampai 100');
  }

  const subtotal = pricePerHour * durationHours;
  const total = subtotal * (1 - discountPercent / 100);
  return Math.round(total * 100) / 100;
}

export function filterCourtBookings(bookings, { query = '', status = 'ALL' } = {}) {
  if (!Array.isArray(bookings)) return [];

  const normalizedQuery = String(query).trim().toLowerCase();
  const normalizedStatus = String(status).trim().toUpperCase();

  return bookings.filter((item) => {
    const matchesStatus =
      normalizedStatus === 'ALL' ||
      String(item?.status ?? '').toUpperCase() === normalizedStatus;

    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;

    const court = String(item?.courtName ?? '').toLowerCase();
    const player = String(item?.playerName ?? '').toLowerCase();
    return court.includes(normalizedQuery) || player.includes(normalizedQuery);
  });
}

export function formatBookingDate(isoString, locale = 'id-ID') {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '-';

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
