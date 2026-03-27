/**
 * Project list component
 */

"use client";

import { Project } from "@/types/project";
import { Loader } from "../common/loader";
import { ProjectCard } from "./project-card";

interface ProjectListProps {
  projects: Project[];
  isLoading: boolean;
  onDelete?: (id: number) => void;
  onEdit?: (id: number) => void;
}

export const ProjectList = ({
  projects,
  isLoading,
  onDelete,
  onEdit,
}: ProjectListProps) => {
  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <Loader />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 text-lg">No projects yet. Create one to get started!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
};
