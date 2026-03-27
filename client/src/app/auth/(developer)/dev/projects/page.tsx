"use client";

/**
 * Developer Projects page - shows all projects with assigned tasks
 * Lists projects and their tasks grouped by project
 */

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useDebounce } from "@/hooks/useDebounce";
import { ChevronDown, ChevronUp, RefreshCw, Package, ListTodo, CheckCircle } from "lucide-react";
import { Pagination } from "@/components/common/pagination";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done";
  project_id: number;
  assigned_to: number | null;
  due_date: string | null;
  created_at: string;
}

interface Project {
  id: number;
  name: string;
  description: string | null;
  created_at: string;
}

interface ProjectWithTasks {
  project: Project;
  tasks: Task[];
}

export default function DeveloperProjectsPage() {
  const user = useAuthStore((state) => state.user);
  const [projectsWithTasks, setProjectsWithTasks] = useState<ProjectWithTasks[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedProjects, setExpandedProjects] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    fetchProjectsWithTasks();
  }, [debouncedSearchQuery, currentPage, itemsPerPage]);

  const fetchProjectsWithTasks = async () => {
    try {
      setIsLoading(true);
      const skip = (currentPage - 1) * itemsPerPage;
      const params = new URLSearchParams({
        skip: skip.toString(),
        limit: itemsPerPage.toString(),
      });
      if (debouncedSearchQuery) {
        params.append("search", debouncedSearchQuery);
      }

      // Get projects with tasks in a single API call
      const response = await api.get<any>(`/projects/my/projects-with-tasks?${params}`);
      const grouped: ProjectWithTasks[] = response.data || [];

      setProjectsWithTasks(grouped);
      setTotal(grouped.length);
      setTotalPages(Math.ceil(grouped.length / itemsPerPage));
      setError(null);
    } catch (err) {
      setError("Failed to load your projects");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleProjectExpanded = (projectId: number) => {
    const newExpanded = new Set(expandedProjects);
    if (newExpanded.has(projectId)) {
      newExpanded.delete(projectId);
    } else {
      newExpanded.add(projectId);
    }
    setExpandedProjects(newExpanded);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "done":
        return { bg: "#d1fae5", text: "#065f46" };
      case "in_progress":
        return { bg: "#fef3c7", text: "#92400e" };
      default:
        return { bg: "#f3f4f6", text: "#374151" };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "todo":
        return "To Do";
      case "in_progress":
        return "In Progress";
      case "done":
        return "Done";
      default:
        return status;
    }
  };

  return (
    <div style={{ padding: "0" }}>
      {/* Header */}
      <div style={{ marginBottom: "1.25rem" }}>
        <h1 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#111827", marginBottom: "0.25rem" }}>
          My Projects
        </h1>
        <p style={{ fontSize: "0.75rem", color: "#6b7280" }}>
          View all your assigned projects and their tasks
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div style={{
          padding: "0.75rem",
          backgroundColor: "#fee2e2",
          border: "1px solid #fecaca",
          borderRadius: "0.375rem",
          color: "#991b1b",
          marginBottom: "1rem",
          fontSize: "0.75rem"
        }}>
          {error}
        </div>
      )}

      {/* Stat Cards */}
      {!isLoading && projectsWithTasks.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "1.25rem" }}>
          {/* Total Projects */}
          <div style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.5rem", padding: "1rem", display: "flex", gap: "1rem" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "0.375rem", backgroundColor: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Package size={20} color="#6b7280" />
            </div>
            <div>
              <p style={{ fontSize: "0.75rem", color: "#6b7280", margin: "0 0 0.25rem 0" }}>Total Projects</p>
              <p style={{ fontSize: "1.875rem", fontWeight: "bold", color: "#111827", margin: 0 }}>{projectsWithTasks.length}</p>
            </div>
          </div>

          {/* Total Tasks */}
          <div style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.5rem", padding: "1rem", display: "flex", gap: "1rem" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "0.375rem", backgroundColor: "#fef3c7", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <ListTodo size={20} color="#b45309" />
            </div>
            <div>
              <p style={{ fontSize: "0.75rem", color: "#6b7280", margin: "0 0 0.25rem 0" }}>Total Tasks</p>
              <p style={{ fontSize: "1.875rem", fontWeight: "bold", color: "#111827", margin: 0 }}>{projectsWithTasks.reduce((sum, item) => sum + item.tasks.length, 0)}</p>
            </div>
          </div>

          {/* Completed Tasks */}
          <div style={{ backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.5rem", padding: "1rem", display: "flex", gap: "1rem" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "0.375rem", backgroundColor: "#d1fae5", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <CheckCircle size={20} color="#059669" />
            </div>
            <div>
              <p style={{ fontSize: "0.75rem", color: "#6b7280", margin: "0 0 0.25rem 0" }}>Completed Tasks</p>
              <p style={{ fontSize: "1.875rem", fontWeight: "bold", color: "#111827", margin: 0 }}>{projectsWithTasks.reduce((sum, item) => sum + item.tasks.filter(t => t.status === "done").length, 0)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Search and Refresh */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem", alignItems: "flex-end" }}>
        {/* Search */}
        <div style={{ flex: 1 }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>
            Search Projects
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              e.preventDefault();
              setSearchQuery(e.target.value);
            }}
            placeholder="Search by project name..."
            style={{
              width: "100%",
              padding: "0.375rem 0.625rem",
              borderRadius: "0.375rem",
              border: "1px solid #d1d5db",
              fontSize: "0.75rem",
              boxSizing: "border-box",
              outline: "none",
              transition: "all 0.2s ease"
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = "#2563eb";
              e.currentTarget.style.backgroundColor = "#ffffff";
              e.currentTarget.style.boxShadow = "0 0 0 3px rgba(37, 99, 235, 0.1)";
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = "#d1d5db";
              e.currentTarget.style.backgroundColor = "#ffffff";
              e.currentTarget.style.boxShadow = "none";
            }}
          />
        </div>

        {/* Refresh Button */}
        <button
          onClick={() => fetchProjectsWithTasks()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.375rem",
            padding: "0.375rem 0.75rem",
            border: "1px solid #d1d5db",
            borderRadius: "0.375rem",
            backgroundColor: "#ffffff",
            fontSize: "0.75rem",
            fontWeight: "500",
            cursor: "pointer",
            color: "#6b7280",
            transition: "all 0.2s",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = "#f9fafb";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = "#ffffff";
          }}
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div style={{ padding: "1.5rem", textAlign: "center", color: "#6b7280", fontSize: "0.75rem" }}>
          Loading your projects...
        </div>
      )}

      {/* No Projects */}
      {!isLoading && projectsWithTasks.length === 0 && (
        <div style={{
          padding: "2rem 1.5rem",
          minHeight: "120px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          backgroundColor: "#ffffff",
          borderRadius: "0.5rem",
          border: "1px solid #e5e7eb",
          color: "#6b7280",
          fontSize: "0.75rem"
        }}>
          {debouncedSearchQuery ? "No projects match your search" : "No projects found"}
        </div>
      )}

      {/* Projects List */}
      {!isLoading && projectsWithTasks.length > 0 && (
        <>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1rem" }}>
            {projectsWithTasks.map((item) => (
              <div
                key={item.project.id}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "0.5rem",
                  overflow: "hidden"
                }}
              >
                {/* Project Header */}
                <button
                  onClick={() => toggleProjectExpanded(item.project.id)}
                  style={{
                    width: "100%",
                    padding: "0.75rem 1rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: "#f9fafb",
                    border: "none",
                    cursor: "pointer",
                    transition: "background-color 0.2s ease"
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#f3f4f6"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#f9fafb"; }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flex: 1, textAlign: "left" }}>
                    <div>
                      <h3 style={{ fontSize: "0.875rem", fontWeight: "600", color: "#111827", margin: "0 0 0.125rem 0" }}>
                        {item.project.name}
                      </h3>
                      <p style={{ fontSize: "0.875rem", color: "#6b7280", margin: 0 }}>
                        {item.tasks.length} task{item.tasks.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <span style={{ fontSize: "0.875rem", color: "#6b7280" }}>
                      {item.tasks.filter(t => t.status === "done").length}/{item.tasks.length}
                    </span>
                    {expandedProjects.has(item.project.id) ? (
                      <ChevronUp size={20} color="#6b7280" />
                    ) : (
                      <ChevronDown size={20} color="#6b7280" />
                    )}
                  </div>
                </button>

                {/* Project Tasks */}
                {expandedProjects.has(item.project.id) && (
                  <div style={{ borderTop: "1px solid #e5e7eb" }}>
                    {item.tasks.length === 0 ? (
                      <div style={{
                        padding: "1rem",
                        textAlign: "center",
                        color: "#6b7280",
                        fontSize: "0.75rem"
                      }}>
                        No tasks yet
                      </div>
                    ) : (
                      <div>
                        {item.tasks.map((task, index) => (
                          <div
                            key={task.id}
                            style={{
                              padding: "0.75rem 1rem",
                              borderTop: index > 0 ? "1px solid #f3f4f6" : "none",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "flex-start",
                              gap: "0.75rem"
                            }}
                            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#f9fafb"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}
                          >
                            <div style={{ flex: 1 }}>
                              <h4 style={{ fontSize: "0.875rem", fontWeight: "500", color: "#111827", margin: "0 0 0.25rem 0" }}>
                                {task.title}
                              </h4>
                              {task.description && (
                                <p style={{ fontSize: "0.75rem", color: "#6b7280", margin: "0 0 0.5rem 0", lineHeight: "1.4" }}>
                                  {task.description}
                                </p>
                              )}
                              {task.due_date && (
                                <p style={{ fontSize: "0.75rem", color: "#6b7280", margin: 0 }}>
                                  Due: {new Date(task.due_date).toLocaleDateString()}
                                </p>
                              )}
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                              <span
                                style={{
                                  padding: "0.25rem 0.75rem",
                                  borderRadius: "9999px",
                                  fontSize: "0.75rem",
                                  fontWeight: "600",
                                  backgroundColor: getStatusColor(task.status).bg,
                                  color: getStatusColor(task.status).text,
                                  whiteSpace: "nowrap"
                                }}
                              >
                                {getStatusLabel(task.status)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Pagination */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            itemsPerPage={itemsPerPage}
            totalItems={total}
            onItemsPerPageChange={(newItemsPerPage) => {
              setItemsPerPage(newItemsPerPage);
              setCurrentPage(1);
            }}
          />
        </>
      )}
    </div>
  );
}
