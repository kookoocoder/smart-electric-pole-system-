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

  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const faultByMonth = months.map((m, i) => ({
    month: m,
    faults: pole.alerts.filter((a) => new Date(a.createdAt).getMonth() === i).length,
  }));

  return (
    <div className="fade-in space-y-5">
      <Link href="/poles" className="inline-flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-gray-600 transition-colors">
        <ArrowLeft className="h-3 w-3" /> Back to Poles
      </Link>

      <div className="flex justify-between items-start">
        <div className="flex gap-3 items-center">
          <div className="h-10 w-10 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-sm font-bold text-gray-600">
            {pole.poleNo}
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Pole {pole.poleNo}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className={`badge ${pole.status === "active" ? "badge-resolved" : pole.status === "maintenance" ? "badge-acknowledged" : "badge-critical"}`}>
                {pole.status}
              </span>
              <span className="text-[11px] text-gray-400">{pole.region}</span>
            </div>
          </div>
        </div>
        {activeAlerts.length > 0 && (
          <span className="badge badge-critical text-[11px]">
            {activeAlerts.length} Active Alert{activeAlerts.length > 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Details grid */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="glass-card p-4">
          <h3 className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-3">Pole Details</h3>
          <div className="space-y-2.5">
            {[
              { icon: MapPin, label: "Address", value: pole.address },
              { icon: Calendar, label: "Installed", value: format(new Date(pole.installedAt), "MMM dd, yyyy") },
              { icon: Ruler, label: "Height", value: pole.height },
              { icon: Box, label: "Material", value: pole.material },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                <item.icon className="h-3 w-3 text-gray-400 shrink-0" />
                <span className="text-[11px] text-gray-400 w-16">{item.label}</span>
                <span className="text-[11px] font-medium text-gray-700">{item.value}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 p-2 bg-gray-50 rounded text-[10px] text-gray-400 flex items-center gap-1.5">
            <MapPin className="h-3 w-3" /> {pole.latitude.toFixed(4)}, {pole.longitude.toFixed(4)}
          </div>
        </div>

        <div className="glass-card p-4">
          <h3 className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-3">Fault History (12 months)</h3>
          <PoleCharts data={faultByMonth} />
        </div>
      </div>

      {/* Alert History */}
      <div className="glass-card">
        <div className="px-4 py-3 border-b border-gray-100">
          <h3 className="text-xs font-semibold text-gray-800">Alert History ({pole.alerts.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Status</th>
                <th>Fault</th>
                <th>Severity</th>
                <th>Readings</th>
                <th>Detected</th>
                <th>Resolved</th>
              </tr>
            </thead>
            <tbody>
              {pole.alerts.map((alert) => (
                <tr key={alert.id}>
                  <td>
                    <div className="flex items-center gap-1.5">
                      {alert.status === "active" && <span className="pulse-dot" />}
                      <span className={`badge badge-${alert.status}`}>{alert.status}</span>
                    </div>
                  </td>
                  <td>
                    <span className={`text-xs font-medium ${alert.faultType === "short_circuit" ? "text-red-500" : "text-amber-500"}`}>
                      {alert.faultType === "short_circuit" ? "Short" : "Open"}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${alert.severity === "critical" ? "badge-critical" : "badge-outline"}`}>{alert.severity}</span>
                  </td>
                  <td className="font-mono text-[11px] text-gray-500">{alert.voltage.toFixed(1)}V / {alert.current.toFixed(2)}A</td>
                  <td className="text-[11px] text-gray-400">{formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}</td>
                  <td className="text-[11px] text-gray-400">{alert.resolvedAt ? formatDistanceToNow(new Date(alert.resolvedAt), { addSuffix: true }) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Tasks */}
      {pole.tasks.length > 0 && (
        <div className="glass-card">
          <div className="px-4 py-3 border-b border-gray-100">
            <h3 className="text-xs font-semibold text-gray-800">Maintenance Tasks ({pole.tasks.length})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assigned To</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {pole.tasks.map((task) => (
                  <tr key={task.id}>
                    <td className="max-w-[240px] truncate font-medium text-gray-700">{task.title}</td>
                    <td><span className={`badge badge-${task.status}`}>{task.status.replace("_", " ")}</span></td>
                    <td><span className={`badge ${task.priority === "high" ? "badge-critical" : "badge-outline"}`}>{task.priority}</span></td>
                    <td className="text-gray-600">{task.laborer ? task.laborer.name : <span className="text-gray-400">Unassigned</span>}</td>
                    <td className="text-[11px] text-gray-400">{formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
