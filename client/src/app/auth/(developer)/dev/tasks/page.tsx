/**
 * Developer Tasks page - shows only tasks assigned to the developer
 */

"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useDebounce } from "@/hooks/useDebounce";
import { RefreshCw, AlertCircle, Clock, CheckCircle, Edit2 } from "lucide-react";
import { Pagination } from "@/components/common/pagination";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done";
  project_id: number;
  project?: { id: number; name: string };
  assigned_to: number | null;
  due_date: string | null;
  created_at: string;
}

interface Project {
  id: number;
  name: string;
}

export default function DeveloperTasksPage() {
  const user = useAuthStore((state) => state.user);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterProject, setFilterProject] = useState<string>("all");
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [taskStatusDropdownOpen, setTaskStatusDropdownOpen] = useState<number | null>(null);
  const [editModalOpen, setEditModalOpen] = useState<number | null>(null);
  const [editModalStatusDropdown, setEditModalStatusDropdown] = useState(false);

  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    fetchTasks();
  }, [debouncedSearchQuery, filterStatus, filterProject, currentPage, itemsPerPage]);

  const fetchProjects = async () => {
    if (projects.length > 0 || projectsLoading) return;
    try {
      setProjectsLoading(true);
      const response = await api.get<any>(`/projects/my/projects?skip=0&limit=100`);
      setProjects(response.data.items || []);
    } catch (err) {
      console.error("Failed to load projects", err);
    } finally {
      setProjectsLoading(false);
    }
  };

  const fetchTasks = async () => {
    try {
      setIsLoading(true);
      const skip = (currentPage - 1) * itemsPerPage;
      const params = new URLSearchParams({
        skip: skip.toString(),
        limit: itemsPerPage.toString(),
        assigned_to: user?.id.toString() || "",
      });

      if (debouncedSearchQuery) {
        params.append("search", debouncedSearchQuery);
      }

      if (filterProject !== "all") {
        params.append("project_id", filterProject);
      }

      const response = await api.get<any>(`/tasks?${params}`);
      let tasks = response.data.items || [];

      // Client-side filter by status
      if (filterStatus !== "all") {
        tasks = tasks.filter((t: Task) => t.status === filterStatus);
      }

      setTasks(tasks);
      setTotal(response.data.total || 0);
      setTotalPages(response.data.total_pages || 0);
      setError(null);
    } catch (err) {
      setError("Failed to load your tasks");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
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

  const updateTaskStatus = async (taskId: number, newStatus: string) => {
    try {
      await api.put(`/tasks/${taskId}/status`, { status: newStatus });
      setError(null);
      fetchTasks();
    } catch (err: any) {
      console.error("Failed to update task status", err);
      const errorMessage = err.response?.data?.message || err.response?.data?.detail || "Failed to update task status";
      setError(errorMessage);
    }
  };

  return (
    <div style={{ padding: "0" }}>
      {/* Header */}
      <div style={{ marginBottom: "1.25rem" }}>
        <h1 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#111827", marginBottom: "0.25rem" }}>
          My Tasks
        </h1>
        <p style={{ fontSize: "0.75rem", color: "#6b7280" }}>
          View and manage your assigned tasks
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
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "1rem",
        marginBottom: "1.25rem",
      }}>
        {/* Total Tasks */}
        <div style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "0.5rem",
          padding: "1rem",
          display: "flex",
          alignItems: "flex-start",
          gap: "1rem",
        }}>
          <div style={{
            width: "40px",
            height: "40px",
            borderRadius: "0.375rem",
            backgroundColor: "#f3f4f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}>
            <AlertCircle size={20} color="#6b7280" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: "0.875rem",
              color: "#6b7280",
              margin: "0 0 0.5rem 0",
            }}>
              Total Tasks
            </p>
            <p style={{
              fontSize: "1.875rem",
              fontWeight: "bold",
              color: "#111827",
              margin: 0,
            }}>
              {tasks.length}
            </p>
          </div>
        </div>

        {/* In Progress */}
        <div style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "0.5rem",
          padding: "1rem",
          display: "flex",
          alignItems: "flex-start",
          gap: "1rem",
        }}>
          <div style={{
            width: "40px",
            height: "40px",
            borderRadius: "0.375rem",
            backgroundColor: "#fef3c7",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}>
            <Clock size={20} color="#b45309" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: "0.875rem",
              color: "#6b7280",
              margin: "0 0 0.5rem 0",
            }}>
              In Progress
            </p>
            <p style={{
              fontSize: "1.875rem",
              fontWeight: "bold",
              color: "#b45309",
              margin: 0,
            }}>
              {tasks.filter(t => t.status === "in_progress").length}
            </p>
          </div>
        </div>

        {/* Completed */}
        <div style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "0.5rem",
          padding: "1rem",
          display: "flex",
          alignItems: "flex-start",
          gap: "1rem",
        }}>
          <div style={{
            width: "40px",
            height: "40px",
            borderRadius: "0.375rem",
            backgroundColor: "#d1fae5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}>
            <CheckCircle size={20} color="#059669" />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: "0.875rem",
              color: "#6b7280",
              margin: "0 0 0.5rem 0",
            }}>
              Completed
            </p>
            <p style={{
              fontSize: "1.875rem",
              fontWeight: "bold",
              color: "#059669",
              margin: 0,
            }}>
              {tasks.filter(t => t.status === "done").length}
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div style={{ display: "flex", gap: "0.75rem", marginBottom: "1rem", alignItems: "flex-end" }}>
        {/* Search */}
        <div style={{ flex: 1 }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>
            Search Tasks
          </label>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              e.preventDefault();
              setSearchQuery(e.target.value);
            }}
            placeholder="Search by title or description..."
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

        {/* Project Filter */}
        <div style={{ minWidth: "150px", position: "relative" }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>Project</label>
          <button
            type="button"
            onClick={() => {
              setProjectDropdownOpen(!projectDropdownOpen);
              setStatusDropdownOpen(false);
              if (!projectDropdownOpen) {
                fetchProjects();
              }
            }}
            style={{
              width: "100%",
              padding: "0.375rem 0.625rem",
              border: "1px solid #e5e7eb",
              borderRadius: "0.375rem",
              fontSize: "0.75rem",
              backgroundColor: "#ffffff",
              cursor: "pointer",
              textAlign: "left",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#d1d5db";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e5e7eb";
            }}
          >
            <span style={{ color: filterProject ? "#111827" : "#9ca3af" }}>
              {filterProject === "all" ? "All Projects" : projects.find(p => p.id.toString() === filterProject)?.name || "All Projects"}
            </span>
            <span style={{ fontSize: "0.625rem", transform: projectDropdownOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}>▼</span>
          </button>
          {projectDropdownOpen && (
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", marginTop: "0.25rem", zIndex: 1000, boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)" }}>
              {projectsLoading ? (
                <div style={{ padding: "0.375rem 0.625rem", color: "#6b7280", fontSize: "0.75rem" }}>Loading...</div>
              ) : (
                [
                  { id: "all", name: "All Projects" },
                  ...projects
                ].map(project => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => {
                      setFilterProject(project.id.toString());
                      setProjectDropdownOpen(false);
                      setCurrentPage(1);
                    }}
                    style={{
                      display: "block",
                      width: "100%",
                      textAlign: "left",
                      padding: "0.375rem 0.625rem",
                      backgroundColor: filterProject === project.id.toString() ? "#dbeafe" : "#ffffff",
                      border: "none",
                      cursor: "pointer",
                      fontSize: "0.75rem",
                      color: filterProject === project.id.toString() ? "#2563eb" : "#111827",
                      fontWeight: filterProject === project.id.toString() ? "600" : "400",
                      transition: "all 0.15s ease"
                    }}
                    onMouseEnter={(e) => {
                      if (filterProject !== project.id.toString()) {
                        e.currentTarget.style.backgroundColor = "#f3f4f6";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (filterProject !== project.id.toString()) {
                        e.currentTarget.style.backgroundColor = "#ffffff";
                      }
                    }}
                  >
                    {project.name}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Status Filter */}
        <div style={{ minWidth: "150px", position: "relative" }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>Status</label>
          <button
            type="button"
            onClick={() => {
              setStatusDropdownOpen(!statusDropdownOpen);
              setProjectDropdownOpen(false);
            }}
            style={{
              width: "100%",
              padding: "0.375rem 0.625rem",
              border: "1px solid #e5e7eb",
              borderRadius: "0.375rem",
              fontSize: "0.75rem",
              backgroundColor: "#ffffff",
              cursor: "pointer",
              textAlign: "left",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              transition: "all 0.2s ease"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#d1d5db";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#e5e7eb";
            }}
          >
            <span style={{ color: filterStatus ? "#111827" : "#9ca3af" }}>
              {filterStatus === "all" ? "All Status" : filterStatus === "todo" ? "To Do" : filterStatus === "in_progress" ? "In Progress" : "Done"}
            </span>
            <span style={{ fontSize: "0.625rem", transform: statusDropdownOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s ease" }}>▼</span>
          </button>
          {statusDropdownOpen && (
            <div style={{ position: "absolute", top: "100%", left: 0, right: 0, backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", marginTop: "0.25rem", zIndex: 1000, boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)" }}>
              {[
                { id: "all", label: "All Status" },
                { id: "todo", label: "To Do" },
                { id: "in_progress", label: "In Progress" },
                { id: "done", label: "Done" }
              ].map(status => (
                <button
                  key={status.id}
                  type="button"
                  onClick={() => {
                    setFilterStatus(status.id);
                    setStatusDropdownOpen(false);
                    setCurrentPage(1);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.375rem 0.625rem",
                    backgroundColor: filterStatus === status.id ? "#dbeafe" : "#ffffff",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.75rem",
                    color: filterStatus === status.id ? "#2563eb" : "#111827",
                    fontWeight: filterStatus === status.id ? "600" : "400",
                    transition: "all 0.15s ease"
                  }}
                  onMouseEnter={(e) => {
                    if (filterStatus !== status.id) {
                      e.currentTarget.style.backgroundColor = "#f3f4f6";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (filterStatus !== status.id) {
                      e.currentTarget.style.backgroundColor = "#ffffff";
                    }
                  }}
                >
                  {status.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Refresh Button */}
        <button
          onClick={() => fetchTasks()}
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
          Loading your tasks...
        </div>
      )}

      {/* No Tasks */}
      {!isLoading && tasks.length === 0 && (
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
          {debouncedSearchQuery ? "No tasks match your search" : (filterStatus !== "all" || filterProject !== "all") ? "No tasks match your filters" : "No tasks assigned to you yet"}
        </div>
      )}

      {/* Tasks Table */}
      {!isLoading && tasks.length > 0 && (
        <>
          <div style={{ overflowX: "auto", borderRadius: "0.5rem", border: "1px solid #e5e7eb", marginBottom: "1rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", backgroundColor: "#ffffff" }}>
              <thead>
                <tr style={{ backgroundColor: "#f3f4f6", borderBottom: "2px solid #e5e7eb" }}>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontWeight: "600", color: "#111827", fontSize: "0.75rem" }}>Title</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontWeight: "600", color: "#111827", fontSize: "0.75rem" }}>Project</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontWeight: "600", color: "#111827", fontSize: "0.75rem" }}>Status</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontWeight: "600", color: "#111827", fontSize: "0.75rem" }}>Due Date</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontWeight: "600", color: "#111827", fontSize: "0.75rem" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((task, idx) => (
                  <tr
                    key={task.id}
                    style={{
                      borderBottom: "1px solid #e5e7eb",
                      backgroundColor: idx % 2 === 0 ? "#ffffff" : "#f9fafb"
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#f9fafb"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = idx % 2 === 0 ? "#ffffff" : "#f9fafb"; }}
                  >
                    <td style={{ padding: "0.75rem", color: "#111827", fontSize: "0.75rem" }}>
                      <div style={{ fontWeight: "500" }}>{task.title}</div>
                      {task.description && (
                        <div style={{ fontSize: "0.75rem", color: "#6b7280", marginTop: "0.25rem" }}>
                          {task.description.substring(0, 50)}...
                        </div>
                      )}
                    </td>
                    <td style={{ padding: "0.75rem", color: "#111827", fontSize: "0.75rem" }}>
                      {task.project?.name || "Unknown"}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.75rem", position: "relative" }}>
                      <div style={{ position: "relative", display: "inline-block", width: "100%" }}>
                        <button
                          type="button"
                          onClick={() => setTaskStatusDropdownOpen(taskStatusDropdownOpen === task.id ? null : task.id)}
                          style={{
                            display: "inline-block",
                            padding: "0.25rem 0.75rem",
                            backgroundColor: getStatusColor(task.status).bg,
                            color: getStatusColor(task.status).text,
                            borderRadius: "0.25rem",
                            fontSize: "0.75rem",
                            fontWeight: "500",
                            border: "none",
                            cursor: "pointer",
                            transition: "all 0.2s ease"
                          }}
                        >
                          {getStatusLabel(task.status)}
                        </button>
                        {taskStatusDropdownOpen === task.id && (
                          <div
                            onClick={(e) => e.stopPropagation()}
                            style={{
                              position: "absolute",
                              top: "100%",
                              left: "0",
                              backgroundColor: "#ffffff",
                              border: "1px solid #e5e7eb",
                              borderRadius: "0.375rem",
                              marginTop: "0.25rem",
                              zIndex: 1000,
                              minWidth: "120px",
                              boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
                            }}
                          >
                            {["todo", "in_progress", "done"].map((status) => (
                              <button
                                key={status}
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  updateTaskStatus(task.id, status);
                                  setTaskStatusDropdownOpen(null);
                                }}
                                style={{
                                  display: "block",
                                  width: "100%",
                                  padding: "0.5rem 0.75rem",
                                  backgroundColor: task.status === status ? "#dbeafe" : "#ffffff",
                                  color: task.status === status ? "#2563eb" : "#111827",
                                  border: "none",
                                  textAlign: "left",
                                  fontSize: "0.75rem",
                                  cursor: "pointer",
                                  fontWeight: task.status === status ? "600" : "400",
                                  transition: "all 0.15s ease"
                                }}
                                onMouseEnter={(e) => {
                                  if (task.status !== status) {
                                    e.currentTarget.style.backgroundColor = "#f3f4f6";
                                  }
                                }}
                                onMouseLeave={(e) => {
                                  if (task.status !== status) {
                                    e.currentTarget.style.backgroundColor = "#ffffff";
                                  }
                                }}
                              >
                                {getStatusLabel(status)}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: "0.75rem", color: "#6b7280", fontSize: "0.75rem" }}>
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : "—"}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.75rem" }}>
                      <button
                        type="button"
                        onClick={() => setEditModalOpen(task.id)}
                        style={{
                          padding: "0.375rem",
                          backgroundColor: "#dbeafe",
                          color: "#1e40af",
                          border: "none",
                          borderRadius: "0.375rem",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s ease"
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#bfdbfe";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#dbeafe";
                        }}
                        title="Edit task"
                      >
                        <Edit2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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

      {/* Edit Task Modal */}
      {editModalOpen && (
        <div
          onClick={() => setEditModalOpen(null)}
          style={{
            position: "fixed",
            inset: "0",
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "0.5rem",
              padding: "2rem",
              maxWidth: "400px",
              width: "90%",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)"
            }}
          >
            <h2 style={{ fontSize: "1.125rem", fontWeight: "bold", marginBottom: "1rem", color: "#111827" }}>
              Update Task Status
            </h2>

            {tasks.find(t => t.id === editModalOpen) && (
              <div>
                <p style={{ fontSize: "0.875rem", color: "#6b7280", marginBottom: "1.5rem" }}>
                  <strong>{tasks.find(t => t.id === editModalOpen)?.title}</strong>
                </p>

                <div style={{ marginBottom: "1.5rem" }}>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.5rem" }}>
                    Status
                  </label>
                  <div style={{ position: "relative" }}>
                    <button
                      type="button"
                      onClick={() => setEditModalStatusDropdown(!editModalStatusDropdown)}
                      style={{
                        width: "100%",
                        padding: "0.5rem 0.75rem",
                        border: "1px solid #e5e7eb",
                        borderRadius: "0.375rem",
                        fontSize: "0.75rem",
                        backgroundColor: "#ffffff",
                        textAlign: "left",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center"
                      }}
                    >
                      {getStatusLabel(tasks.find(t => t.id === editModalOpen)?.status || "todo")}
                      <span>▼</span>
                    </button>
                    {editModalStatusDropdown && (
                      <div
                        style={{
                          position: "absolute",
                          top: "100%",
                          left: "0",
                          right: "0",
                          backgroundColor: "#ffffff",
                          border: "1px solid #e5e7eb",
                          borderRadius: "0.375rem",
                          marginTop: "0.25rem",
                          zIndex: 10000,
                          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)"
                        }}
                      >
                        {["todo", "in_progress", "done"].map((status) => (
                          <button
                            key={status}
                            type="button"
                            onMouseDown={(e) => {
                              e.preventDefault();
                              updateTaskStatus(editModalOpen, status);
                              setEditModalStatusDropdown(false);
                              setEditModalOpen(null);
                            }}
                            style={{
                              display: "block",
                              width: "100%",
                              padding: "0.5rem 0.75rem",
                              backgroundColor: tasks.find(t => t.id === editModalOpen)?.status === status ? "#dbeafe" : "#ffffff",
                              color: tasks.find(t => t.id === editModalOpen)?.status === status ? "#2563eb" : "#111827",
                              border: "none",
                              textAlign: "left",
                              fontSize: "0.75rem",
                              cursor: "pointer",
                              fontWeight: tasks.find(t => t.id === editModalOpen)?.status === status ? "600" : "400",
                              transition: "all 0.15s ease"
                            }}
                            onMouseEnter={(e) => {
                              if (tasks.find(t => t.id === editModalOpen)?.status !== status) {
                                e.currentTarget.style.backgroundColor = "#f3f4f6";
                              }
                            }}
                            onMouseLeave={(e) => {
                              if (tasks.find(t => t.id === editModalOpen)?.status !== status) {
                                e.currentTarget.style.backgroundColor = "#ffffff";
                              }
                            }}
                          >
                            {getStatusLabel(status)}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.75rem" }}>
                  <button
                    type="button"
                    onClick={() => setEditModalOpen(null)}
                    style={{
                      flex: 1,
                      padding: "0.5rem",
                      backgroundColor: "#f3f4f6",
                      color: "#111827",
                      border: "none",
                      borderRadius: "0.375rem",
                      fontSize: "0.75rem",
                      fontWeight: "500",
                      cursor: "pointer"
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
