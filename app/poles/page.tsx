import { prisma } from "@/lib/db";
import Link from "next/link";
import { format } from "date-fns";
import { MapPin, AlertTriangle, Calendar, ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function PolesPage() {
  const poles = await prisma.pole.findMany({
    include: {
      alerts: { orderBy: { createdAt: "desc" } },
      tasks: true,
    },
    orderBy: { poleNo: "asc" },
  });

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Pole Directory</h2>
        <p>All monitored electrical distribution poles with status and fault history</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 16 }}>
        {poles.map((pole) => {
          const activeAlerts = pole.alerts.filter((a) => a.status === "active");
          const totalFaults = pole.alerts.length;
          const statusColor = pole.status === "active" ? "var(--accent-green)" : pole.status === "maintenance" ? "var(--accent-yellow)" : "var(--accent-red)";

          return (
            <Link key={pole.id} href={`/poles/${pole.id}`} style={{ display: "block" }}>
              <div className="glass-card" style={{ padding: 20, cursor: "pointer", height: "100%" }}>
                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: "linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 14, fontWeight: 700, color: "white",
                      }}>
                        {pole.poleNo}
                      </div>
                      <div>
                        <h3 style={{ fontSize: 15, fontWeight: 600 }}>Pole {pole.poleNo}</h3>
                        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                          <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor }} />
                          <span style={{ fontSize: 11, color: statusColor, textTransform: "capitalize" }}>{pole.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {activeAlerts.length > 0 && (
                    <div style={{
                      background: "rgba(239, 68, 68, 0.15)", border: "1px solid rgba(239, 68, 68, 0.3)",
                      borderRadius: 6, padding: "4px 8px", display: "flex", alignItems: "center", gap: 4,
                    }}>
                      <AlertTriangle size={12} style={{ color: "var(--accent-red)" }} />
                      <span style={{ fontSize: 11, fontWeight: 600, color: "var(--accent-red)" }}>{activeAlerts.length} ACTIVE</span>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-secondary)" }}>
                    <MapPin size={13} style={{ color: "var(--text-muted)" }} />
                    {pole.address}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--text-secondary)" }}>
                    <Calendar size={13} style={{ color: "var(--text-muted)" }} />
                    Installed {format(new Date(pole.installedAt), "MMM yyyy")}
                  </div>
                </div>

                {/* Footer stats */}
                <div style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  paddingTop: 12, borderTop: "1px solid var(--border-default)",
                }}>
                  <div style={{ display: "flex", gap: 16 }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{totalFaults}</div>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>Total Faults</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{pole.region}</div>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>Region</div>
                    </div>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{pole.material}</div>
                      <div style={{ fontSize: 10, color: "var(--text-muted)", textTransform: "uppercase" }}>Material</div>
                    </div>
                  </div>
                  <ArrowRight size={16} style={{ color: "var(--text-muted)" }} />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
