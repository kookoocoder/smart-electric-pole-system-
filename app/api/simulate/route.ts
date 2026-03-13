import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST() {
  const poles = await prisma.pole.findMany();
  if (poles.length === 0) {
    return NextResponse.json({ error: "No poles in database" }, { status: 400 });
  }

  const randomPole = poles[Math.floor(Math.random() * poles.length)];
  const isShort = Math.random() > 0.5;
  const faultType = isShort ? "short_circuit" : "open_circuit";
  const voltage = isShort ? +(Math.random() * 1.5).toFixed(1) : +(Math.random() * 2.5 + 0.5).toFixed(1);
  const current = isShort ? +(Math.random() * 3 + 1.2).toFixed(2) : +(Math.random() * 0.04).toFixed(3);

  const alert = await prisma.alert.create({
    data: {
      poleId: randomPole.id,
      faultType,
      severity: isShort ? "critical" : "high",
      voltage,
      current,
      message: "FAULT DETECTED AT POLE " + randomPole.poleNo + ". SUPPLY CUT.",
      status: "active",
      source: "simulated",
    },
    include: { pole: true },
  });

  const toolsMap: Record<string, string> = {
    open_circuit: "Multimeter, Spare insulators, Wire connectors, Safety gloves",
    short_circuit: "Insulation tester, Replacement cables, Heat shrink tubing, Safety gear",
  };
  const label = isShort ? "Line-to-Line Short" : "Open Circuit";

  const task = await prisma.task.create({
    data: {
      alertId: alert.id,
      poleId: randomPole.id,
      title: "Repair " + label + " at Pole " + randomPole.poleNo,
      description: label + " detected at Pole " + randomPole.poleNo + " (" + randomPole.address + "). Voltage: " + voltage + "V, Current: " + current + "A.",
      priority: isShort ? "critical" : "high",
      tools: toolsMap[faultType],
      dueDate: new Date(Date.now() + 86400000),
    },
  });

  return NextResponse.json({ alert, task });
}
