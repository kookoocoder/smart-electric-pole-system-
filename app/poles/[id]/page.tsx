import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { format, formatDistanceToNow } from "date-fns";
import Link from "next/link";
import { MapPin, Calendar, Ruler, Box, ArrowLeft } from "lucide-react";
import PoleCharts from "./PoleCharts";

export const dynamic = "force-dynamic";

export default async function PoleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pole = await prisma.pole.findUnique({
    where: { id },
    include: {
      alerts: { orderBy: { createdAt: "desc" } },
      tasks: { include: { laborer: true }, orderBy: { createdAt: "desc" } },
    },
  });

  if (!pole) return notFound();

  const activeAlerts = pole.alerts.filter((a) => a.status === "active");
  const statusColor = pole.status === "active" ? "var(--accent-green)" : pole.status === "maintenance" ? "var(--accent-yellow)" : "var(--accent-red)";

  // Fault frequency data for chart
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const faultByMonth = months.map((m, i) => ({
    month: m,
    faults: pole.alerts.filter((a) => new Date(a.createdAt).getMonth() === i).length,
  }));

  return (
    <div className="fade-in">
      <Link href="/poles" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-muted)", marginBottom: 16 }}>
        <ArrowLeft size={14} /> Back to Pole Directory
      </Link>

      <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{
            width: 56, height: 56, borderRadius: 14,
            background: "linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 22, fontWeight: 700, color: "white",
          }}>
            {pole.poleNo}
          </div>
          <div>
            <h2>Pole {pole.poleNo}</h2>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor }} />
              <span style={{ fontSize: 13, color: statusColor, textTransform: "capitalize" }}>{pole.status}</span>
              <span style={{ color: "var(--text-muted)" }}>•</span>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{pole.region}</span>
            </div>
          </div>
        </div>
        {activeAlerts.length > 0 && (
          <div className="badge badge-active" style={{ fontSize: 13, padding: "6px 14px" }}>
            {activeAlerts.length} Active Alert{activeAlerts.length > 1 ? "s" : ""}
          </div>
        )}
      </div>

      {/* Details grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        <div className="glass-card" style={{ padding: 20 }}>
          <h4 style={{ fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 14 }}>Pole Details</h4>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {[
              { icon: MapPin, label: "Address", value: pole.address },
              { icon: Calendar, label: "Installed", value: format(new Date(pole.installedAt), "MMM dd, yyyy") },
              { icon: Ruler, label: "Height", value: pole.height },
              { icon: Box, label: "Material", value: pole.material },
            ].map((item) => (
              <div key={item.label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <item.icon size={14} style={{ color: "var(--text-muted)" }} />
                <span style={{ fontSize: 12, color: "var(--text-muted)", minWidth: 80 }}>{item.label}</span>
                <span style={{ fontSize: 13 }}>{item.value}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 16, padding: "10px 14px", background: "var(--bg-secondary)", borderRadius: 8, fontSize: 11, color: "var(--text-muted)" }}>
            📍 {pole.latitude.toFixed(4)}, {pole.longitude.toFixed(4)}
          </div>
        </div>

        <div className="glass-card" style={{ padding: 20 }}>
          <h4 style={{ fontSize: 13, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 14 }}>Fault History (12 months)</h4>
          <PoleCharts data={faultByMonth} />
        </div>
      </div>

      {/* Recent Alerts */}
      <div className="glass-card" style={{ padding: 0, overflow: "hidden", marginBottom: 24 }}>
        <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-default)" }}>
          <h4 style={{ fontSize: 14, fontWeight: 600 }}>Alert History ({pole.alerts.length})</h4>
        </div>
        <table className="data-table">
          <thead>
            <tr><th>Status</th><th>Fault Type</th><th>Severity</th><th>Voltage</th><th>Current</th><th>Detected</th><th>Resolved</th></tr>
          </thead>
          <tbody>
            {pole.alerts.map((alert) => (
              <tr key={alert.id}>
                <td>
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    {alert.status === "active" && <span className="pulse-dot" />}
                    <span className={`badge badge-${alert.status}`}>{alert.status}</span>
                  </div>
                </td>
                <td>
                  <span className={alert.faultType === "short_circuit" ? "fault-short" : "fault-open"} style={{ fontWeight: 500 }}>
                    {alert.faultType === "short_circuit" ? "⚡ Short" : "🔌 Open"}
                  </span>
                </td>
                <td><span className={`badge badge-${alert.severity}`}>{alert.severity}</span></td>
                <td style={{ fontFamily: "monospace" }}>{alert.voltage.toFixed(1)}V</td>
                <td style={{ fontFamily: "monospace" }}>{alert.current.toFixed(2)}A</td>
                <td style={{ fontSize: 12 }}>{formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}</td>
                <td style={{ fontSize: 12 }}>{alert.resolvedAt ? formatDistanceToNow(new Date(alert.resolvedAt), { addSuffix: true }) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tasks */}
      {pole.tasks.length > 0 && (
        <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", borderBottom: "1px solid var(--border-default)" }}>
            <h4 style={{ fontSize: 14, fontWeight: 600 }}>Maintenance Tasks ({pole.tasks.length})</h4>
          </div>
          <table className="data-table">
            <thead>
              <tr><th>Task</th><th>Status</th><th>Priority</th><th>Assigned To</th><th>Created</th></tr>
            </thead>
            <tbody>
              {pole.tasks.map((task) => (
                <tr key={task.id}>
                  <td style={{ maxWidth: 300 }}>{task.title}</td>
                  <td><span className={`badge badge-${task.status}`}>{task.status.replace("_", " ")}</span></td>
                  <td><span className={`badge badge-${task.priority}`}>{task.priority}</span></td>
                  <td>{task.laborer ? task.laborer.name : <span style={{ color: "var(--text-muted)" }}>Unassigned</span>}</td>
                  <td style={{ fontSize: 12 }}>{formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
