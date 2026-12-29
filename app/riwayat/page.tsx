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
  const isAdmin = session.user.role === 'ADMIN';

  // User biasa HANYA mengambil data miliknya sendiri (where: { userId })
  // Admin mengambil SEMUA data untuk rekap & pengolahan statistik (where: {})
  const [daftarRiwayat, semuaGejala] = await Promise.all([
    prisma.riwayatKonsultasi.findMany({
      where: isAdmin ? {} : { userId },
      include: {
        hasilPenyakit: true,
        user: { select: { nama: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.gejala.findMany(),
  ]);

  const gejalaMap = new Map(
    semuaGejala.map((g) => [g.id, `[${g.kode}] ${g.nama}`])
  );

  // Hitung rekap penyakit terbanyak khusus untuk tampilan pengolahan data Admin
  const statistikPenyakit = new Map<string, { nama: string; kode: string; jumlah: number }>();
  if (isAdmin) {
    for (const item of daftarRiwayat) {
      if (item.hasilPenyakit) {
        const key = item.hasilPenyakit.kode;
        const current = statistikPenyakit.get(key);
        if (current) {
          current.jumlah += 1;
        } else {
          statistikPenyakit.set(key, {
            kode: item.hasilPenyakit.kode,
            nama: item.hasilPenyakit.nama,
            jumlah: 1,
          });
        }
      }
    }
  }
  const rekapTerurut = Array.from(statistikPenyakit.values()).sort(
    (a, b) => b.jumlah - a.jumlah
  );

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {isAdmin ? 'Data Rekap & Riwayat Konsultasi' : 'Riwayat Konsultasi Saya'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {isAdmin
                ? `Total ${daftarRiwayat.length} pemeriksaan tercatat dari seluruh pengguna`
                : `Menampilkan ${daftarRiwayat.length} riwayat pemeriksaan milik ${session.user.name}`}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin ? (
              <Link
                href="/admin"
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition"
              >
                ← Kembali ke Dashboard Admin
              </Link>
            ) : (
              <>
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
              </>
            )}
          </div>
        </div>

        {/* Ringkasan Statistik Penyakit yang Sering Terjadi (Khusus Admin) */}
        {isAdmin && rekapTerurut.length > 0 && (
          <div className="mb-8 bg-white p-6 rounded-2xl border border-teal-200 shadow-sm">
            <h2 className="text-base font-bold text-slate-800 mb-1">
              Rekap Penyakit Tulang yang Sering Terjadi
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Diurutkan berdasarkan frekuensi hasil diagnosis tertinggi dari seluruh pemeriksaan:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {rekapTerurut.map((stat) => (
                <div
                  key={stat.kode}
                  className="p-4 rounded-xl bg-teal-50/70 border border-teal-200 flex items-center justify-between"
                >
                  <div>
                    <span className="text-xs font-semibold text-teal-700">{stat.kode}</span>
                    <p className="text-sm font-bold text-slate-800">{stat.nama}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-extrabold text-teal-700">{stat.jumlah}x</span>
                    <p className="text-[11px] text-slate-500">kasus</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Daftar Riwayat */}
        {daftarRiwayat.length === 0 ? (
          <div className="bg-white p-10 rounded-2xl border border-slate-200 text-center">
            <p className="text-slate-600 font-medium">
              Belum ada riwayat konsultasi yang tersimpan.
            </p>
            <p className="text-sm text-slate-500 mt-1">
              {isAdmin
                ? 'Belum ada pengguna yang melakukan pemeriksaan gejala.'
                : 'Mulai pemeriksaan gejala pertama Anda untuk melihat hasil analisis di sini.'}
            </p>
            {!isAdmin && (
              <Link
                href="/diagnosis"
                className="inline-block mt-5 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium rounded-lg transition"
              >
                Mulai Diagnosis Sekarang
              </Link>
            )}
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
                      {isAdmin && item.user && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          Akun: {item.user.nama} ({item.user.email})
                        </p>
                      )}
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

        <div className="mt-6 flex items-center gap-4">
          {isAdmin && (
            <Link href="/admin" className="text-sm font-medium text-teal-600 hover:text-teal-700">
              ← Kembali ke Dashboard Admin
            </Link>
          )}
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-700">
            ← Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}