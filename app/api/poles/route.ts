import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const poles = await prisma.pole.findMany({
    include: {
      alerts: { orderBy: { createdAt: "desc" } },
      tasks: true,
    },
    orderBy: { poleNo: "asc" },
  });
  return NextResponse.json(poles);
}
