// app/api/query/route.ts
// Menangani 3 query analitik yang diminta soal poin 4:
//
// GET /api/query?type=presensi-januari  → 4a: berapa kali presensi di Januari 2018
// GET /api/query?type=jumlah-per-divisi → 4b: jumlah pegawai per divisi
// GET /api/query?type=pegawai-bogor     → 4c: daftar pegawai yang alamatnya di Bogor

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");

  try {
    // ─── 4a: Berapa kali masing-masing pegawai presensi di Januari 2018 ───
    if (type === "presensi-januari") {
      const hasil = await prisma.tblPresensi.groupBy({
        by: ["nip"],
        where: {
          tanggal: {
            gte: new Date("2018-01-01"), // awal Januari 2018
            lte: new Date("2018-01-31"), // akhir Januari 2018
          },
        },
        _count: {
          id: true, // hitung jumlah baris presensi per NIP
        },
        orderBy: {
          nip: "asc",
        },
      });

      // Ambil nama pegawai biar tampilannya lebih informatif
      const nipList = hasil.map((h) => h.nip);
      const pegawaiList = await prisma.tblPegawai.findMany({
        where: { nip: { in: nipList } },
        select: { nip: true, nama: true },
      });
      const pegawaiMap = Object.fromEntries(
        pegawaiList.map((p) => [p.nip, p.nama])
      );

      const response = hasil.map((h) => ({
        nip: h.nip,
        nama: pegawaiMap[h.nip] ?? "-",
        jumlah_presensi: h._count.id,
      }));

      return NextResponse.json(response);
    }

    // ─── 4b: Jumlah pegawai di masing-masing divisi ───
    if (type === "jumlah-per-divisi") {
      const hasil = await prisma.tblPegawai.groupBy({
        by: ["kode_divisi"],
        _count: {
          nip: true, // hitung jumlah pegawai per divisi
        },
        orderBy: {
          kode_divisi: "asc",
        },
      });

      // Ambil nama divisi biar lebih readable
      const kodeList = hasil.map((h: { kode_divisi: string }) => h.kode_divisi);
      const divisiList = await prisma.tblDivisi.findMany({
        where: { kode_divisi: { in: kodeList } },
        select: { kode_divisi: true, nama_divisi: true, pimpinan_divisi: true },
      });
      const divisiMap = Object.fromEntries(
        divisiList.map((d) => [d.kode_divisi, d])
      );

      const response = hasil.map((h) => ({
        kode_divisi: h.kode_divisi,
        nama_divisi: divisiMap[h.kode_divisi]?.nama_divisi ?? "-",
        pimpinan_divisi: divisiMap[h.kode_divisi]?.pimpinan_divisi ?? "-",
        jumlah_pegawai: h._count.nip,
      }));

      return NextResponse.json(response);
    }

    // ─── 4c: Daftar pegawai yang alamatnya di Bogor ───
    if (type === "pegawai-bogor") {
      const hasil = await prisma.tblPegawai.findMany({
        where: {
          alamat: {
            contains: "Bogor", // LIKE '%Bogor%'
          },
        },
        include: {
          divisi: {
            select: { nama_divisi: true },
          },
        },
        orderBy: { nama: "asc" },
      });

      return NextResponse.json(hasil);
    }

    // Kalau type tidak dikenali
    return NextResponse.json(
      {
        message:
          "Query type tidak valid. Gunakan: presensi-januari | jumlah-per-divisi | pegawai-bogor",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}