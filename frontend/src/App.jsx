import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import TablePage from './components/TablePage';
import FormPage from './components/FormPage';
import ApiDataPage from './components/ApiDataPage';
import Footer from './components/Footer';

const DEFAULT_DATA = [
  { id: 1, name: 'Lapangan Padel A', category: 'Indoor', status: 'Tersedia' },
  { id: 2, name: 'Lapangan Padel B', category: 'Outdoor', status: 'Disewa' },
  { id: 3, name: 'Lapangan Padel C', category: 'Indoor', status: 'Tersedia' },
];

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');

  const [dataTable, setDataTable] = useState(() => {
    try {
      const savedData = localStorage.getItem('padel_data');
      if (savedData) {
        const parsed = JSON.parse(savedData);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      
    }
    return DEFAULT_DATA;
  });

  useEffect(() => {
    try {
      localStorage.setItem('padel_data', JSON.stringify(dataTable));
    } catch {
     
    }
  }, [dataTable]);

  const handleAddData = (newData) => {
    const newEntry = {
      id: Date.now(),
      name: newData.name,
      category: newData.category,
      price: newData.price,
      status: 'Tersedia',
    };
    setDataTable((prev) => [...prev, newEntry]);
    setActivePage('table');
  };

  const mappedBookings = dataTable.map((row) => ({
    id: row.id,
    courtName: row.courtName ?? row.name ?? '-',
    playerName: row.playerName ?? row.category ?? '-',
    price: row.price,
    status: row.status ?? 'Tersedia',
  }));

  return (
    <div className="min-h-screen bg-gray-100 font-sans flex flex-col justify-between">
      <Navbar setActivePage={setActivePage} />

      <main className="max-w-7xl mx-auto py-6 px-4 flex-grow w-full">
        {activePage === 'dashboard' && <Dashboard />}
        {activePage === 'table' && <TablePage bookings={mappedBookings} />}
        {activePage === 'form' && <FormPage onAddData={handleAddData} />}
        {activePage === 'api' && <ApiDataPage />}
      </main>

      <Footer />
    </div>
  );
}
