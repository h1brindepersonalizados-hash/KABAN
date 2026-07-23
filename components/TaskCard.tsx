import React from "react";
import { motion } from "motion/react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface Task {
  id: string;
  title: string;
  status: "todo" | "in-progress" | "done";
  description?: string;
  emoji?: string;
  time?: string;
  date?: string;
}

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: Task["status"]) => void;
  onClick?: (task: Task) => void;
}

export default function TaskCard({ task, onDelete, onStatusChange, onClick }: TaskCardProps) {
  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", task.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ scale: 1.02 }}
      draggable
      onDragStart={handleDragStart as any}
      onClick={() => onClick?.(task)}
      className="bg-white p-3 rounded-lg shadow-sm border border-border/50 cursor-grab active:cursor-grabbing group hover:shadow-md transition-shadow"
    >
      <div className="flex justify-between items-start gap-2 mb-1">
        <div className="flex flex-col gap-1 w-full">
          {(task.time || task.date) && (
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-1">
              {task.time && <span>⏰ {task.time}</span>}
              {task.date && <span>📅 {task.date}</span>}
            </div>
          )}
          <h3 className="text-sm font-medium text-slate-800 leading-tight">
            {task.emoji && <span className="mr-1">{task.emoji}</span>}
            {task.title}
          </h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500 hover:bg-red-50 shrink-0"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
      {task.description && (
        <p className="text-xs text-slate-500 line-clamp-3 mt-1">
          {task.description}
        </p>
      )}
    </motion.div>
  );
}
