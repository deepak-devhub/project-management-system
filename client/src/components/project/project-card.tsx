/**
 * Project card component - KDS Design
 */

"use client";

import Link from "next/link";
import { Project } from "@/types/project";
import Button from "../ui/button";
import { Folder, Eye, Edit, Trash2 } from "lucide-react";

interface ProjectCardProps {
  project: Project;
  onDelete?: (id: number) => void;
  onEdit?: (id: number) => void;
}

export const ProjectCard = ({ project, onDelete, onEdit }: ProjectCardProps) => {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 transition-all duration-300 hover:shadow-lg hover:border-slate-300 hover:-translate-y-1 group">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0 group-hover:bg-blue-500 transition-colors">
          <Folder size={18} className="text-blue-600 group-hover:text-white transition-colors" />
        </div>
        <div className="flex gap-1">
          {onEdit && (
            <button
              onClick={() => onEdit(project.id)}
              className="p-1 rounded hover:bg-slate-100 transition-colors text-slate-600 hover:text-blue-600"
              title="Edit"
            >
              <Edit size={16} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(project.id)}
              className="p-1 rounded hover:bg-slate-100 transition-colors text-slate-600 hover:text-red-600"
              title="Delete"
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      <h3 className="text-base font-semibold text-slate-900 mb-2">{project.title}</h3>
      <p className="text-slate-600 text-xs mb-3 line-clamp-2">{project.description || "No description"}</p>

      <div className="flex gap-1">
        <Link href={`/auth/admin/projects/${project.id}`} className="flex-1">
          <button className="w-full px-2.5 py-1.5 bg-blue-50 text-blue-600 rounded font-medium text-xs hover:bg-blue-100 transition-colors flex items-center justify-center gap-1.5">
            <Eye size={14} />
            View
          </button>
        </Link>
      </div>
    </div>
  );
};
