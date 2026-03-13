import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const laborers = await prisma.laborer.findMany({
    include: { tasks: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(laborers);
}
