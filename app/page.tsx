import Link from 'next/link';
import { auth, signOut } from '@/auth';
import { prisma } from '@/lib/prisma';

export default async function HomePage() {
  const session = await auth();
  const daftarPenyakit = await prisma.penyakit.findMany({
    orderBy: { kode: 'asc' },
  });

  const isLoggedIn = !!session?.user;
  const isAdmin = session?.user?.role === 'ADMIN';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="font-bold text-lg text-teal-700 tracking-tight">
            OsteoCare<span className="text-slate-800 font-semibold"> Expert</span>
          </Link>

          <nav className="flex items-center gap-3">
            {isLoggedIn ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-teal-50 text-teal-800 text-xs font-medium border border-teal-200">
                  <span className="w-2 h-2 rounded-full bg-teal-600" />
                  Halo, {session.user.name}
                </span>

                <Link
                  href="/riwayat"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-teal-700 transition"
                >
                  {isAdmin ? 'Semua Riwayat' : 'Riwayat Saya'}
                </Link>

                {!isAdmin && (
                  <Link
                    href="/diagnosis"
                    className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition"
                  >
                    Mulai Diagnosis
                  </Link>
                )}

                <form
                  action={async () => {
                    'use server';
                    await signOut({ redirectTo: '/login' });
                  }}
                >
                  <button
                    type="submit"
                    className="px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    Keluar
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-teal-700 transition"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition"
                >
                  Daftar Akun
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-6 py-16 md:py-20 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-semibold border border-teal-200 mb-4">
            Metode Certainty Factor (CF)
          </span>
          <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-3xl mx-auto">
            Sistem Pakar Deteksi Dini Penyakit Tulang & Persendian
          </h1>
          <p className="mt-4 text-base md:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Lakukan skrining mandiri berdasarkan gejala klinis yang Anda rasakan untuk mengetahui
            tingkat kemungkinan gangguan tulang beserta rekomendasi penanganan awalnya.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={isLoggedIn ? '/diagnosis' : '/login'}
              className="px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl shadow-sm transition"
            >
              {isLoggedIn ? 'Lanjut ke Form Diagnosis' : 'Konsultasi Sekarang'}
            </Link>
            {isLoggedIn ? (
              <Link
                href="/riwayat"
                className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl border border-slate-300 transition"
              >
                {isAdmin ? 'Lihat Semua Riwayat' : 'Lihat Riwayat Saya'}
              </Link>
            ) : (
              <Link
                href="/register"
                className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-xl border border-slate-300 transition"
              >
                Buat Akun Pasien
              </Link>
            )}
          </div>
        </section>

        {/* Cara Kerja Singkat */}
        <section className="bg-white border-y border-slate-200 py-14">
          <div className="max-w-5xl mx-auto px-6">
            <h2 className="text-xl font-bold text-slate-800 text-center mb-8">
              Alur Diagnosis Mandiri
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-8 h-8 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-sm mb-3">
                  1
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">Masuk / Daftar Akun</h3>
                <p className="text-sm text-slate-600">
                  Gunakan akun pasien agar setiap hasil pemeriksaan tersimpan aman ke riwayat pribadi Anda.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-8 h-8 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-sm mb-3">
                  2
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">Pilih Gejala Klinis</h3>
                <p className="text-sm text-slate-600">
                  Centang seluruh keluhan tulang atau sendi yang sedang Anda alami sesuai kondisi aktual.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="w-8 h-8 rounded-lg bg-teal-600 text-white font-bold flex items-center justify-center text-sm mb-3">
                  3
                </div>
                <h3 className="font-semibold text-slate-800 mb-1">Hasil & Riwayat</h3>
                <p className="text-sm text-slate-600">
                  Sistem menghitung persentase keyakinan pakar, saran penanganan, dan menyimpannya ke riwayat Anda.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Daftar Penyakit dalam Basis Pengetahuan */}
        <section className="max-w-5xl mx-auto px-6 py-14">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-slate-800">
              Cakupan Basis Pengetahuan Penyakit
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Daftar gangguan tulang dan sendi yang saat ini terdaftar di sistem pakar:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {daftarPenyakit.map((p) => (
              <div
                key={p.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                    {p.kode}
                  </span>
                  <h3 className="text-lg font-bold text-slate-800 mt-2">{p.nama}</h3>
                  <p className="text-sm text-slate-600 mt-2 line-clamp-3">{p.deskripsi}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Footer & Disclaimer Medis */}
      <footer className="bg-white border-t border-slate-200 py-6 px-6 text-center text-xs text-slate-500">
        <p className="max-w-3xl mx-auto">
          <strong>Catatan Medis:</strong> Hasil diagnosis dari sistem pakar ini merupakan skrining awal
          dan tidak menggantikan pemeriksaan langsung oleh dokter spesialis ortopedi.
        </p>
      </footer>
    </div>
  );
}