"use client";

import "@xyflow/react/dist/style.css";
import {
  ReactFlow,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Edge,
  type Node,
} from "@xyflow/react";
import { useEffect, useMemo, useState } from "react";
import TaskNode, { type TaskNodeData } from "@/components/nodes/TaskNode";
import { formatDayLabel, toISODate } from "@/lib/date";
import { fetchTasks, type ApiTask } from "@/lib/api";

type Task = { id: string; title: string; dueDate: string };

const COL_WIDTH = 340;
const ROW_HEIGHT = 120;
const NODE_WIDTH = 300; // must match TaskNode width
const HEADER_H = 56;

const nodeTypes = { taskNode: TaskNode } as const;

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const apiItems = await fetchTasks();
        if (!mounted) return;
        const mapped: Task[] = apiItems.map((t: ApiTask) => ({
          id: String(t.id),
          title: t.title,
          dueDate: t.due_date ?? new Date().toISOString().slice(0, 10),
        }));
        setTasks(mapped);
      } catch (e: any) {
        if (mounted) setError(e?.message || "Failed to load tasks");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const days = useMemo(() => {
    const uniq = Array.from(new Set(tasks.map((t) => t.dueDate))).sort();
    return uniq.map((iso) => new Date(iso));
  }, [tasks]);

  const [nodes, setNodes, onNodesChange] = useNodesState<Node<TaskNodeData>>([]);

  // Reconcile nodes when tasks or day buckets change: keep positions of existing nodes, layout new ones.
  useEffect(() => {
    if (!tasks.length) {
      setNodes([]);
      return;
    }
    const existingPos = new Map(nodes.map((n) => [n.id, n.position]));
    const rowIndexInDay: Record<string, number> = {};

    const calcRowIndex = (due: string, id: string) => {
      const key = due;
      const curr = rowIndexInDay[key] || 0;
      rowIndexInDay[key] = curr + 1;
      return curr;
    };

    const nextNodes: Node<TaskNodeData>[] = tasks.map((t) => {
      const dayIndex = Math.max(0, days.findIndex((d) => toISODate(d) === t.dueDate));
      const defRow = calcRowIndex(t.dueDate, t.id);
      const defPos = {
        x: dayIndex * COL_WIDTH + (COL_WIDTH - NODE_WIDTH) / 2,
        y: HEADER_H + defRow * ROW_HEIGHT,
      };
      return {
        id: t.id,
        type: "taskNode",
        position: existingPos.get(t.id) ?? defPos,
        data: { title: t.title, dueDate: t.dueDate },
      } satisfies Node<TaskNodeData>;
    });
    setNodes(nextNodes);
  }, [tasks, days]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([
    { id: "eA-C", source: "A", target: "C", type: "smoothstep" },
    { id: "eB-E", source: "B", target: "E", type: "smoothstep" },
    { id: "eC-E", source: "C", target: "E", type: "smoothstep" },
    { id: "eD-F", source: "D", target: "F", type: "smoothstep" },
  ]);

  const onConnect = (params: Connection) =>
    setEdges((eds) => addEdge({ ...params, type: "smoothstep" }, eds));

  const snapNodePosition = (pos: { x: number; y: number }) => {
    const col = Math.round(pos.x / COL_WIDTH);
    const clampedCol = Math.max(0, Math.min(days.length - 1, col));
    const snapX = clampedCol * COL_WIDTH + (COL_WIDTH - NODE_WIDTH) / 2;

    const row = Math.round((pos.y - HEADER_H) / ROW_HEIGHT);
    const snapY = HEADER_H + Math.max(0, row) * ROW_HEIGHT;
    return { x: snapX, y: snapY };
  };

  const onNodeDrag = (_evt: React.MouseEvent, node: Node) => {
    const snapped = snapNodePosition(node.position);
    setNodes((ns) => ns.map((n) => (n.id === node.id ? { ...n, position: snapped } : n)));
  };

  const onNodeDragStop: Parameters<typeof ReactFlow>[0]["onNodeDragStop"] = (_evt, node) => {
    const snapped = snapNodePosition(node.position);
    setNodes((ns) => ns.map((n) => (n.id === node.id ? { ...n, position: snapped } : n)));
  };

  // Column headers overlay
  const header = (
    <div className="pointer-events-none absolute left-0 top-0 z-20 flex w-full" style={{ height: HEADER_H }}>
      {days.map((d, idx) => (
        <div
          key={idx}
          className="flex-1 border-r border-zinc-200 px-4 text-xs font-medium text-zinc-600"
          style={{ minWidth: COL_WIDTH }}
        >
          <div className="mt-4">{formatDayLabel(d)}</div>
        </div>
      ))}
    </div>
  );

  const columnsOverlay = (
    <div className="pointer-events-none absolute inset-0 z-0 flex">
      {days.map((_, idx) => (
        <div
          key={idx}
          style={{ width: COL_WIDTH }}
          className={(idx % 2 === 1 ? "bg-zinc-50 " : "bg-white ") + "border-r border-zinc-200"}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-zinc-50 p-8 font-sans">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-4 flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">TaskWeave</h1>
        </div>
        <div className="relative overflow-auto rounded-2xl border border-zinc-200 bg-white shadow-sm">
          <div className="relative" style={{ width: Math.max(days.length, 1) * COL_WIDTH, height: "72vh" }}>
            {columnsOverlay}
            {header}
            <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
              onNodeDrag={onNodeDrag}
              onNodeDragStop={onNodeDragStop}
            nodeTypes={nodeTypes}
              proOptions={{ hideAttribution: true }}
              defaultEdgeOptions={{ animated: false }}
              panOnScroll={false}
              zoomOnScroll={false}
              zoomOnPinch={false}
              panOnDrag={false}
              minZoom={1}
              maxZoom={1}
              defaultViewport={{ x: 0, y: 0, zoom: 1 }}
              className="relative z-10 [&_.react-flow__renderer]:pt-14"
            />
            {loading && (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-white/60 text-sm text-zinc-600">
                Loading tasks…
              </div>
            )}
            {!!error && !loading && (
              <div className="absolute inset-x-0 top-2 z-20 mx-auto w-max rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-700">
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
