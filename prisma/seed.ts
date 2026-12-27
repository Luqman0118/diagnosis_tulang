import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Mulai mengisi data awal (seeding)...');

  // 1. Buat Akun Admin & User Contoh
  const hashedAdminPassword = await bcrypt.hash('admin123', 10);
  const hashedUserPassword = await bcrypt.hash('user123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@tulang.id' },
    update: {},
    create: {
      nama: 'Administrator Klinik',
      email: 'admin@tulang.id',
      password: hashedAdminPassword,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'pasien@tulang.id' },
    update: {},
    create: {
      nama: 'Budi Santoso',
      email: 'pasien@tulang.id',
      password: hashedUserPassword,
      role: 'USER',
    },
  });

  // 2. Buat Data Penyakit Tulang
  const osteoporosis = await prisma.penyakit.upsert({
    where: { kode: 'P01' },
    update: {},
    create: {
      kode: 'P01',
      nama: 'Osteoporosis',
      deskripsi:
        'Penurunan kepadatan massa tulang secara bertahap sehingga tulang menjadi rapuh, keropos, dan rentan mengalami patah tulang.',
      solusiAwal:
        'Perbanyak asupan kalsium dan vitamin D, lakukan olahraga ringan penahan beban, hindari merokok, dan konsultasikan pemeriksaan kepadatan tulang (BMD) ke dokter ortopedi.',
    },
  });

  const osteoartritis = await prisma.penyakit.upsert({
    where: { kode: 'P02' },
    update: {},
    create: {
      kode: 'P02',
      nama: 'Osteoartritis (Pengapuran Sendi)',
      deskripsi:
        'Peradangan kronis akibat kerusakan tulang rawan pelindung ujung tulang pada persendian, terutama di lutut, pinggul, dan tulang belakang.',
      solusiAwal:
        'Kurangi beban berlebih pada sendi, kompres hangat/dingin pada area nyeri, jaga berat badan ideal, dan lakukan fisioterapi ringan.',
    },
  });

  const skoliosis = await prisma.penyakit.upsert({
    where: { kode: 'P03' },
    update: {},
    create: {
      kode: 'P03',
      nama: 'Skoliosis',
      deskripsi:
        'Kelainan kelengkungan tulang belakang ke arah samping (membentuk huruf S atau C) yang dapat memengaruhi postur tubuh.',
      solusiAwal:
        'Perbaiki postur duduk dan berdiri, hindari membawa beban berat di satu sisi bahu, dan lakukan foto rontgen tulang belakang untuk mengukur derajat kelengkungan.',
    },
  });

  // 3. Buat Data Gejala
  const gejalaData = [
    { kode: 'G01', nama: 'Nyeri punggung bagian bawah yang menetap', bagianTulang: 'Tulang Belakang' },
    { kode: 'G02', nama: 'Tinggi badan menyusut atau postur tubuh membungkuk', bagianTulang: 'Tulang Belakang' },
    { kode: 'G03', nama: 'Tulang mudah patah meski hanya benturan ringan', bagianTulang: 'Umum' },
    { kode: 'G04', nama: 'Sendi terasa kaku saat bangun tidur atau lama tidak digerakkan', bagianTulang: 'Sendi & Lutut' },
    { kode: 'G05', nama: 'Bunyi gemeretak (krepitasi) saat sendi lutut digerakkan', bagianTulang: 'Sendi & Lutut' },
    { kode: 'G06', nama: 'Pembengkakan dan nyeri sendi setelah beraktivitas', bagianTulang: 'Sendi & Lutut' },
    { kode: 'G07', nama: 'Tinggi bahu atau pinggul terlihat tidak sejajar', bagianTulang: 'Tulang Belakang' },
    { kode: 'G08', nama: 'Tulang belikat salah satu sisi lebih menonjol', bagianTulang: 'Tulang Belakang' },
  ];

  const gejalaMap: Record<string, number> = {};
  for (const g of gejalaData) {
    const created = await prisma.gejala.upsert({
      where: { kode: g.kode },
      update: {},
      create: g,
    });
    gejalaMap[g.kode] = created.id;
  }

  // 4. Buat Aturan Diagnosis & Bobot Pakar (0.0 - 1.0)
  const aturanData = [
    // Osteoporosis
    { penyakitId: osteoporosis.id, gejalaId: gejalaMap['G01'], bobotPakar: 0.7 },
    { penyakitId: osteoporosis.id, gejalaId: gejalaMap['G02'], bobotPakar: 0.85 },
    { penyakitId: osteoporosis.id, gejalaId: gejalaMap['G03'], bobotPakar: 0.9 },
    // Osteoartritis
    { penyakitId: osteoartritis.id, gejalaId: gejalaMap['G04'], bobotPakar: 0.8 },
    { penyakitId: osteoartritis.id, gejalaId: gejalaMap['G05'], bobotPakar: 0.85 },
    { penyakitId: osteoartritis.id, gejalaId: gejalaMap['G06'], bobotPakar: 0.75 },
    // Skoliosis
    { penyakitId: skoliosis.id, gejalaId: gejalaMap['G01'], bobotPakar: 0.6 },
    { penyakitId: skoliosis.id, gejalaId: gejalaMap['G07'], bobotPakar: 0.9 },
    { penyakitId: skoliosis.id, gejalaId: gejalaMap['G08'], bobotPakar: 0.85 },
  ];

  for (const a of aturanData) {
    await prisma.aturanDiagnosis.upsert({
      where: {
        penyakitId_gejalaId: {
          penyakitId: a.penyakitId,
          gejalaId: a.gejalaId,
        },
      },
      update: { bobotPakar: a.bobotPakar },
      create: a,
    });
  }

  console.log('Seeding selesai! Akun Admin: admin@tulang.id | Password: admin123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });