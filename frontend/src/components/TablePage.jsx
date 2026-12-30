import { useEffect, useMemo, useState } from 'react';
import { filterCourtBookings } from '../utils/bookingHelpers.js';

const PAGE_SIZE = 5;

export function TablePage({ bookings, items = [] }) {
  const sourceBookings = Array.isArray(bookings) ? bookings : items;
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

  const filteredBookings = useMemo(
    () =>
      filterCourtBookings(sourceBookings, {
        query: debouncedQuery,
        status: statusFilter,
      }),
    [sourceBookings, debouncedQuery, statusFilter]
  );

  const visibleBookings = filteredBookings.slice(0, visibleCount);
  const hasMore = visibleCount < filteredBookings.length;

  return (
    <div>
      <input
        type="text"
        value={searchInput}
        onChange={(e) => setSearchInput(e.target.value)}
        placeholder="Cari lapangan atau pemain..."
      />

      <select
        value={statusFilter}
        onChange={(e) => {
          setStatusFilter(e.target.value);
          setVisibleCount(PAGE_SIZE);
        }}
      >
        <option value="ALL">Semua Status</option>
        <option value="CONFIRMED">Confirmed</option>
        <option value="CANCELLED">Cancelled</option>
      </select>

      <ul>
        {visibleBookings.map((item) => (
          <li key={item.id ?? `${item.courtName}-${item.playerName}`}>
            {item.courtName} — {item.playerName} ({item.status})
          </li>
        ))}
      </ul>

      {hasMore && (
        <button
          type="button"
          onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
        >
          Load More
        </button>
      )}
    </div>
  );
}

export default TablePage;
