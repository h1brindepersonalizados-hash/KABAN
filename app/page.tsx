"use client";

import { useState, useEffect, useRef } from "react";
import KanbanColumn from "@/components/KanbanColumn";
import { Task } from "@/components/TaskCard";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import EmojiPicker, { EmojiClickData } from "emoji-picker-react";

const initialTasks: Task[] = [
  { id: "1", title: "Configurar ambiente", description: "Instalar dependências e configurar o projeto Next.js", status: "done" },
  { id: "2", title: "Criar componentes base", description: "Desenvolver componentes de UI como Button, Input", status: "in-progress" },
  { id: "3", title: "Implementar Drag and Drop", description: "Adicionar funcionalidade de arrastar e soltar tarefas", status: "todo" },
];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Form state
  const [isAddingTask, setIsAddingTask] = useState<Task["status"] | null>(null);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [newTaskTime, setNewTaskTime] = useState("");
  const [newTaskDate, setNewTaskDate] = useState("");

  const [view, setView] = useState<'board' | 'backlog' | 'analytics'>('board');
  const [themeColor, setThemeColor] = useState('#ec4899'); // Default to pink
  
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [newTaskEmoji, setNewTaskEmoji] = useState("");

  const colorOptions = ['#0079bf', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

  useEffect(() => {
    const saved = localStorage.getItem("kanban-tasks");
    if (saved) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTasks(JSON.parse(saved));
      } catch (e) {
        setTasks(initialTasks);
      }
    } else {
      setTasks(initialTasks);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("kanban-tasks", JSON.stringify(tasks));
    }
  }, [tasks, isLoaded]);

  const handleAddTask = (status: Task["status"]) => {
    setIsAddingTask(status);
    setEditingTaskId(null);
    setNewTaskTitle("");
    setNewTaskDescription("");
    setNewTaskTime("");
    setNewTaskDate("");
    setNewTaskEmoji("");
  };

  const handleEditTask = (task: Task) => {
    setEditingTaskId(task.id);
    setIsAddingTask(null);
    setNewTaskTitle(task.title);
    setNewTaskDescription(task.description || "");
    setNewTaskTime(task.time || "");
    setNewTaskDate(task.date || "");
    setNewTaskEmoji(task.emoji || "");
  };

  const handleSaveTask = () => {
    if (!newTaskTitle.trim()) return;
    
    if (editingTaskId) {
      setTasks(tasks.map((t) => 
        t.id === editingTaskId 
          ? {
              ...t,
              title: newTaskTitle.trim(),
              description: newTaskDescription.trim(),
              emoji: newTaskEmoji,
              time: newTaskTime,
              date: newTaskDate,
            }
          : t
      ));
    } else if (isAddingTask) {
      const newTask: Task = {
        id: Math.random().toString(36).substring(2, 9),
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim(),
        status: isAddingTask,
        emoji: newTaskEmoji,
        time: newTaskTime,
        date: newTaskDate,
      };
      setTasks([...tasks, newTask]);
    }

    setIsAddingTask(null);
    setEditingTaskId(null);
    setNewTaskTitle("");
    setNewTaskDescription("");
    setNewTaskTime("");
    setNewTaskDate("");
    setNewTaskEmoji("");
    setShowEmojiPicker(false);
  };

  const handleCancelAdd = () => {
    setIsAddingTask(null);
    setEditingTaskId(null);
    setNewTaskTitle("");
    setNewTaskDescription("");
    setNewTaskTime("");
    setNewTaskDate("");
    setNewTaskEmoji("");
    setShowEmojiPicker(false);
  };

  const handleDeleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const handleStatusChange = (id: string, newStatus: Task["status"]) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t)));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
  };

  const handleDrop = (e: React.DragEvent, status: Task["status"]) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/plain");
    if (taskId) {
      handleStatusChange(taskId, status);
    }
  };

  const getSortedTasksByStatus = (status: Task["status"]) => {
    return tasks
      .filter((t) => t.status === status)
      .sort((a, b) => {
        if (a.time && b.time) {
          return a.time.localeCompare(b.time);
        }
        if (a.time) return -1;
        if (b.time) return 1;
        return 0;
      });
  };

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col h-screen font-sans text-slate-800 transition-colors duration-300" style={{ backgroundColor: themeColor }}>
      <header className="h-14 flex items-center justify-between px-4 bg-black/20 shrink-0">
        <div className="flex items-center gap-6 text-white">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight">Quadro Kanban</h1>
          </div>
          <nav className="flex items-center gap-1 overflow-x-auto">
            <button 
              onClick={() => setView('board')}
              className={`text-sm font-medium px-3 py-1.5 rounded transition-colors whitespace-nowrap ${view === 'board' ? 'bg-white/30' : 'hover:bg-white/20'}`}
            >
              Quadro
            </button>
            <button 
              onClick={() => setView('backlog')}
              className={`text-sm font-medium px-3 py-1.5 rounded transition-colors whitespace-nowrap ${view === 'backlog' ? 'bg-white/30' : 'hover:bg-white/20'}`}
            >
              Backlog
            </button>
            <button 
              onClick={() => setView('analytics')}
              className={`text-sm font-medium px-3 py-1.5 rounded transition-colors whitespace-nowrap ${view === 'analytics' ? 'bg-white/30' : 'hover:bg-white/20'}`}
            >
              Analytics
            </button>
          </nav>
        </div>
        <div className="flex items-center gap-4">
           <div className="flex items-center gap-2 mr-4">
             {colorOptions.map((color) => (
               <button
                 key={color}
                 onClick={() => setThemeColor(color)}
                 className={`w-5 h-5 rounded-full border-2 ${themeColor === color ? 'border-white' : 'border-transparent'} hover:scale-110 transition-transform`}
                 style={{ backgroundColor: color }}
                 aria-label={`Change theme to ${color}`}
               />
             ))}
           </div>
           <Button className="bg-white/20 text-white hover:bg-white/30 font-medium" onClick={() => handleAddTask('todo')}>
             + Novo Lembrete
           </Button>
        </div>
      </header>

      {(isAddingTask || editingTaskId) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-semibold mb-4 text-slate-800">{editingTaskId ? "Editar Lembrete" : "Novo Lembrete"}</h3>
            <div className="space-y-4 relative">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Título</label>
                <div className="flex gap-2">
                  <div className="relative flex-shrink-0">
                    <Button 
                      type="button"
                      variant="outline" 
                      className="h-9 w-12 px-0 text-lg"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    >
                      {newTaskEmoji || "😊"}
                    </Button>
                    {showEmojiPicker && (
                      <div className="absolute top-12 left-0 z-50 shadow-xl rounded-lg">
                        <EmojiPicker 
                          onEmojiClick={(e: EmojiClickData) => {
                            setNewTaskEmoji(e.emoji);
                            setShowEmojiPicker(false);
                          }}
                          width={300}
                          height={400}
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <Input
                      autoFocus
                      placeholder="O que você quer lembrar?"
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className="rounded-md"
                    />
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700">Data (opcional)</label>
                  <Input
                    type="date"
                    value={newTaskDate}
                    onChange={(e) => setNewTaskDate(e.target.value)}
                    className="rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700">Horário (opcional)</label>
                  <Input
                    type="time"
                    value={newTaskTime}
                    onChange={(e) => setNewTaskTime(e.target.value)}
                    className="rounded-md"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Observação (opcional)</label>
                <Textarea
                  placeholder="Detalhes adicionais..."
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                  className="rounded-md resize-none"
                  rows={3}
                />
              </div>
              <div className="flex justify-end gap-2 mt-6">
                <Button variant="ghost" onClick={handleCancelAdd} className="text-slate-500 hover:text-slate-700">
                  Cancelar
                </Button>
                <Button onClick={handleSaveTask} disabled={!newTaskTitle.trim()}>
                  Salvar
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <main className="flex-1 flex overflow-hidden">
        {view === 'board' && (
          <div className="flex-1 flex overflow-x-auto overflow-y-hidden p-4 gap-4 items-start">
            <KanbanColumn
              title="A Fazer"
              status="todo"
              tasks={getSortedTasksByStatus("todo")}
              count={getSortedTasksByStatus("todo").length}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onStatusChange={handleStatusChange}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClickTask={handleEditTask}
            />
            <KanbanColumn
              title="Em Andamento"
              status="in-progress"
              tasks={getSortedTasksByStatus("in-progress")}
              count={getSortedTasksByStatus("in-progress").length}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onStatusChange={handleStatusChange}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClickTask={handleEditTask}
            />
            <KanbanColumn
              title="Concluído"
              status="done"
              tasks={getSortedTasksByStatus("done")}
              count={getSortedTasksByStatus("done").length}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onStatusChange={handleStatusChange}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClickTask={handleEditTask}
            />
          </div>
        )}

        {view === 'backlog' && (
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm p-6">
              <h2 className="text-2xl font-bold mb-6 text-slate-800">Backlog de Tarefas</h2>
              <div className="space-y-4">
                {getSortedTasksByStatus('todo').length === 0 ? (
                  <p className="text-slate-500 text-center py-8">Nenhuma tarefa no backlog (A Fazer).</p>
                ) : (
                  getSortedTasksByStatus('todo').map(task => (
                    <div 
                      key={task.id} 
                      className="flex items-start gap-4 p-4 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => handleEditTask(task)}
                    >
                      <div className="flex-1">
                        <h3 className="font-semibold text-slate-800">
                          {task.emoji && <span className="mr-1">{task.emoji}</span>}
                          {task.title}
                        </h3>
                        {(task.time || task.date) && (
                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mt-1">
                            {task.time && <span>⏰ {task.time}</span>}
                            {task.date && <span>📅 {task.date}</span>}
                          </div>
                        )}
                        {task.description && <p className="text-sm text-slate-500 mt-1">{task.description}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={(e) => { e.stopPropagation(); handleStatusChange(task.id, 'in-progress'); }}
                        >
                          Iniciar
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-500 hover:text-red-700 hover:bg-red-50" 
                          onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }}
                        >
                          Excluir
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'analytics' && (
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold mb-6 text-white">Analytics</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-slate-800">{tasks.length}</span>
                  <span className="text-slate-500 font-medium mt-2">Total de Tarefas</span>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-orange-500">{tasks.filter(t => t.status === 'in-progress').length}</span>
                  <span className="text-slate-500 font-medium mt-2">Em Andamento</span>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-6 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-green-500">{tasks.filter(t => t.status === 'done').length}</span>
                  <span className="text-slate-500 font-medium mt-2">Concluídas</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
