import { prisma } from "@/lib/db";
import Link from "next/link";
import { formatDistanceToNow, format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  const alerts = await prisma.alert.findMany({
    include: { pole: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Alerts Log</h2>
        <p>Complete history of all fault detections across the network</p>
      </div>

      {/* Summary pills */}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        {[
          { label: "Total", count: alerts.length, color: "var(--accent-blue)" },
          { label: "Active", count: alerts.filter((a) => a.status === "active").length, color: "var(--accent-red)" },
          { label: "Acknowledged", count: alerts.filter((a) => a.status === "acknowledged").length, color: "var(--accent-yellow)" },
          { label: "Resolved", count: alerts.filter((a) => a.status === "resolved").length, color: "var(--accent-green)" },
          { label: "Open Circuit", count: alerts.filter((a) => a.faultType === "open_circuit").length, color: "var(--accent-orange)" },
          { label: "Short Circuit", count: alerts.filter((a) => a.faultType === "short_circuit").length, color: "var(--accent-red)" },
        ].map((pill) => (
          <div key={pill.label} style={{
            background: "var(--bg-card)", border: "1px solid var(--border-default)",
            borderRadius: 8, padding: "8px 14px", display: "flex", alignItems: "center", gap: 8,
          }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: pill.color }} />
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{pill.label}</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{pill.count}</span>
          </div>
        ))}
      </div>

      <div className="glass-card" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Timestamp</th>
                <th>Pole</th>
                <th>Address</th>
                <th>Fault Type</th>
                <th>Severity</th>
                <th>Voltage</th>
                <th>Current</th>
                <th>Source</th>
                <th>Region</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr key={alert.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {alert.status === "active" && <span className="pulse-dot" />}
                      <span className={`badge badge-${alert.status}`}>{alert.status}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12, whiteSpace: "nowrap" }}>{format(new Date(alert.createdAt), "MMM dd, HH:mm")}</div>
                    <div style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                    </div>
                  </td>
                  <td>
                    <Link href={`/poles/${alert.pole.id}`} style={{ color: "var(--accent-blue)", fontWeight: 600 }}>
                      Pole {alert.pole.poleNo}
                    </Link>
                  </td>
                  <td style={{ fontSize: 12 }}>{alert.pole.address}</td>
                  <td>
                    <span className={alert.faultType === "short_circuit" ? "fault-short" : "fault-open"} style={{ fontWeight: 500 }}>
                      {alert.faultType === "short_circuit" ? "⚡ Short Circuit" : "🔌 Open Circuit"}
                    </span>
                  </td>
                  <td><span className={`badge badge-${alert.severity}`}>{alert.severity}</span></td>
                  <td style={{ fontFamily: "monospace" }}>{alert.voltage.toFixed(1)}V</td>
                  <td style={{ fontFamily: "monospace" }}>{alert.current.toFixed(2)}A</td>
                  <td><span style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase" }}>{alert.source}</span></td>
                  <td style={{ fontSize: 12 }}>{alert.pole.region}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
