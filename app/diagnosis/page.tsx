import { prisma } from '@/lib/prisma';
import { auth } from '@/auth';
import FormDiagnosis from './FormDiagnosis';

export default async function DiagnosisPage() {
  const session = await auth();
  const daftarGejala = await prisma.gejala.findMany({
    orderBy: { kode: 'asc' },
  });

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 print:bg-white print:py-0 print:px-0">
      <div className="max-w-3xl mx-auto">
        <div className="mb-6 print:hidden">
          <h1 className="text-2xl font-bold text-slate-800">
            Konsultasi & Diagnosis Penyakit Tulang
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Pilih gejala yang Anda rasakan untuk mendapatkan analisis awal berbasis sistem pakar.
          </p>
        </div>

        <FormDiagnosis
          daftarGejala={daftarGejala}
          defaultNama={session?.user?.name ?? ''}
        />
      </div>
    </div>
  );
}