"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, LineChart, Line, Legend,
} from "recharts";

interface FaultTrend {
  month: string;
  open: number;
  short: number;
}

interface PoleReliability {
  poleNo: string;
  faults: number;
  score: number;
}

interface Props {
  faultTrend: FaultTrend[];
  poleReliability: PoleReliability[];
  smsFaults: number;
  blynkFaults: number;
  simFaults: number;
}

const tooltipStyle = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-default)",
  borderRadius: 8,
  color: "var(--text-primary)",
  fontSize: 12,
};

export default function AnalyticsCharts({ faultTrend, poleReliability, smsFaults, blynkFaults, simFaults }: Props) {
  const totalSources = smsFaults + blynkFaults + simFaults || 1;

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      {/* Fault Trend */}
      <div className="glass-card" style={{ padding: 20 }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Fault Trend by Month</h4>
        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <LineChart data={faultTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis dataKey="month" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="open" stroke="var(--accent-orange)" strokeWidth={2} name="Open Circuit" dot={{ r: 3 }} />
              <Line type="monotone" dataKey="short" stroke="var(--accent-red)" strokeWidth={2} name="Short Circuit" dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pole Reliability */}
      <div className="glass-card" style={{ padding: 20 }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Pole Reliability Scores</h4>
        <div style={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <BarChart data={poleReliability} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
              <YAxis type="category" dataKey="poleNo" tick={{ fill: "var(--text-muted)", fontSize: 11 }} width={40} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="score" radius={[0, 4, 4, 0]} fill="url(#reliabilityGradient)" />
              <defs>
                <linearGradient id="reliabilityGradient" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="var(--accent-red)" />
                  <stop offset="50%" stopColor="var(--accent-yellow)" />
                  <stop offset="100%" stopColor="var(--accent-green)" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Sources */}
      <div className="glass-card" style={{ padding: 20, gridColumn: "span 2" }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16 }}>Data Source Distribution</h4>
        <div style={{ display: "flex", gap: 24 }}>
          {[
            { label: "SMS (GSM)", count: smsFaults, color: "var(--accent-blue)", pct: Math.round((smsFaults / totalSources) * 100) },
            { label: "Blynk IoT", count: blynkFaults, color: "var(--accent-cyan)", pct: Math.round((blynkFaults / totalSources) * 100) },
            { label: "Simulated", count: simFaults, color: "var(--accent-purple)", pct: Math.round((simFaults / totalSources) * 100) },
          ].map((source) => (
            <div key={source.label} style={{ flex: 1 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 13, fontWeight: 500 }}>{source.label}</span>
                <span style={{ fontSize: 13, color: "var(--text-muted)" }}>{source.count} ({source.pct}%)</span>
              </div>
              <div style={{
                height: 8, borderRadius: 4, background: "var(--bg-secondary)", overflow: "hidden",
              }}>
                <div style={{
                  height: "100%", width: `${source.pct}%`, borderRadius: 4, background: source.color,
                  transition: "width 0.5s ease",
                }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
