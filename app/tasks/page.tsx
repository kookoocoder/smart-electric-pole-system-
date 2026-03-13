import { prisma } from "@/lib/db";
import { formatDistanceToNow } from "date-fns";
import TaskActions from "./TaskActions";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const [tasks, laborers] = await Promise.all([
    prisma.task.findMany({
      include: { pole: true, laborer: true, alert: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.laborer.findMany({ orderBy: { name: "asc" } }),
  ]);

  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const completedTasks = tasks.filter((t) => t.status === "completed");

  const columns = [
    { title: "Pending", tasks: pendingTasks, color: "var(--accent-orange)", dot: "var(--status-pending)" },
    { title: "In Progress", tasks: inProgressTasks, color: "var(--accent-blue)", dot: "var(--status-in-progress)" },
    { title: "Completed", tasks: completedTasks, color: "var(--accent-green)", dot: "var(--status-completed)" },
  ];

  return (
    <div className="fade-in">
      <div className="page-header">
        <h2>Task Manager</h2>
        <p>Track and assign repair tasks generated from fault alerts</p>
      </div>

      {/* Laborers quick view */}
      <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
        {laborers.map((lab) => {
          const statusColor = lab.status === "available" ? "var(--accent-green)" : lab.status === "on_task" ? "var(--accent-blue)" : "var(--text-muted)";
          return (
            <div key={lab.id} style={{
              background: "var(--bg-card)", border: "1px solid var(--border-default)",
              borderRadius: 10, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, minWidth: 180,
            }}>
              <div style={{
                width: 32, height: 32, borderRadius: 8,
                background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 600, color: "white",
              }}>
                {lab.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>{lab.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: statusColor }} />
                  <span style={{ fontSize: 10, color: statusColor, textTransform: "capitalize" }}>{lab.status.replace("_", " ")}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Kanban columns */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, alignItems: "flex-start" }}>
        {columns.map((col) => (
          <div key={col.title}>
            <div style={{
              display: "flex", alignItems: "center", gap: 8, marginBottom: 14, padding: "0 4px",
            }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: col.dot }} />
              <span style={{ fontSize: 13, fontWeight: 600, color: col.color }}>{col.title}</span>
              <span style={{
                fontSize: 11, background: "var(--bg-card)", border: "1px solid var(--border-default)",
                borderRadius: 10, padding: "2px 8px", color: "var(--text-muted)",
              }}>
                {col.tasks.length}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {col.tasks.map((task) => (
                <div key={task.id} className="glass-card" style={{ padding: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span className={`badge badge-${task.priority}`} style={{ fontSize: 10 }}>{task.priority}</span>
                    <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
                      {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                  <h4 style={{ fontSize: 13, fontWeight: 600, marginBottom: 6, lineHeight: 1.4 }}>{task.title}</h4>
                  <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 10, lineHeight: 1.5 }}>
                    {task.description.length > 100 ? task.description.slice(0, 100) + "..." : task.description}
                  </p>
                  {task.tools && (
                    <div style={{
                      fontSize: 11, color: "var(--accent-cyan)", background: "rgba(6, 182, 212, 0.08)",
                      borderRadius: 6, padding: "6px 10px", marginBottom: 10,
                    }}>
                      🛠 {task.tools}
                    </div>
                  )}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      {task.laborer ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{
                            width: 22, height: 22, borderRadius: 6,
                            background: "linear-gradient(135deg, var(--accent-purple), var(--accent-blue))",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 9, fontWeight: 600, color: "white",
                          }}>
                            {task.laborer.name.split(" ").map((n: string) => n[0]).join("")}
                          </div>
                          <span style={{ fontSize: 12 }}>{task.laborer.name}</span>
                        </div>
                      ) : (
                        <span style={{ fontSize: 11, color: "var(--text-muted)" }}>Unassigned</span>
                      )}
                    </div>
                    <TaskActions taskId={task.id} currentStatus={task.status} laborers={laborers} currentLaborerId={task.laborerId} />
                  </div>
                </div>
              ))}
              {col.tasks.length === 0 && (
                <div style={{
                  padding: 24, textAlign: "center", border: "1px dashed var(--border-default)",
                  borderRadius: 12, color: "var(--text-muted)", fontSize: 13,
                }}>
                  No tasks
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
