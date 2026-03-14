"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, Legend,
} from "recharts";

interface FaultTrend { month: string; open: number; short: number; }
interface PoleReliability { poleNo: string; faults: number; score: number; }

interface Props {
  faultTrend: FaultTrend[];
  poleReliability: PoleReliability[];
  smsFaults: number;
  blynkFaults: number;
  simFaults: number;
}

const tooltipStyle = {
  background: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "6px",
  color: "#374151",
  fontSize: "11px",
  padding: "6px 10px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.06)",
};

export default function AnalyticsCharts({ faultTrend, poleReliability, smsFaults, blynkFaults, simFaults }: Props) {
  const totalSources = smsFaults + blynkFaults + simFaults || 1;

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {/* Fault Trend */}
      <div className="glass-card p-4">
        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-3">Fault Trend by Month</h4>
        <div className="h-[200px] w-full">
          <ResponsiveContainer>
            <LineChart data={faultTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis dataKey="month" tick={{ fill: "#9ca3af", fontSize: 10 }} />
              <YAxis tick={{ fill: "#9ca3af", fontSize: 10 }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 10, paddingTop: 8 }} />
              <Line type="monotone" dataKey="open" stroke="#f59e0b" strokeWidth={1.5} name="Open" dot={{ r: 2 }} />
              <Line type="monotone" dataKey="short" stroke="#ef4444" strokeWidth={1.5} name="Short" dot={{ r: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pole Reliability */}
      <div className="glass-card p-4">
        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-3">Pole Reliability</h4>
        <div className="h-[200px] w-full">
          <ResponsiveContainer>
            <BarChart data={poleReliability} layout="vertical" margin={{ left: 6 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: "#9ca3af", fontSize: 10 }} />
              <YAxis type="category" dataKey="poleNo" tick={{ fill: "#9ca3af", fontSize: 10 }} width={30} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="score" radius={[0, 3, 3, 0]} fill="#d1d5db" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Sources */}
      <div className="glass-card p-4 md:col-span-2">
        <h4 className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 mb-3">Data Sources</h4>
        <div className="flex flex-col md:flex-row gap-4">
          {[
            { label: "SMS (GSM)", count: smsFaults, color: "bg-gray-600", pct: Math.round((smsFaults / totalSources) * 100) },
            { label: "Blynk IoT", count: blynkFaults, color: "bg-gray-400", pct: Math.round((blynkFaults / totalSources) * 100) },
            { label: "Simulated", count: simFaults, color: "bg-gray-300", pct: Math.round((simFaults / totalSources) * 100) },
          ].map((s) => (
            <div key={s.label} className="flex-1">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-[11px] font-medium text-gray-600">{s.label}</span>
                <span className="text-[11px] text-gray-400">{s.count} ({s.pct}%)</span>
              </div>
              <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                <div className={`h-full ${s.color} transition-all duration-500 rounded-full`} style={{ width: `${s.pct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
