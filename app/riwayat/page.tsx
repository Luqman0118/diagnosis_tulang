import { auth, signOut } from '@/auth';
import { prisma } from '@/lib/prisma';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function RiwayatKonsultasiPage() {
  const session = await auth();
  if (!session?.user) {
    redirect('/login');
  }

  const userId = Number(session.user.id);

  // Ambil riwayat konsultasi milik user yang sedang login (atau semua jika Admin)
  const [daftarRiwayat, semuaGejala] = await Promise.all([
    prisma.riwayatKonsultasi.findMany({
      where: session.user.role === 'ADMIN' ? {} : { userId },
      include: {
        hasilPenyakit: true,
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.gejala.findMany(),
  ]);

  // Peta ID gejala -> nama & kode gejala agar mudah ditampilkan
  const gejalaMap = new Map(
    semuaGejala.map((g) => [g.id, `[${g.kode}] ${g.nama}`])
  );

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Riwayat Konsultasi</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Rekam hasil skrining diagnosis tulang untuk {session.user.name}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/diagnosis"
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition"
            >
              + Diagnosis Baru
            </Link>
            <form
              action={async () => {
                'use server';
                await signOut({ redirectTo: '/login' });
              }}
            >
              <button
                type="submit"
                className="px-3.5 py-2 bg-red-50 text-red-600 hover:bg-red-100 text-sm font-medium rounded-lg border border-red-200 transition"
              >
                Keluar
              </button>
            </form>
          </div>
        </div>

        {/* Daftar Riwayat */}
        {daftarRiwayat.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center">
            <p className="text-slate-600 font-medium">
              Belum ada riwayat konsultasi yang tersimpan.
            </p>
            <p className="text-sm text-slate-500 mt-1">
              Mulai pemeriksaan gejala pertama Anda untuk melihat hasil analisis di sini.
            </p>
            <Link
              href="/diagnosis"
              className="inline-block mt-5 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition"
            >
              Mulai Diagnosis Sekarang
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {daftarRiwayat.map((item) => {
              const ids = Array.isArray(item.gejalaDipilih)
                ? (item.gejalaDipilih as number[])
                : [];
              const tanggal = new Date(item.createdAt).toLocaleDateString(
                'id-ID',
                {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                }
              );

              return (
                <div
                  key={item.id}
                  className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs text-slate-400">{tanggal}</span>
                      <h2 className="text-base font-bold text-slate-800">
                        Pasien: {item.namaPasien}{' '}
                        {item.usia ? `(${item.usia} tahun)` : ''}
                      </h2>
                    </div>

                    {item.hasilPenyakit ? (
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-50 border border-teal-200">
                        <span className="text-sm font-bold text-teal-800">
                          {item.hasilPenyakit.nama}
                        </span>
                        <span className="text-sm font-extrabold text-teal-600">
                          {item.persentaseKeyakinan}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs px-3 py-1 rounded-full bg-slate-100 text-slate-600">
                        Tidak teridentifikasi spesifik
                      </span>
                    )}
                  </div>

                  {/* Daftar Gejala yang Dipilih */}
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                      Gejala yang Dilaporkan:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {ids.map((gId) => (
                        <span
                          key={gId}
                          className="text-xs px-2.5 py-1 rounded-md bg-slate-100 text-slate-700"
                        >
                          {gejalaMap.get(Number(gId)) ?? `Gejala #${gId}`}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Saran Penanganan */}
                  {item.hasilPenyakit && (
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="text-xs font-semibold text-slate-700 mb-0.5">
                        Saran Penanganan Awal:
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {item.hasilPenyakit.solusiAwal}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6">
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-700">
            ← Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}