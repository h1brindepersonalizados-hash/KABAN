import { motion } from "motion/react";
import TaskCard, { Task } from "./TaskCard";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface KanbanColumnProps {
  title: string;
  status: "todo" | "in-progress" | "done";
  tasks: Task[];
  onAddTask: (status: Task["status"]) => void;
  onDeleteTask: (id: string) => void;
  onStatusChange: (id: string, status: Task["status"]) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, status: Task["status"]) => void;
  count: number;
  onClickTask?: (task: Task) => void;
}

export default function KanbanColumn({
  title,
  status,
  tasks,
  onAddTask,
  onDeleteTask,
  onStatusChange,
  onDragOver,
  onDrop,
  count,
  onClickTask,
}: KanbanColumnProps) {
  return (
    <motion.div
      layout
      className="flex-1 flex flex-col min-w-0 md:min-w-[300px] bg-slate-100 rounded-xl"
    >
      {/* Header */}
      <div className="p-3 pb-2 flex justify-between items-center">
        <h2 className="font-semibold text-sm text-slate-700 px-2">
          {title} <span className="text-slate-400 ml-1 font-normal">{count}</span>
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onAddTask(status)}
          className="h-8 w-8 p-0 rounded-md text-slate-500 hover:bg-slate-200 hover:text-slate-700"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </div>

      {/* Tasks Container */}
      <motion.div
        layout
        onDragOver={onDragOver}
        onDrop={(e) => onDrop(e, status)}
        className="flex-1 overflow-y-auto p-2 pt-0 space-y-2 custom-scrollbar min-h-[150px]"
      >
        {tasks.length === 0 ? (
          <div key="empty" className="h-16 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center">
             <span className="text-xs font-medium text-slate-400">Solte tarefas aqui</span>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onDelete={onDeleteTask}
              onStatusChange={onStatusChange}
              onClick={onClickTask}
            />
          ))
        )}
      </motion.div>
    </motion.div>
  );
}
