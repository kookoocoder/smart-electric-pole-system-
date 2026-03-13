import { prisma } from "@/lib/db";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  Zap,
  ClipboardList,
  Clock,
  ArrowRight,
} from "lucide-react";
import SimulateButton from "./SimulateButton";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [alerts, poles, tasks] = await Promise.all([
    prisma.alert.findMany({
      include: { pole: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.pole.findMany(),
    prisma.task.findMany({
      include: { pole: true, laborer: true },
    }),
  ]);

  const activeAlerts = alerts.filter((a) => a.status === "active");
  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const resolvedAlerts = alerts.filter((a) => a.status === "resolved");
  
  // Calculate avg response time from resolved alerts 
  let avgResponseHrs = 0;
  if (resolvedAlerts.length > 0) {
    const totalMs = resolvedAlerts.reduce((sum, a) => {
      if (a.resolvedAt) {
        return sum + (new Date(a.resolvedAt).getTime() - new Date(a.createdAt).getTime());
      }
      return sum;
    }, 0);
    avgResponseHrs = Math.round(totalMs / resolvedAlerts.length / 3600000);
  }

  const recentAlerts = alerts.slice(0, 10);

  return (
    <div className="fade-in">
      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h2>Dashboard</h2>
          <p>Real-time overview of your distribution network</p>
        </div>
        <SimulateButton />
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card red">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>Active Alerts</p>
              <p style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>{activeAlerts.length}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                {alerts.filter((a) => a.faultType === "short_circuit" && a.status === "active").length} critical shorts
              </p>
            </div>
            <AlertTriangle size={24} style={{ color: "var(--accent-red)", opacity: 0.6 }} />
          </div>
        </div>

        <div className="stat-card blue">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>Poles Monitored</p>
              <p style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>{poles.length}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                {poles.filter((p) => p.status === "active").length} active
              </p>
            </div>
            <Zap size={24} style={{ color: "var(--accent-blue)", opacity: 0.6 }} />
          </div>
        </div>

        <div className="stat-card yellow">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>Pending Tasks</p>
              <p style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>{pendingTasks.length}</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                {inProgressTasks.length} in progress
              </p>
            </div>
            <ClipboardList size={24} style={{ color: "var(--accent-yellow)", opacity: 0.6 }} />
          </div>
        </div>

        <div className="stat-card green">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.05em" }}>Avg Response</p>
              <p style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>{avgResponseHrs}h</p>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                {resolvedAlerts.length} resolved total
              </p>
            </div>
            <Clock size={24} style={{ color: "var(--accent-green)", opacity: 0.6 }} />
          </div>
        </div>
      </div>

      {/* Recent Alerts Table */}
      <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-default)" }}>
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600 }}>Recent Alerts</h3>
            <p style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>Live fault detection feed</p>
          </div>
          <Link href="/alerts" className="btn btn-ghost btn-sm">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Pole</th>
                <th>Fault Type</th>
                <th>Severity</th>
                <th>Voltage</th>
                <th>Current</th>
                <th>Time</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {recentAlerts.map((alert) => (
                <tr key={alert.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {alert.status === "active" && <span className="pulse-dot" />}
                      <span className={`badge badge-${alert.status}`}>
                        {alert.status}
                      </span>
                    </div>
                  </td>
                  <td>
                    <Link href={`/poles/${alert.pole.id}`} style={{ color: "var(--accent-blue)", fontWeight: 500 }}>
                      Pole {alert.pole.poleNo}
                    </Link>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>{alert.pole.address}</div>
                  </td>
                  <td>
                    <span className={alert.faultType === "short_circuit" ? "fault-short" : "fault-open"} style={{ fontWeight: 500 }}>
                      {alert.faultType === "short_circuit" ? "⚡ Short Circuit" : "🔌 Open Circuit"}
                    </span>
                  </td>
                  <td><span className={`badge badge-${alert.severity}`}>{alert.severity}</span></td>
                  <td style={{ fontFamily: "monospace", color: "var(--text-primary)" }}>{alert.voltage.toFixed(1)}V</td>
                  <td style={{ fontFamily: "monospace", color: "var(--text-primary)" }}>{alert.current.toFixed(2)}A</td>
                  <td style={{ fontSize: 12 }}>
                    {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                  </td>
                  <td><span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase" }}>{alert.source}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
