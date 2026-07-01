// app/api/presensi/route.ts
// GET /api/presensi?nip=11234 → ambil presensi by NIP
// GET /api/presensi            → ambil semua presensi

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const nip = searchParams.get("nip");

  try {
    if (nip) {
      const presensi = await prisma.tblPresensi.findMany({
        where: { nip },
        include: {
          pegawai: {
            select: { nama: true }, // cukup nama saja buat tampilan
          },
        },
        orderBy: { tanggal: "asc" },
      });

      return NextResponse.json(presensi);
    }

    const semua = await prisma.tblPresensi.findMany({
      include: {
        pegawai: { select: { nama: true } },
      },
      orderBy: { tanggal: "asc" },
    });

    return NextResponse.json(semua);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}