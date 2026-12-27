import { auth, signOut } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import {
  tambahPenyakit,
  hapusPenyakit,
  tambahGejala,
  hapusGejala,
  simpanAturan,
  hapusAturan,
} from './actions';

export default async function AdminDashboardPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    redirect('/login');
  }

  const [daftarPenyakit, daftarGejala, daftarAturan, totalKonsultasi] =
    await Promise.all([
      prisma.penyakit.findMany({ orderBy: { kode: 'asc' } }),
      prisma.gejala.findMany({ orderBy: { kode: 'asc' } }),
      prisma.aturanDiagnosis.findMany({
        include: { penyakit: true, gejala: true },
        orderBy: [{ penyakitId: 'asc' }, { gejalaId: 'asc' }],
      }),
      prisma.riwayatKonsultasi.count(),
    ]);

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header Admin */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Dashboard Admin</h1>
            <p className="text-sm text-slate-500">
              Selamat datang, {session.user.name} ({session.user.email})
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-200 transition"
            >
              Beranda
            </Link>
            <Link
              href="/riwayat"
              className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-200 transition"
            >
              Semua Riwayat ({totalKonsultasi})
            </Link>
            <Link
              href="/diagnosis"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition"
            >
              Uji Diagnosis
            </Link>
            <form
              action={async () => {
                'use server';
                await signOut({ redirectTo: '/login' });
              }}
            >
              <button
                type="submit"
                className="px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 font-medium text-sm rounded-lg border border-red-200 transition"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>

        {/* Kartu Ringkasan */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Total Penyakit</p>
            <p className="text-3xl font-bold text-teal-600 mt-1">
              {daftarPenyakit.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Total Gejala</p>
            <p className="text-3xl font-bold text-teal-600 mt-1">
              {daftarGejala.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Aturan Bobot Pakar</p>
            <p className="text-3xl font-bold text-teal-600 mt-1">
              {daftarAturan.length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Riwayat Konsultasi</p>
            <p className="text-3xl font-bold text-teal-600 mt-1">
              {totalKonsultasi}
            </p>
          </div>
        </div>

        {/* Bagian 1: Kelola Data Penyakit */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <h2 className="text-lg font-bold text-slate-800">1. Master Data Penyakit</h2>

          <form action={tambahPenyakit} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <input
              name="kode"
              required
              placeholder="Kode (mis. P04)"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
            />
            <input
              name="nama"
              required
              placeholder="Nama Penyakit"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
            />
            <input
              name="deskripsi"
              required
              placeholder="Deskripsi singkat penyakit"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
            />
            <div className="flex gap-2">
              <input
                name="solusiAwal"
                required
                placeholder="Saran penanganan awal"
                className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg shrink-0"
              >
                + Tambah
              </button>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3">Nama Penyakit</th>
                  <th className="py-2.5 px-3">Deskripsi & Solusi Awal</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftarPenyakit.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 px-3 font-semibold text-teal-700">{p.kode}</td>
                    <td className="py-3 px-3 font-medium text-slate-800">{p.nama}</td>
                    <td className="py-3 px-3 text-slate-600">
                      <p>{p.deskripsi}</p>
                      <p className="text-xs text-slate-500 mt-1">
                        <strong>Solusi:</strong> {p.solusiAwal}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <form action={hapusPenyakit}>
                        <input type="hidden" name="id" value={p.id} />
                        <button
                          type="submit"
                          className="text-xs px-2.5 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded border border-red-200"
                        >
                          Hapus
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bagian 2: Kelola Data Gejala */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <h2 className="text-lg font-bold text-slate-800">2. Master Data Gejala</h2>

          <form action={tambahGejala} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <input
              name="kode"
              required
              placeholder="Kode (mis. G09)"
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
            />
            <input
              name="nama"
              required
              placeholder="Nama Gejala Klinis"
              className="md:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
            />
            <div className="flex gap-2">
              <input
                name="bagianTulang"
                required
                placeholder="Bagian (mis. Lutut)"
                className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg shrink-0"
              >
                + Tambah
              </button>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3">Gejala</th>
                  <th className="py-2.5 px-3">Bagian Tulang</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftarGejala.map((g) => (
                  <tr key={g.id}>
                    <td className="py-3 px-3 font-semibold text-teal-700">{g.kode}</td>
                    <td className="py-3 px-3 text-slate-800">{g.nama}</td>
                    <td className="py-3 px-3 text-slate-600">{g.bagianTulang}</td>
                    <td className="py-3 px-3 text-right">
                      <form action={hapusGejala}>
                        <input type="hidden" name="id" value={g.id} />
                        <button
                          type="submit"
                          className="text-xs px-2.5 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded border border-red-200"
                        >
                          Hapus
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bagian 3: Kelola Aturan & Bobot Pakar (Certainty Factor) */}
        <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
          <h2 className="text-lg font-bold text-slate-800">
            3. Basis Pengetahuan & Bobot Pakar (0.1 – 1.0)
          </h2>

          <form action={simpanAturan} className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <select
              name="penyakitId"
              required
              className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
            >
              <option value="">-- Pilih Penyakit --</option>
              {daftarPenyakit.map((p) => (
                <option key={p.id} value={p.id}>
                  [{p.kode}] {p.nama}
                </option>
              ))}
            </select>

            <select
              name="gejalaId"
              required
              className="md:col-span-2 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
            >
              <option value="">-- Pilih Gejala --</option>
              {daftarGejala.map((g) => (
                <option key={g.id} value={g.id}>
                  [{g.kode}] {g.nama}
                </option>
              ))}
            </select>

            <div className="flex gap-2">
              <input
                name="bobotPakar"
                type="number"
                step="0.05"
                min="0.1"
                max="1"
                required
                placeholder="Bobot (0.1 - 1.0)"
                className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-800"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg shrink-0"
              >
                Simpan
              </button>
            </div>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 px-3">Penyakit</th>
                  <th className="py-2.5 px-3">Gejala Terkait</th>
                  <th className="py-2.5 px-3">Bobot CF Pakar</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {daftarAturan.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 px-3 font-medium text-slate-800">
                      [{a.penyakit.kode}] {a.penyakit.nama}
                    </td>
                    <td className="py-3 px-3 text-slate-700">
                      [{a.gejala.kode}] {a.gejala.nama}
                    </td>
                    <td className="py-3 px-3 font-bold text-teal-700">
                      {a.bobotPakar}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <form action={hapusAturan}>
                        <input type="hidden" name="id" value={a.id} />
                        <button
                          type="submit"
                          className="text-xs px-2.5 py-1 bg-red-50 text-red-600 hover:bg-red-100 rounded border border-red-200"
                        >
                          Hapus
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}