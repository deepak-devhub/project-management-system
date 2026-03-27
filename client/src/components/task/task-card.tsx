/**
 * Task card component - KDS Design
 */

"use client";

import { Task, TaskStatus } from "@/types/task";
import { TASK_STATUS_COLORS, TASK_STATUS_LABELS } from "@/lib/constants";
import Button from "../ui/button";
import { CheckCircle2, Clock, Edit, Trash2 } from "lucide-react";

interface TaskCardProps {
  task: Task;
  onDelete?: (id: number) => void;
  onEdit?: (id: number) => void;
}

export const TaskCard = ({ task, onDelete, onEdit }: TaskCardProps) => {
  const statusColor = TASK_STATUS_COLORS[task.status as keyof typeof TASK_STATUS_COLORS];
  const statusLabel = TASK_STATUS_LABELS[task.status as keyof typeof TASK_STATUS_LABELS];

  const getStatusIcon = () => {
    if (task.status === "done") return <CheckCircle2 size={16} />;
    return <Clock size={16} />;
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 transition-all duration-300 hover:shadow-lg hover:border-slate-300 hover:-translate-y-1 group">
      <div className="flex items-start justify-between mb-3 gap-2">
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-slate-900">{task.title}</h4>
        </div>
        <div className="flex gap-1">
          {onEdit && (
            <button
              onClick={() => onEdit(task.id)}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 hover:text-blue-600"
              title="Edit"
            >
              <Edit size={16} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(task.id)}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600 hover:text-red-600"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-slate-600 text-xs mb-3 line-clamp-2">{task.description}</p>
      )}

      <div className="flex items-center justify-between">
        <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${statusColor}`}>
          {getStatusIcon()}
          {statusLabel}
        </div>
        <div className="text-xs text-slate-500">
          {new Date(task.created_at).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};
