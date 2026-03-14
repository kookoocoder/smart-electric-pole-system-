import { prisma } from "@/lib/db";
import Link from "next/link";
import { formatDistanceToNow, format } from "date-fns";

export const dynamic = "force-dynamic";

export default async function AlertsPage() {
  const alerts = await prisma.alert.findMany({
    include: { pole: true },
    orderBy: { createdAt: "desc" },
  });

  const counts = {
    total: alerts.length,
    active: alerts.filter((a) => a.status === "active").length,
    acknowledged: alerts.filter((a) => a.status === "acknowledged").length,
    resolved: alerts.filter((a) => a.status === "resolved").length,
    open: alerts.filter((a) => a.faultType === "open_circuit").length,
    short: alerts.filter((a) => a.faultType === "short_circuit").length,
  };

  return (
    <div className="fade-in space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Alerts Log</h2>
        <p className="text-xs text-gray-400 mt-0.5">Complete history of all fault detections across the network</p>
      </div>

      {/* Summary pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Total", value: counts.total, dot: "bg-gray-400" },
          { label: "Active", value: counts.active, dot: "bg-red-500" },
          { label: "Acknowledged", value: counts.acknowledged, dot: "bg-amber-500" },
          { label: "Resolved", value: counts.resolved, dot: "bg-emerald-500" },
          { label: "Open Circuit", value: counts.open, dot: "bg-orange-400" },
          { label: "Short Circuit", value: counts.short, dot: "bg-red-400" },
        ].map((p) => (
          <div key={p.label} className="glass-card px-3 py-2 flex items-center gap-2">
            <div className={`w-1.5 h-1.5 rounded-full ${p.dot}`} />
            <span className="text-[11px] text-gray-400">{p.label}</span>
            <span className="text-[11px] font-semibold text-gray-700">{p.value}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Timestamp</th>
                <th>Pole & Location</th>
                <th>Fault</th>
                <th>Severity</th>
                <th>Readings</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr key={alert.id}>
                  <td>
                    <div className="flex items-center gap-1.5">
                      {alert.status === "active" && <span className="pulse-dot" />}
                      <span className={`badge badge-${alert.status}`}>{alert.status}</span>
                    </div>
                  </td>
                  <td>
                    <div className="text-[11px] text-gray-600 whitespace-nowrap">{format(new Date(alert.createdAt), "MMM dd, HH:mm")}</div>
                    <div className="text-[10px] text-gray-400">{formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}</div>
                  </td>
                  <td>
                    <Link href={`/poles/${alert.pole.id}`} className="text-gray-800 font-medium hover:underline">P{alert.pole.poleNo}</Link>
                    <div className="text-[10px] text-gray-400 truncate max-w-[160px]">{alert.pole.address}</div>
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
                  <td>
                    <div className="text-[10px] uppercase text-gray-400 tracking-wider">{alert.source}</div>
                    <div className="text-[10px] text-gray-400">{alert.pole.region}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
