import { prisma } from "@/lib/db";
import AnalyticsCharts from "./AnalyticsCharts";

export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const [alerts, poles, tasks] = await Promise.all([
    prisma.alert.findMany({ include: { pole: true } }),
    prisma.pole.findMany({ include: { alerts: true } }),
    prisma.task.findMany(),
  ]);

  const resolvedAlerts = alerts.filter((a) => a.status === "resolved" && a.resolvedAt);
  const totalAlerts = alerts.length;
  const activeAlerts = alerts.filter((a) => a.status === "active").length;

  let avgResponseHrs = 0;
  if (resolvedAlerts.length > 0) {
    const totalMs = resolvedAlerts.reduce((sum, a) => {
      return sum + (new Date(a.resolvedAt!).getTime() - new Date(a.createdAt).getTime());
    }, 0);
    avgResponseHrs = Math.round(totalMs / resolvedAlerts.length / 3600000);
  }

  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const openCircuits = alerts.filter((a) => a.faultType === "open_circuit").length;
  const shortCircuits = alerts.filter((a) => a.faultType === "short_circuit").length;

  const poleReliability = poles.map((p) => ({
    poleNo: "P" + p.poleNo,
    faults: p.alerts.length,
    score: Math.max(0, 100 - p.alerts.length * 15),
  })).sort((a, b) => b.score - a.score);

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const faultTrend = months.map((m, i) => ({
    month: m,
    open: alerts.filter((a) => a.faultType === "open_circuit" && new Date(a.createdAt).getMonth() === i).length,
    short: alerts.filter((a) => a.faultType === "short_circuit" && new Date(a.createdAt).getMonth() === i).length,
  }));

  const smsFaults = alerts.filter((a) => a.source === "sms").length;
  const blynkFaults = alerts.filter((a) => a.source === "blynk").length;
  const simFaults = alerts.filter((a) => a.source === "simulated").length;

  const kpis = [
    { label: "Total Alerts", value: totalAlerts, sub: `${activeAlerts} active` },
    { label: "Avg Response", value: `${avgResponseHrs}h`, sub: `${resolvedAlerts.length} resolved` },
    { label: "Completion", value: `${completionRate}%`, sub: `${completedTasks}/${totalTasks}` },
    { label: "Open Circuit", value: openCircuits, sub: `${Math.round((openCircuits / Math.max(totalAlerts, 1)) * 100)}%` },
    { label: "Short Circuit", value: shortCircuits, sub: `${Math.round((shortCircuits / Math.max(totalAlerts, 1)) * 100)}%` },
  ];

  return (
    <div className="fade-in space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Analytics</h2>
        <p className="text-xs text-gray-400 mt-0.5">Network performance insights and reliability metrics</p>
      </div>

      {/* KPI row */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="stat-card">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{kpi.label}</span>
            <div className="text-2xl font-bold text-gray-900 mt-1 leading-none">{kpi.value}</div>
            <p className="text-[10px] text-gray-400 mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <AnalyticsCharts
        faultTrend={faultTrend}
        poleReliability={poleReliability}
        smsFaults={smsFaults}
        blynkFaults={blynkFaults}
        simFaults={simFaults}
      />
    </div>
  );
}
