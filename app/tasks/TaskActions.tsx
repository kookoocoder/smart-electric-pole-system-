"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface Laborer {
  id: string;
  name: string;
  status: string;
}

export default function TaskActions({
  taskId,
  currentStatus,
  laborers,
  currentLaborerId,
}: {
  taskId: string;
  currentStatus: string;
  laborers: Laborer[];
  currentLaborerId: string | null;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function updateTask(data: Record<string, string | null>) {
    setLoading(true);
    try {
      await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId, ...data }),
      });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const nextStatus = currentStatus === "pending" ? "in_progress" : currentStatus === "in_progress" ? "completed" : null;
  const nextLabel = currentStatus === "pending" ? "Start" : currentStatus === "in_progress" ? "Complete" : null;

  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      {currentStatus === "pending" && !currentLaborerId && (
        <select
          className="input"
          style={{ fontSize: 11, padding: "4px 8px", width: "auto", minWidth: 100 }}
          defaultValue=""
          onChange={(e) => updateTask({ laborerId: e.target.value || null })}
          disabled={loading}
        >
          <option value="">Assign</option>
          {laborers.filter((l) => l.status === "available").map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
      )}
      {nextStatus && (
        <button
          onClick={() => updateTask({ status: nextStatus })}
          className="btn btn-primary btn-sm"
          disabled={loading}
          style={{ fontSize: 11, whiteSpace: "nowrap" }}
        >
          {loading ? "..." : nextLabel}
        </button>
      )}
    </div>
  );
}
