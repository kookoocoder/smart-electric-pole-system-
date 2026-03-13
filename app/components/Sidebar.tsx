"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  AlertTriangle,
  Zap,
  ClipboardList,
  BarChart3,
  LogOut,
  Activity,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/alerts", label: "Alerts Log", icon: AlertTriangle },
  { href: "/poles", label: "Pole Directory", icon: Zap },
  { href: "/tasks", label: "Task Manager", icon: ClipboardList },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: "linear-gradient(135deg, var(--accent-blue), var(--accent-cyan))",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Activity size={20} color="white" />
        </div>
        <div>
          <h1>GridWatch</h1>
          <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: -2 }}>
            Pole Monitor v1.0
          </p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={isActive ? "active" : ""}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "8px 0", borderTop: "1px solid var(--border-default)",
          paddingTop: 12,
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 600, color: "white",
          }}>
            RK
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>Rajesh Kumar</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>Admin</div>
          </div>
          <LogOut size={16} style={{ color: "var(--text-muted)", cursor: "pointer" }} />
        </div>
      </div>
    </aside>
  );
}
