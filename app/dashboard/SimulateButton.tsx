"use client";

import { Satellite } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SimulateButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSimulate() {
    setLoading(true);
    try {
      await fetch("/api/simulate", { method: "POST" });
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <button onClick={handleSimulate} className="btn btn-primary" disabled={loading}>
      <Satellite size={16} />
      {loading ? "Simulating..." : "Simulate Fault"}
    </button>
  );
}
