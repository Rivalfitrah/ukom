// app/api/divisi/route.ts
// GET /api/divisi → ambil semua divisi

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const divisi = await prisma.tblDivisi.findMany({
      orderBy: { kode_divisi: "asc" },
    });

    return NextResponse.json(divisi);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}