'use client';

import { useState } from 'react';
import Link from 'next/link';

type Gejala = {
  id: number;
  kode: string;
  nama: string;
  bagianTulang: string;
};

export default function FormDiagnosis({
  daftarGejala,
  defaultNama,
}: {
  daftarGejala: Gejala[];
  defaultNama: string;
}) {
  const [namaPasien, setNamaPasien] = useState(defaultNama);
  const [usia, setUsia] = useState('');
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasil, setHasil] = useState<any>(null);

  const toggleGejala = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setError('Pilih minimal satu gejala terlebih dahulu.');
      return;
    }

    setLoading(true);
    setError('');

    const res = await fetch('/api/diagnosis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        namaPasien,
        usia: usia ? Number(usia) : null,
        gejalaIds: selectedIds,
      }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || 'Terjadi kesalahan saat menghitung diagnosis.');
      return;
    }

    setHasil(data);
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5"
      >
        {error && (
          <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-200">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nama Pasien
            </label>
            <input
              type="text"
              required
              value={namaPasien}
              onChange={(e) => setNamaPasien(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Usia (Tahun)
            </label>
            <input
              type="number"
              min={1}
              max={120}
              value={usia}
              onChange={(e) => setUsia(e.target.value)}
              placeholder="Opsional"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Pilih Gejala yang Dialami ({selectedIds.length} dipilih)
          </label>
          <div className="space-y-2.5">
            {daftarGejala.map((g) => {
              const checked = selectedIds.includes(g.id);
              return (
                <label
                  key={g.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                    checked
                      ? 'bg-teal-50 border-teal-500'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleGejala(g.id)}
                    className="mt-1 h-4 w-4 text-teal-600 rounded border-slate-300"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-slate-800 text-sm">
                        [{g.kode}] {g.nama}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {g.bagianTulang}
                      </span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              ← Beranda
            </Link>
            <Link
              href="/riwayat"
              className="text-sm text-teal-600 hover:text-teal-700 font-medium"
            >
              Riwayat Konsultasi
            </Link>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-lg transition disabled:opacity-50"
          >
            {loading ? 'Menganalisis...' : 'Proses Diagnosis'}
          </button>
        </div>
      </form>

      {hasil && (
        <div className="bg-white p-6 rounded-2xl border border-teal-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Hasil Analisis Sistem Pakar</h2>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition print:hidden"
            >
              Cetak Hasil
            </button>
          </div>

          {hasil.hasilUtama ? (
            <>
              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200">
                <p className="text-xs uppercase tracking-wide text-teal-700 font-semibold">
                  Kemungkinan Tertinggi
                </p>
                <div className="flex items-baseline justify-between mt-1">
                  <h3 className="text-xl font-bold text-slate-900">
                    {hasil.hasilUtama.penyakit.nama}
                  </h3>
                  <span className="text-2xl font-extrabold text-teal-600">
                    {hasil.hasilUtama.persentase}%
                  </span>
                </div>
                <p className="text-sm text-slate-700 mt-2">
                  {hasil.hasilUtama.penyakit.deskripsi}
                </p>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-800 mb-1">
                  Saran Penanganan Awal:
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {hasil.hasilUtama.penyakit.solusiAwal}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-600">
              Kombinasi gejala yang dipilih belum mengarah secara spesifik ke salah satu penyakit dalam basis pengetahuan.
            </p>
          )}

          <div className="pt-3 border-t border-slate-100 flex justify-end print:hidden">
            <Link
              href="/riwayat"
              className="text-sm font-medium text-teal-600 hover:text-teal-700 hover:underline"
            >
              Lihat Semua Riwayat Konsultasi →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}