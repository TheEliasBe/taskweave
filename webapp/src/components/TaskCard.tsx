"use client";

import React, { forwardRef } from "react";

export type Task = {
  id: string;
  title: string;
  dueDate: string; // ISO date YYYY-MM-DD
};

type Props = {
  task: Task;
  onStartLink: (taskId: string, e: React.MouseEvent) => void;
  onDropLink: (taskId: string, e: React.MouseEvent) => void;
};

const TaskCard = forwardRef<HTMLDivElement, Props>(function TaskCard(
  { task, onStartLink, onDropLink },
  ref
) {
  return (
    <div
      ref={ref}
      onMouseUp={(e) => onDropLink(task.id, e)}
      className="group relative rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-sm hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
        {task.title}
      </div>
      <div className="mt-1 text-xs text-zinc-500">
        Due {new Date(task.dueDate).toLocaleDateString()}
      </div>

      {/* Drag handle */}
      <button
        aria-label="Create dependency"
        data-anchor="right"
        onMouseDown={(e) => onStartLink(task.id, e)}
        className="absolute -right-2 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full border border-zinc-300 bg-white transition-colors group-hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800"
      />

      {/* Left anchor indicator for nicer drops */}
      <div className="pointer-events-none absolute -left-2 top-1/2 h-3 w-3 -translate-y-1/2 rounded-full border border-transparent bg-transparent group-hover:border-zinc-300 dark:group-hover:border-zinc-700" />
    </div>
  );
});

export default TaskCard;
