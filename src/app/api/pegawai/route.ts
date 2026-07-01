import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const nip = searchParams.get("nip");

  try {
    // Kalau ada query ?nip=... → search by NIP
    if (nip) {
      const pegawai = await prisma.tblPegawai.findUnique({
        where: { nip },
        include: {
          divisi: true, // join TblDivisi → biar nama divisi ikut muncul
        },
      });

      if (!pegawai) {
        return NextResponse.json(
          { message: "Pegawai tidak ditemukan" },
          { status: 404 }
        );
      }

      return NextResponse.json(pegawai);
    }

    // Kalau tidak ada query → ambil semua pegawai
    const semua = await prisma.tblPegawai.findMany({
      include: { divisi: true },
      orderBy: { nip: "asc" },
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