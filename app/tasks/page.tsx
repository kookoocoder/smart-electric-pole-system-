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
    { title: "Pending", tasks: pendingTasks, dot: "bg-amber-400", text: "text-amber-600" },
    { title: "In Progress", tasks: inProgressTasks, dot: "bg-blue-400", text: "text-blue-600" },
    { title: "Completed", tasks: completedTasks, dot: "bg-emerald-400", text: "text-emerald-600" },
  ];

  return (
    <div className="fade-in space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Task Manager</h2>
        <p className="text-xs text-gray-400 mt-0.5">Track and assign repair tasks from fault alerts</p>
      </div>

      {/* Laborers */}
      <div className="flex flex-wrap gap-2">
        {laborers.map((lab) => {
          const isAvailable = lab.status === "available";
          return (
            <div key={lab.id} className="glass-card py-2 px-3 flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-[9px] font-semibold text-gray-500">
                {lab.name.split(" ").map((n) => n[0]).join("")}
              </div>
              <div>
                <div className="text-[11px] font-medium text-gray-700 leading-none">{lab.name}</div>
                <div className="flex items-center gap-1 mt-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${isAvailable ? "bg-emerald-400" : lab.status === "on_task" ? "bg-blue-400" : "bg-gray-300"}`} />
                  <span className={`text-[9px] uppercase font-medium ${isAvailable ? "text-emerald-500" : lab.status === "on_task" ? "text-blue-500" : "text-gray-400"}`}>
                    {lab.status.replace("_", " ")}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Kanban */}
      <div className="grid gap-4 md:grid-cols-3 items-start">
        {columns.map((col) => (
          <div key={col.title} className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-1.5">
                <div className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                <span className={`text-[11px] font-semibold ${col.text}`}>{col.title}</span>
              </div>
              <span className="text-[10px] text-gray-400 bg-gray-100 rounded px-1.5 py-0.5 font-medium">{col.tasks.length}</span>
            </div>

            <div className="flex flex-col gap-2">
              {col.tasks.map((task) => (
                <div key={task.id} className="glass-card p-3">
                  <div className="flex justify-between items-center mb-2">
                    <span className={`badge ${task.priority === "high" ? "badge-critical" : task.priority === "medium" ? "badge-acknowledged" : "badge-outline"}`}>
                      {task.priority}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {formatDistanceToNow(new Date(task.createdAt), { addSuffix: true })}
                    </span>
                  </div>

                  <h4 className="text-[11px] font-semibold text-gray-800 mb-1 leading-snug line-clamp-2">{task.title}</h4>
                  <p className="text-[10px] text-gray-400 mb-2 line-clamp-2 leading-relaxed">{task.description}</p>

                  {task.tools && (
                    <div className="text-[10px] bg-gray-50 text-gray-500 rounded px-2 py-1.5 mb-2 flex items-start gap-1 border border-gray-100 leading-relaxed">
                      <span className="shrink-0">🛠</span>
                      <span className="break-words min-w-0">{task.tools}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                    <div>
                      {task.laborer ? (
                        <div className="flex items-center gap-1.5">
                          <div className="h-4 w-4 rounded bg-gray-100 flex items-center justify-center text-[8px] font-semibold text-gray-500">
                            {task.laborer.name.split(" ").map((n: string) => n[0]).join("")}
                          </div>
                          <span className="text-[10px] font-medium text-gray-600">{task.laborer.name}</span>
                        </div>
                      ) : (
                        <span className="text-[10px] text-gray-400 italic">Unassigned</span>
                      )}
                    </div>
                    <TaskActions taskId={task.id} currentStatus={task.status} laborers={laborers} currentLaborerId={task.laborerId} />
                  </div>
                </div>
              ))}

              {col.tasks.length === 0 && (
                <div className="p-4 text-center border border-dashed border-gray-200 rounded-lg text-[11px] text-gray-400">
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
