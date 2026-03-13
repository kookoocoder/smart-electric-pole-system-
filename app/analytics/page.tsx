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

  // Avg response time
  let avgResponseHrs = 0;
  if (resolvedAlerts.length > 0) {
    const totalMs = resolvedAlerts.reduce((sum, a) => {
      return sum + (new Date(a.resolvedAt!).getTime() - new Date(a.createdAt).getTime());
    }, 0);
    avgResponseHrs = Math.round(totalMs / resolvedAlerts.length / 3600000);
  }

  // Task completion rate
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Fault type breakdown
  const openCircuits = alerts.filter((a) => a.faultType === "open_circuit").length;
  const shortCircuits = alerts.filter((a) => a.faultType === "short_circuit").length;

  // Pole reliability scores (fewer faults = higher score)
  const poleReliability = poles.map((p) => ({
    poleNo: "P" + p.poleNo,
    faults: p.alerts.length,
    score: Math.max(0, 100 - p.alerts.length * 15),
  })).sort((a, b) => b.score - a.score);

  // Fault trend by month
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const faultTrend = months.map((m, i) => ({
    month: m,
    open: alerts.filter((a) => a.faultType === "open_circuit" && new Date(a.createdAt).getMonth() === i).length,
    short: alerts.filter((a) => a.faultType === "short_circuit" && new Date(a.createdAt).getMonth() === i).length,
  }));

  // Source distribution
  const smsFaults = alerts.filter((a) => a.source === "sms").length;
  const blynkFaults = alerts.filter((a) => a.source === "blynk").length;
  const simFaults = alerts.filter((a) => a.source === "simulated").length;

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Analytics</h2>
        <p>Network performance insights and reliability metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))" }}>
        {[
          { label: "Total Alerts", value: totalAlerts, sub: `${activeAlerts} active`, cls: "red" },
          { label: "Avg Response Time", value: `${avgResponseHrs}h`, sub: `${resolvedAlerts.length} resolved`, cls: "green" },
          { label: "Task Completion", value: `${completionRate}%`, sub: `${completedTasks}/${totalTasks} tasks`, cls: "blue" },
          { label: "Open Circuits", value: openCircuits, sub: `${Math.round((openCircuits / Math.max(totalAlerts, 1)) * 100)}% of total`, cls: "yellow" },
          { label: "Short Circuits", value: shortCircuits, sub: `${Math.round((shortCircuits / Math.max(totalAlerts, 1)) * 100)}% of total`, cls: "purple" },
        ].map((kpi) => (
          <div key={kpi.label} className={`stat-card ${kpi.cls}`}>
            <p style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 500 }}>{kpi.label}</p>
            <p style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>{kpi.value}</p>
            <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>{kpi.sub}</p>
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
