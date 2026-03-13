import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.cwd() + "/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.task.deleteMany();
  await prisma.alert.deleteMany();
  await prisma.pole.deleteMany();
  await prisma.laborer.deleteMany();
  await prisma.user.deleteMany();

  // Users
  await prisma.user.create({
    data: { username: "admin", password: "admin123", name: "Rajesh Kumar", role: "admin" },
  });
  await prisma.user.create({
    data: { username: "tech1", password: "tech123", name: "Amit Sharma", role: "tech" },
  });

  // Laborers
  const lab1 = await prisma.laborer.create({
    data: { name: "Suresh Patil", phone: "+919876543210", email: "suresh@grid.co", role: "senior_tech", region: "Zone A", status: "available" },
  });
  const lab2 = await prisma.laborer.create({
    data: { name: "Vikram Singh", phone: "+919876543211", email: "vikram@grid.co", role: "technician", region: "Zone A", status: "available" },
  });
  const lab3 = await prisma.laborer.create({
    data: { name: "Ravi Deshmukh", phone: "+919876543212", email: "ravi@grid.co", role: "technician", region: "Zone B", status: "on_task" },
  });
  const lab4 = await prisma.laborer.create({
    data: { name: "Pradeep Jadhav", phone: "+919876543213", email: "pradeep@grid.co", role: "senior_tech", region: "Zone B", status: "available" },
  });
  const lab5 = await prisma.laborer.create({
    data: { name: "Manoj Kulkarni", phone: "+919876543214", email: "manoj@grid.co", role: "supervisor", region: "Zone C", status: "available" },
  });
  const laborers = [lab1, lab2, lab3, lab4, lab5];

  // Poles
  const p01 = await prisma.pole.create({
    data: { poleNo: "01", address: "MG Road, Sector 12", region: "Zone A", latitude: 18.5204, longitude: 73.8567, material: "Concrete", height: "10m", status: "active", installedAt: new Date("2020-06-15") },
  });
  const p02 = await prisma.pole.create({
    data: { poleNo: "02", address: "Station Road, Block C", region: "Zone A", latitude: 18.5314, longitude: 73.8446, material: "Steel", height: "12m", status: "active", installedAt: new Date("2019-03-22") },
  });
  const p03 = await prisma.pole.create({
    data: { poleNo: "03", address: "Laxmi Nagar, Phase II", region: "Zone A", latitude: 18.5074, longitude: 73.8077, material: "Concrete", height: "10m", status: "maintenance", installedAt: new Date("2018-11-10") },
  });
  const p04 = await prisma.pole.create({
    data: { poleNo: "04", address: "Industrial Area, Plot 45", region: "Zone B", latitude: 18.4904, longitude: 73.82, material: "Steel", height: "15m", status: "active", installedAt: new Date("2021-01-05") },
  });
  const p05 = await prisma.pole.create({
    data: { poleNo: "05", address: "Shivaji Chowk, Main Rd", region: "Zone B", latitude: 18.5154, longitude: 73.8567, material: "Concrete", height: "10m", status: "active", installedAt: new Date("2017-08-20") },
  });
  const p06 = await prisma.pole.create({
    data: { poleNo: "06", address: "Nehru Garden, Lane 3", region: "Zone B", latitude: 18.5004, longitude: 73.8667, material: "Wood", height: "8m", status: "active", installedAt: new Date("2016-04-12") },
  });
  const p07 = await prisma.pole.create({
    data: { poleNo: "07", address: "Kothrud, DP Road", region: "Zone C", latitude: 18.5074, longitude: 73.8077, material: "Concrete", height: "12m", status: "active", installedAt: new Date("2022-02-28") },
  });
  const p08 = await prisma.pole.create({
    data: { poleNo: "08", address: "Baner Road, Near Highway", region: "Zone C", latitude: 18.5594, longitude: 73.7868, material: "Steel", height: "15m", status: "active", installedAt: new Date("2023-05-14") },
  });
  const p09 = await prisma.pole.create({
    data: { poleNo: "09", address: "Pimpri Market, Junction", region: "Zone C", latitude: 18.6279, longitude: 73.8009, material: "Concrete", height: "10m", status: "offline", installedAt: new Date("2015-09-30") },
  });
  const p10 = await prisma.pole.create({
    data: { poleNo: "10", address: "Hinjewadi IT Park, Gate 2", region: "Zone C", latitude: 18.5913, longitude: 73.7389, material: "Steel", height: "12m", status: "active", installedAt: new Date("2024-01-10") },
  });
  const poles = [p01, p02, p03, p04, p05, p06, p07, p08, p09, p10];

  // Alerts
  const now = new Date();
  const DAY = 86400000;
  const HOUR = 3600000;

  const alertsData = [
    { poleId: p01.id, faultType: "open_circuit", severity: "high", voltage: 1.2, current: 0.01, message: "FAULT DETECTED AT POLE 01. SUPPLY CUT.", status: "resolved", source: "sms", createdAt: new Date(now.getTime() - DAY * 7), resolvedAt: new Date(now.getTime() - DAY * 6) },
    { poleId: p01.id, faultType: "short_circuit", severity: "critical", voltage: 0.5, current: 2.3, message: "FAULT DETECTED AT POLE 01. SUPPLY CUT.", status: "resolved", source: "sms", createdAt: new Date(now.getTime() - DAY * 3), resolvedAt: new Date(now.getTime() - DAY * 2) },
    { poleId: p02.id, faultType: "open_circuit", severity: "high", voltage: 2.1, current: 0.02, message: "FAULT DETECTED AT POLE 02. SUPPLY CUT.", status: "resolved", source: "blynk", createdAt: new Date(now.getTime() - DAY * 14), resolvedAt: new Date(now.getTime() - DAY * 13) },
    { poleId: p03.id, faultType: "short_circuit", severity: "critical", voltage: 0.8, current: 1.8, message: "FAULT DETECTED AT POLE 03. SUPPLY CUT.", status: "active", source: "sms", createdAt: new Date(now.getTime() - HOUR * 4) },
    { poleId: p03.id, faultType: "open_circuit", severity: "high", voltage: 1.5, current: 0.03, message: "FAULT DETECTED AT POLE 03. SUPPLY CUT.", status: "resolved", source: "sms", createdAt: new Date(now.getTime() - DAY * 30), resolvedAt: new Date(now.getTime() - DAY * 29) },
    { poleId: p04.id, faultType: "open_circuit", severity: "high", voltage: 0.9, current: 0.01, message: "FAULT DETECTED AT POLE 04. SUPPLY CUT.", status: "active", source: "blynk", createdAt: new Date(now.getTime() - HOUR * 1) },
    { poleId: p05.id, faultType: "short_circuit", severity: "critical", voltage: 0.2, current: 3.1, message: "FAULT DETECTED AT POLE 05. SUPPLY CUT.", status: "active", source: "sms", createdAt: new Date(now.getTime() - 1800000) },
    { poleId: p06.id, faultType: "open_circuit", severity: "high", voltage: 2.8, current: 0.04, message: "FAULT DETECTED AT POLE 06. SUPPLY CUT.", status: "resolved", source: "sms", createdAt: new Date(now.getTime() - DAY * 21), resolvedAt: new Date(now.getTime() - DAY * 20) },
    { poleId: p07.id, faultType: "short_circuit", severity: "critical", voltage: 0.1, current: 4.2, message: "FAULT DETECTED AT POLE 07. SUPPLY CUT.", status: "acknowledged", source: "blynk", createdAt: new Date(now.getTime() - HOUR * 2) },
    { poleId: p08.id, faultType: "open_circuit", severity: "high", voltage: 1.0, current: 0.0, message: "FAULT DETECTED AT POLE 08. SUPPLY CUT.", status: "resolved", source: "sms", createdAt: new Date(now.getTime() - DAY * 5), resolvedAt: new Date(now.getTime() - DAY * 4) },
    { poleId: p09.id, faultType: "short_circuit", severity: "critical", voltage: 0.3, current: 2.7, message: "FAULT DETECTED AT POLE 09. SUPPLY CUT.", status: "resolved", source: "sms", createdAt: new Date(now.getTime() - DAY * 45), resolvedAt: new Date(now.getTime() - DAY * 44) },
    { poleId: p09.id, faultType: "open_circuit", severity: "high", voltage: 2.5, current: 0.02, message: "FAULT DETECTED AT POLE 09. SUPPLY CUT.", status: "resolved", source: "blynk", createdAt: new Date(now.getTime() - DAY * 60), resolvedAt: new Date(now.getTime() - DAY * 59) },
    { poleId: p10.id, faultType: "short_circuit", severity: "critical", voltage: 0.4, current: 1.5, message: "FAULT DETECTED AT POLE 10. SUPPLY CUT.", status: "active", source: "sms", createdAt: new Date(now.getTime() - 900000) },
    { poleId: p01.id, faultType: "open_circuit", severity: "high", voltage: 2.0, current: 0.03, message: "FAULT DETECTED AT POLE 01. SUPPLY CUT.", status: "active", source: "sms", createdAt: new Date(now.getTime() - 600000) },
    { poleId: p02.id, faultType: "short_circuit", severity: "critical", voltage: 0.6, current: 2.0, message: "FAULT DETECTED AT POLE 02. SUPPLY CUT.", status: "active", source: "blynk", createdAt: new Date(now.getTime() - 300000) },
    { poleId: p05.id, faultType: "open_circuit", severity: "high", voltage: 1.8, current: 0.01, message: "FAULT DETECTED AT POLE 05. SUPPLY CUT.", status: "resolved", source: "sms", createdAt: new Date(now.getTime() - DAY * 10), resolvedAt: new Date(now.getTime() - DAY * 9) },
    { poleId: p06.id, faultType: "short_circuit", severity: "critical", voltage: 0.7, current: 1.9, message: "FAULT DETECTED AT POLE 06. SUPPLY CUT.", status: "active", source: "sms", createdAt: new Date(now.getTime() - 120000) },
    { poleId: p08.id, faultType: "open_circuit", severity: "high", voltage: 2.3, current: 0.02, message: "FAULT DETECTED AT POLE 08. SUPPLY CUT.", status: "active", source: "blynk", createdAt: new Date(now.getTime() - 60000) },
  ];

  const alerts = [];
  for (const d of alertsData) {
    const alert = await prisma.alert.create({ data: d });
    alerts.push(alert);
  }

  // Tasks for active/acknowledged alerts
  const activeAlerts = alerts.filter(
    (a: { status: string }) => a.status === "active" || a.status === "acknowledged"
  );

  const toolsMap: Record<string, string> = {
    open_circuit: "Multimeter, Spare insulators, Wire connectors, Safety gloves",
    short_circuit: "Insulation tester, Replacement cables, Heat shrink tubing, Safety gear",
  };

  for (let i = 0; i < activeAlerts.length; i++) {
    const a = activeAlerts[i];
    const pole = poles.find((p: { id: string }) => p.id === a.poleId);
    if (!pole) continue;
    const lab = laborers[i % laborers.length];
    const label = a.faultType === "open_circuit" ? "Open Circuit" : "Line-to-Line Short";

    await prisma.task.create({
      data: {
        alertId: a.id,
        poleId: a.poleId,
        laborerId: i < 3 ? lab.id : null,
        title: "Repair " + label + " at Pole " + pole.poleNo,
        description: label + " detected at Pole " + pole.poleNo + " (" + pole.address + "). Voltage: " + a.voltage + "V, Current: " + a.current + "A. Immediate inspection required.",
        priority: a.severity === "critical" ? "critical" : "high",
        status: i < 2 ? "in_progress" : "pending",
        tools: toolsMap[a.faultType],
        dueDate: new Date(now.getTime() + DAY * (i + 1)),
      },
    });
  }

  console.log("Seed complete!");
  console.log("Poles: " + poles.length);
  console.log("Alerts: " + alerts.length);
  console.log("Tasks: " + activeAlerts.length);
  console.log("Laborers: " + laborers.length);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
