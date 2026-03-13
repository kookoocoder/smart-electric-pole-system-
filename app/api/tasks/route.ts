import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET() {
  const tasks = await prisma.task.findMany({
    include: { pole: true, laborer: true, alert: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  const body = await request.json();
  const task = await prisma.task.create({
    data: {
      title: body.title,
      description: body.description,
      priority: body.priority || "high",
      status: body.status || "pending",
      tools: body.tools || "",
      poleId: body.poleId,
      alertId: body.alertId || null,
      laborerId: body.laborerId || null,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
    },
    include: { pole: true, laborer: true },
  });
  return NextResponse.json(task);
}

export async function PUT(request: Request) {
  const body = await request.json();
  const task = await prisma.task.update({
    where: { id: body.id },
    data: {
      status: body.status,
      laborerId: body.laborerId,
      notes: body.notes,
      completedAt: body.status === "completed" ? new Date() : undefined,
    },
    include: { pole: true, laborer: true },
  });
  return NextResponse.json(task);
}
