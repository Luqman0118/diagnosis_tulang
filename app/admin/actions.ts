'use server';

import { auth } from '@/auth';
import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

async function cekAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== 'ADMIN') {
    throw new Error('Akses ditolak. Khusus Admin.');
  }
}

// --- CRUD PENYAKIT ---
export async function tambahPenyakit(formData: FormData) {
  await cekAdmin();
  const kode = String(formData.get('kode') || '').trim().toUpperCase();
  const nama = String(formData.get('nama') || '').trim();
  const deskripsi = String(formData.get('deskripsi') || '').trim();
  const solusiAwal = String(formData.get('solusiAwal') || '').trim();

  if (!kode || !nama || !deskripsi || !solusiAwal) return;

  await prisma.penyakit.create({
    data: { kode, nama, deskripsi, solusiAwal },
  });

  revalidatePath('/admin');
  revalidatePath('/');
}

export async function hapusPenyakit(formData: FormData) {
  await cekAdmin();
  const id = Number(formData.get('id'));
  if (!id) return;

  await prisma.aturanDiagnosis.deleteMany({ where: { penyakitId: id } });
  await prisma.penyakit.delete({ where: { id } });

  revalidatePath('/admin');
  revalidatePath('/');
}

// --- CRUD GEJALA ---
export async function tambahGejala(formData: FormData) {
  await cekAdmin();
  const kode = String(formData.get('kode') || '').trim().toUpperCase();
  const nama = String(formData.get('nama') || '').trim();
  const bagianTulang = String(formData.get('bagianTulang') || '').trim();

  if (!kode || !nama || !bagianTulang) return;

  await prisma.gejala.create({
    data: { kode, nama, bagianTulang },
  });

  revalidatePath('/admin');
  revalidatePath('/diagnosis');
}

export async function hapusGejala(formData: FormData) {
  await cekAdmin();
  const id = Number(formData.get('id'));
  if (!id) return;

  await prisma.aturanDiagnosis.deleteMany({ where: { gejalaId: id } });
  await prisma.gejala.delete({ where: { id } });

  revalidatePath('/admin');
  revalidatePath('/diagnosis');
}

// --- CRUD ATURAN BOBOT PAKAR ---
export async function simpanAturan(formData: FormData) {
  await cekAdmin();
  const penyakitId = Number(formData.get('penyakitId'));
  const gejalaId = Number(formData.get('gejalaId'));
  const bobotPakar = Number(formData.get('bobotPakar'));

  if (!penyakitId || !gejalaId || isNaN(bobotPakar)) return;

  const existing = await prisma.aturanDiagnosis.findFirst({
    where: { penyakitId, gejalaId },
  });

  if (existing) {
    await prisma.aturanDiagnosis.update({
      where: { id: existing.id },
      data: { bobotPakar },
    });
  } else {
    await prisma.aturanDiagnosis.create({
      data: { penyakitId, gejalaId, bobotPakar },
    });
  }

  revalidatePath('/admin');
}

export async function hapusAturan(formData: FormData) {
  await cekAdmin();
  const id = Number(formData.get('id'));
  if (!id) return;

  await prisma.aturanDiagnosis.delete({ where: { id } });
  revalidatePath('/admin');
}