import { prisma } from "@/lib/db";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { AlertTriangle, Zap, ClipboardList, Clock, ArrowRight } from "lucide-react";
import SimulateButton from "./SimulateButton";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [alerts, poles, tasks] = await Promise.all([
    prisma.alert.findMany({ include: { pole: true }, orderBy: { createdAt: "desc" } }),
    prisma.pole.findMany(),
    prisma.task.findMany({ include: { pole: true, laborer: true } }),
  ]);

  const activeAlerts = alerts.filter((a) => a.status === "active");
  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const resolvedAlerts = alerts.filter((a) => a.status === "resolved");

  let avgResponseHrs = 0;
  if (resolvedAlerts.length > 0) {
    const totalMs = resolvedAlerts.reduce((sum, a) => {
      return sum + (a.resolvedAt ? new Date(a.resolvedAt).getTime() - new Date(a.createdAt).getTime() : 0);
    }, 0);
    avgResponseHrs = Math.round(totalMs / resolvedAlerts.length / 3600000);
  }

  const recentAlerts = alerts.slice(0, 10);

  const stats = [
    { label: "Active Alerts", value: activeAlerts.length, sub: `${alerts.filter((a) => a.faultType === "short_circuit" && a.status === "active").length} critical`, icon: AlertTriangle, iconColor: "text-red-500" },
    { label: "Poles Monitored", value: poles.length, sub: `${poles.filter((p) => p.status === "active").length} online`, icon: Zap, iconColor: "text-gray-400" },
    { label: "Pending Tasks", value: pendingTasks.length, sub: `${inProgressTasks.length} in progress`, icon: ClipboardList, iconColor: "text-gray-400" },
    { label: "Avg Response", value: `${avgResponseHrs}h`, sub: `${resolvedAlerts.length} resolved`, icon: Clock, iconColor: "text-gray-400" },
  ];

  return (
    <div className="fade-in space-y-5">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Dashboard</h2>
          <p className="text-xs text-gray-400 mt-0.5">Real-time overview of your distribution network</p>
        </div>
        <SimulateButton />
      </div>

      {/* Stats */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{s.label}</span>
              <s.icon className={`h-3.5 w-3.5 ${s.iconColor}`} />
            </div>
            <div className="text-2xl font-bold text-gray-900 leading-none">{s.value}</div>
            <p className="text-[10px] text-gray-400 mt-1.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Recent Alerts */}
      <div className="glass-card">
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div>
            <h3 className="text-xs font-semibold text-gray-800">Recent Alerts</h3>
            <p className="text-[10px] text-gray-400 mt-0.5">Live fault detection feed</p>
          </div>
          <Link href="/alerts" className="text-[11px] font-medium text-gray-400 hover:text-gray-600 flex items-center gap-1 transition-colors">
            View All <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Pole</th>
                <th>Fault</th>
                <th>Severity</th>
                <th>Readings</th>
                <th>Time</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {recentAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td>
                    <div className="flex items-center gap-1.5">
                      {alert.status === "active" && <span className="pulse-dot" />}
                      <span className={`badge badge-${alert.status}`}>{alert.status}</span>
                    </div>
                  </td>
                  <td>
                    <Link href={`/poles/${alert.pole.id}`} className="text-gray-800 font-medium hover:underline">
                      P{alert.pole.poleNo}
                    </Link>
                    <div className="text-[10px] text-gray-400 truncate max-w-[140px]">{alert.pole.address}</div>
                  </td>
                  <td>
                    <span className={`text-xs font-medium ${alert.faultType === "short_circuit" ? "text-red-500" : "text-amber-500"}`}>
                      {alert.faultType === "short_circuit" ? "Short" : "Open"}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${alert.severity === "critical" ? "badge-critical" : "badge-outline"}`}>{alert.severity}</span>
                  </td>
                  <td>
                    <span className="font-mono text-[11px] text-gray-500">{alert.voltage.toFixed(1)}V / {alert.current.toFixed(2)}A</span>
                  </td>
                  <td className="text-[11px] text-gray-400 whitespace-nowrap">
                    {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                  </td>
                  <td><span className="text-[10px] uppercase text-gray-400 tracking-wider">{alert.source}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
