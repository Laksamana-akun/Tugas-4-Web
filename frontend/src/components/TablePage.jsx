import { useEffect, useMemo, useState } from 'react';
import { filterCourtBookings } from '../utils/bookingHelpers.js';

const PAGE_SIZE = 5;

export function TablePage({ bookings, items = [] }) {
  const sourceBookings = useMemo(() => {
    const raw = Array.isArray(bookings) ? bookings : items;
    return raw.map((row) => ({
      ...row,
      courtName: row.courtName ?? row.name ?? '-',
      playerName: row.playerName ?? row.category ?? '-',
      status: row.status ?? 'Tersedia',
    }));
  }, [bookings, items]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
      setVisibleCount(PAGE_SIZE);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const filteredBookings = useMemo(() => {
    const base = filterCourtBookings(sourceBookings, {
      query: debouncedQuery,
      status: 'ALL',
    });

    if (statusFilter === 'ALL') {
      return base;
    }

    return base.filter(
      (item) => String(item.status).toLowerCase() === statusFilter.toLowerCase()
    );
  }, [sourceBookings, debouncedQuery, statusFilter]);

  const visibleBookings = filteredBookings.slice(0, visibleCount);
  const hasMore = visibleCount < filteredBookings.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Cari lapangan atau pemain..."
          className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white"
        />

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setVisibleCount(PAGE_SIZE);
          }}
          className="border border-gray-300 rounded-md px-3 py-2 text-sm bg-white"
        >
          <option value="ALL">Semua Status</option>
          <option value="Tersedia">Tersedia</option>
          <option value="Disewa">Disewa</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {visibleBookings.length === 0 ? (
        <p className="text-sm text-gray-500 bg-white border border-gray-200 rounded-md p-4">
          Tidak ada data lapangan yang cocok.
        </p>
      ) : (
        <ul className="bg-white border border-gray-200 rounded-md divide-y divide-gray-200">
          {visibleBookings.map((item) => (
            <li
              key={item.id ?? `${item.courtName}-${item.playerName}`}
              className="p-3 text-sm flex items-center justify-between gap-2"
            >
              <span>
                <strong>{item.courtName}</strong> — {item.playerName}
                {item.price ? ` (Rp ${Number(item.price).toLocaleString('id-ID')}/jam)` : ''}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                {item.status}
              </span>
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <button
          type="button"
          onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
          className="bg-slate-800 text-white text-sm px-4 py-2 rounded-md hover:bg-slate-900"
        >
          Load More
        </button>
      )}
    </div>
  );
}

export default TablePage;
