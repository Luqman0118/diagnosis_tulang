import { NextResponse } from 'next/server';
import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const session = await auth();
    const { namaPasien, usia, gejalaIds } = await req.json();

    if (!namaPasien || !Array.isArray(gejalaIds) || gejalaIds.length === 0) {
      return NextResponse.json(
        { error: 'Nama pasien dan minimal satu gejala wajib dipilih.' },
        { status: 400 }
      );
    }

    // Ambil semua penyakit beserta aturan gejala yang cocok
    const daftarPenyakit = await prisma.penyakit.findMany({
      include: {
        aturan: {
          where: {
            gejalaId: { in: gejalaIds.map(Number) },
          },
        },
      },
    });

    // Hitung kombinasi Certainty Factor (CF) tiap penyakit
    const hasilPerhitungan = daftarPenyakit
      .map((penyakit) => {
        let cfCombine = 0;
        for (const aturan of penyakit.aturan) {
          const cfGejala = aturan.bobotPakar;
          cfCombine = cfCombine + cfGejala * (1 - cfCombine);
        }
        return {
          penyakit,
          persentase: Number((cfCombine * 100).toFixed(2)),
        };
      })
      .filter((item) => item.persentase > 0)
      .sort((a, b) => b.persentase - a.persentase);

    const teratas = hasilPerhitungan[0] ?? null;

    // Simpan ke RiwayatKonsultasi
    const riwayat = await prisma.riwayatKonsultasi.create({
      data: {
        userId: session?.user?.id ? Number(session.user.id) : null,
        namaPasien,
        usia: usia ? Number(usia) : null,
        gejalaDipilih: gejalaIds,
        hasilPenyakitId: teratas ? teratas.penyakit.id : null,
        persentaseKeyakinan: teratas ? teratas.persentase : 0,
      },
    });

    return NextResponse.json({
      riwayatId: riwayat.id,
      hasilUtama: teratas,
      semuaKandidat: hasilPerhitungan,
    });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memproses diagnosis.' },
      { status: 500 }
    );
  }
}