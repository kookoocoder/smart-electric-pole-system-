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
  { href: "/poles", label: "Poles", icon: Zap },
  { href: "/tasks", label: "Tasks", icon: ClipboardList },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="w-7 h-7 rounded-md bg-gray-900 flex items-center justify-center">
          <Activity size={14} color="white" />
        </div>
        <h1>GridWatch</h1>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href} className={isActive ? "active" : ""}>
              <Icon size={15} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="flex items-center gap-2.5 pt-2">
          <div className="w-7 h-7 rounded-md bg-gray-200 flex items-center justify-center text-[10px] font-semibold text-gray-600">
            RK
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium text-gray-800 truncate">Rajesh Kumar</div>
            <div className="text-[10px] text-gray-400">Admin</div>
          </div>
          <LogOut size={13} className="text-gray-400 cursor-pointer hover:text-gray-600 transition-colors shrink-0" />
        </div>
      </div>
    </aside>
  );
}
