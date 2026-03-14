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
    <div className="fade-in space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Pole Directory</h2>
        <p className="text-xs text-gray-400 mt-0.5">All monitored distribution poles</p>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {poles.map((pole) => {
          const activeAlerts = pole.alerts.filter((a) => a.status === "active");
          const totalFaults = pole.alerts.length;

          return (
            <Link key={pole.id} href={`/poles/${pole.id}`} className="block group">
              <div className="glass-card h-full flex flex-col">
                <div className="p-4 pb-3 flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-xs font-bold text-gray-600">
                      {pole.poleNo}
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold text-gray-800">Pole {pole.poleNo}</h3>
                      <span className={`badge mt-0.5 ${pole.status === "active" ? "badge-resolved" : pole.status === "maintenance" ? "badge-acknowledged" : "badge-critical"}`}>
                        {pole.status}
                      </span>
                    </div>
                  </div>
                  {activeAlerts.length > 0 && (
                    <span className="badge badge-critical flex items-center gap-1">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      {activeAlerts.length}
                    </span>
                  )}
                </div>

                <div className="px-4 space-y-1 flex-grow">
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{pole.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-400">
                    <Calendar className="h-3 w-3 shrink-0" />
                    <span>{format(new Date(pole.installedAt), "MMM yyyy")}</span>
                  </div>
                </div>

                <div className="px-4 py-3 mt-3 border-t border-gray-100 flex items-center justify-between">
                  <div className="flex gap-4">
                    <div>
                      <div className="text-xs font-semibold text-gray-700">{totalFaults}</div>
                      <div className="text-[9px] text-gray-400 uppercase">Faults</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-700">{pole.region}</div>
                      <div className="text-[9px] text-gray-400 uppercase">Region</div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-700">{pole.material}</div>
                      <div className="text-[9px] text-gray-400 uppercase">Material</div>
                    </div>
                  </div>
                  <ArrowRight className="h-3 w-3 text-gray-300 group-hover:text-gray-500 transition-colors" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
