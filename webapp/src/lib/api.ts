export type ApiTask = {
  id: number | string;
  title: string;
  due_date: string | null;
  done: boolean;
  created_at: string;
  updated_at: string;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";

export async function fetchTasks(): Promise<ApiTask[]> {
  const res = await fetch(`${API_BASE}/api/tasks/`, { cache: "no-store" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to fetch tasks: ${res.status} ${text}`);
  }
  return res.json();
}
