import React, { useState } from 'react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

export default function FormPage({ onAddData }) {
  const [formData, setFormData] = useState({
    name: '',
    category: 'Indoor',
    price: '',
  });

  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiMeta, setAiMeta] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');

  const handleGenerateDraft = async () => {
    const trimmedPrompt = aiPrompt.trim();
    if (!trimmedPrompt) {
      setAiError('Masukkan deskripsi lapangan terlebih dahulu.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setSubmitMessage('');
    setSubmitError('');

    try {
      const response = await fetch(`${API_BASE_URL}/ai/parse-booking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmedPrompt }),
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        const code = payload?.code ? ` [${payload.code}]` : '';
        setAiMeta(null);
        setAiError(
          (payload?.message || 'Gagal memproses draf AI.') + code,
        );
        return;
      }

      const draft = payload?.draft || {};
      const combinedText = [
        draft.notes || '',
        draft.courtName || '',
        trimmedPrompt,
      ]
        .join(' ')
        .toLowerCase();

      let detectedCategory = formData.category || 'Indoor';
      if (combinedText.includes('outdoor')) {
        detectedCategory = 'Outdoor';
      } else if (combinedText.includes('indoor')) {
        detectedCategory = 'Indoor';
      }

      const parsedPrice = Number(draft.pricePerHour);

      setFormData((prev) => ({
        name: draft.courtName ? String(draft.courtName) : prev.name,
        category: detectedCategory,
        price:
          Number.isFinite(parsedPrice) && parsedPrice > 0
            ? String(parsedPrice)
            : prev.price,
      }));

      setAiMeta({
        provider: payload?.provider || 'gemini',
        humanInTheLoop: Boolean(payload?.humanInTheLoop),
        notes: draft.notes ? String(draft.notes) : '',
      });
    } catch {
      setAiMeta(null);
      setAiError('Tidak dapat terhubung ke server AI backend.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleResetAi = () => {
    setAiPrompt('');
    setAiError('');
    setAiMeta(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitMessage('');
    setSubmitError('');

    const trimmedName = formData.name.trim();
    const numericPrice = Number(formData.price);

    if (!trimmedName) {
      setSubmitError('Nama lapangan harus diisi!');
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setSubmitError('Harga per jam harus berupa angka lebih dari 0!');
      return;
    }

    if (!onAddData) {
      return;
    }

    setSubmitting(true);
    try {
      await onAddData({
        ...formData,
        name: trimmedName,
        price: numericPrice,
      });
      setSubmitMessage('Data lapangan berhasil disimpan.');
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message
          ? err.message
          : 'Gagal menyimpan data lapangan.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isBusy = aiLoading || submitting;

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">
        Form Tambah Lapangan Baru
      </h1>

      {/* Panel AI Draft (Human-in-the-Loop) */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="ai-prompt"
            className="text-sm font-semibold text-blue-900"
          >
            Asisten AI (Draft Otomatis — Wajib Review)
          </label>
          {aiMeta?.humanInTheLoop && (
            <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded shrink-0">
              Human-in-the-Loop
            </span>
          )}
        </div>

        <textarea
          id="ai-prompt"
          rows={2}
          className="w-full rounded-md border border-blue-300 bg-white p-2 text-sm focus:ring-blue-500 focus:border-blue-500"
          placeholder="Contoh: Lapangan Padel B indoor harga 180000 per jam"
          value={aiPrompt}
          onChange={(e) => setAiPrompt(e.target.value)}
        />

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleGenerateDraft}
            disabled={isBusy}
            className="bg-slate-800 text-white text-sm py-2 px-4 rounded-md hover:bg-slate-900 disabled:opacity-50 transition"
          >
            {aiLoading ? 'Memproses...' : 'Generate Draft AI'}
          </button>

          {(aiMeta || aiError || aiPrompt) && (
            <button
              type="button"
              onClick={handleResetAi}
              disabled={isBusy}
              className="border border-slate-300 bg-white text-slate-700 text-sm py-2 px-3 rounded-md hover:bg-slate-100 disabled:opacity-50 transition"
            >
              Reset
            </button>
          )}
        </div>

        {aiMeta && (
          <div className="text-xs text-slate-700 bg-white/80 border border-blue-100 rounded p-2 break-words">
            <span className="font-semibold">Provider:</span> {aiMeta.provider}
            {aiMeta.notes ? ` • Catatan AI: ${aiMeta.notes}` : ''}
          </div>
        )}

        {aiError && (
          <div
            role="alert"
            className="rounded-md bg-red-100 border border-red-300 text-red-800 text-sm p-2.5 break-words"
          >
            {aiError}
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow p-6 rounded-lg border border-gray-200 space-y-4"
      >
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Nama Lapangan
          </label>
          <input
            type="text"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Contoh: Lapangan Padel D"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Kategori
          </label>
          <select
            className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
          >
            <option value="Indoor">Indoor</option>
            <option value="Outdoor">Outdoor</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Harga per Jam (Rp)
          </label>
          <input
            type="number"
            min="1"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500"
            value={formData.price}
            onChange={(e) =>
              setFormData({ ...formData, price: e.target.value })
            }
            placeholder="Contoh: 150000"
          />
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-md bg-red-100 border border-red-300 text-red-800 text-sm p-2.5 break-words"
          >
            {submitError}
          </div>
        )}

        {submitMessage && (
          <div className="rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800 text-sm p-2.5 break-words">
            {submitMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={isBusy}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 transition"
        >
          {submitting ? 'Menyimpan...' : 'Simpan Data'}
        </button>
      </form>
    </div>
  );
}
