"use client";

import React, { memo } from "react";
import { Handle, Position } from "@xyflow/react";

export type TaskNodeData = {
  title: string;
  dueDate: string; // ISO YYYY-MM-DD
};

function TaskNode({ data }: { data: TaskNodeData }) {
  return (
  <div className="group relative w-[300px] cursor-grab rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm active:cursor-grabbing">
      {/* Left target handle */}
      <Handle id="left" type="target" position={Position.Left} className="!h-3 !w-3 !rounded-full !bg-zinc-300 !border !border-zinc-400" />

      <div className="flex items-center gap-2">
        <div className="flex-1">
          <div className="text-sm font-medium text-zinc-900">
            {data.title}
          </div>
          <div className="mt-0.5 text-xs text-zinc-500">
            Due {new Date(data.dueDate).toLocaleDateString()}
          </div>
        </div>
        {/* Keep space on the right side for aesthetics */}
      </div>

      {/* Right source handle - connections start here */}
      <Handle id="right" type="source" position={Position.Right} className="!h-3 !w-3 !rounded-full !bg-blue-500 !border !border-blue-500 shadow-[0_0_0_2px_rgba(59,130,246,0.2)]" />
    </div>
  );
}

export default memo(TaskNode);
