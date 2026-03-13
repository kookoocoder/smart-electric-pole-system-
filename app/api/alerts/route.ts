import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const alerts = await prisma.alert.findMany({
    include: { pole: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(alerts);
}
