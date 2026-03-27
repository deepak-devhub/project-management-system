/**
 * Projects management page - KDS Design Pattern
 */

"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useProjectActions } from "@/hooks/useProjectActions";
import { useNotification } from "@/hooks/useNotification";
import { useDebounce } from "@/hooks/useDebounce";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import { Plus, Briefcase, X, Trash2, RefreshCw, Edit2 } from "lucide-react";
import { VALIDATION_LIMITS, VALIDATION_MESSAGES } from "@/lib/validation-constants";
import { validateProject } from "@/lib/validation";

interface Project {
  id: number;
  name: string;
  description: string | null;
  created_by: number;
  created_at: string;
}

interface PaginatedResponse {
  items: Project[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export default function ProjectsPage() {
  const notification = useNotification();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const [formData, setFormData] = useState({ name: "", description: "" });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    fetchProjects();
  }, [currentPage, itemsPerPage, debouncedSearchQuery]);

  const fetchProjects = async () => {
    try {
      setIsLoading(true);
      const skip = (currentPage - 1) * itemsPerPage;
      const params = new URLSearchParams({
        skip: skip.toString(),
        limit: itemsPerPage.toString(),
      });

      if (debouncedSearchQuery) params.append("search", debouncedSearchQuery);

      const response = await api.get<PaginatedResponse>(`/projects?${params}`);
      setProjects(response.data.items);
      setTotal(response.data.total);
      setTotalPages(response.data.total_pages);
    } catch (err: any) {
      notification.error("Failed to load projects", "Error");
      console.error(err);
    } finally {
      setIsLoading(false);
      setSearchLoading(false);
    }
  };

  const { createProject, updateProject, deleteProject } = useProjectActions({
    onSuccess: () => {
      setFormData({ name: "", description: "" });
      setShowCreateModal(false);
      setShowEditModal(false);
      setSelectedProjectId(null);
      fetchProjects();
    }
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    const validationErrors = validateProject(formData.name, formData.description);
    if (validationErrors.length > 0) {
      const errorMap: { [key: string]: string } = {};
      validationErrors.forEach(err => {
        errorMap[err.field] = err.message;
      });
      setFormErrors(errorMap);
      return;
    }

    setFormErrors({});

    try {
      await createProject(formData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return;

    // Client-side validation
    const validationErrors = validateProject(formData.name, formData.description);
    if (validationErrors.length > 0) {
      const errorMap: { [key: string]: string } = {};
      validationErrors.forEach(err => {
        errorMap[err.field] = err.message;
      });
      setFormErrors(errorMap);
      return;
    }

    setFormErrors({});

    try {
      await updateProject(selectedProjectId, formData);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    await deleteProject(id, name);
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  return (
    <div style={{ padding: "1.5rem" }}>
      {/* Page Header */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        marginBottom: "1rem",
      }}>
        <div>
          <h1 style={{
            fontSize: "1.25rem",
            fontWeight: "bold",
            color: "#111827",
            margin: "0 0 0.25rem 0",
          }}>
            Projects
          </h1>
          <p style={{
            fontSize: "0.75rem",
            color: "#6b7280",
            margin: 0,
          }}>
            Track and manage your organization's initiatives.
          </p>
        </div>
        <Button onClick={() => { setShowCreateModal(true); setFormErrors({}); setFormData({ name: "", description: "" }); }} size="base">
          <Plus size={16} />
          Create Project
        </Button>
      </div>

      {/* Stat Cards - 1 Column */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(1, 1fr)",
        gap: "0.75rem",
        marginBottom: "1rem",
        maxWidth: "300px",
      }}>
        {/* Total Projects Card */}
        <div style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "0.375rem",
          padding: "0.75rem",
          display: "flex",
          alignItems: "flex-start",
          gap: "0.75rem",
        }}>
          <div style={{
            width: "32px",
            height: "32px",
            borderRadius: "0.375rem",
            backgroundColor: "#f3f4f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#6b7280",
            flexShrink: 0,
          }}>
            <Briefcase size={18} strokeWidth={1.5} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: "0.75rem",
              color: "#6b7280",
              margin: "0 0 0.25rem 0",
            }}>
              Total Projects
            </p>
            <p style={{
              fontSize: "1.25rem",
              fontWeight: "bold",
              color: "#111827",
              margin: 0,
            }}>
              {total}
            </p>
          </div>
        </div>
      </div>

      {/* Search and Refresh Section */}
      <div style={{
        display: "flex",
        gap: "0.75rem",
        alignItems: "center",
        marginBottom: "1rem",
      }}>
        <div style={{ position: "relative", flex: 1 }}>
          <SearchBar
            value={searchQuery}
            onChange={(value) => {
              setSearchQuery(value);
              setCurrentPage(1);
              setSearchLoading(true);
            }}
            placeholder="Search projects..."
            isLoading={searchLoading}
          />
        </div>

        <button
          onClick={() => fetchProjects()}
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


      {/* Main Table Card */}
      <div style={{
        backgroundColor: "#ffffff",
        border: "1px solid #e5e7eb",
        borderRadius: "0.375rem",
        overflow: "visible",
        marginBottom: "1rem",
      }}>
        {/* Table Content */}
        {isLoading ? (
          <div style={{
            padding: "1.25rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "0.75rem",
          }}>
            <div style={{
              width: "40px",
              height: "40px",
              border: "4px solid #e5e7eb",
              borderTop: "4px solid #2563eb",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }} />
            <p style={{ fontSize: "0.75rem", color: "#6b7280" }}>
              Loading projects...
            </p>
          </div>
        ) : (total === 0 || projects.length === 0) ? (
          <div style={{
            padding: "2rem 1.5rem",
            minHeight: "120px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            color: "#6b7280",
          }}>
            <p style={{ fontSize: "0.75rem" }}>
              {searchQuery ? "No projects match your search" : "No projects yet"}
            </p>
          </div>
        ) : (
          <>
            <div style={{
              overflowX: "auto",
              borderRadius: "0.5rem",
              border: "1px solid #e5e7eb",
            }}>
              <table style={{
                width: "100%",
                borderCollapse: "collapse",
              }}>
                <thead>
                  <tr style={{
                    backgroundColor: "#f9fafb",
                    borderBottom: "1px solid #e5e7eb",
                  }}>
                    <th style={{
                      padding: "0.75rem",
                      textAlign: "left",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "#6b7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}>
                      Project Info
                    </th>
                    <th style={{
                      padding: "0.75rem",
                      textAlign: "left",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "#6b7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}>
                      Description
                    </th>
                    <th style={{
                      padding: "0.75rem",
                      textAlign: "left",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "#6b7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}>
                      Created At
                    </th>
                    <th style={{
                      padding: "0.75rem",
                      textAlign: "center",
                      fontSize: "0.75rem",
                      fontWeight: "600",
                      color: "#6b7280",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}>
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr
                      key={project.id}
                      style={{
                        backgroundColor: "#ffffff",
                        borderBottom: "1px solid #e5e7eb",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = "#fafbfc";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = "#ffffff";
                      }}
                    >
                      <td style={{
                        padding: "0.75rem",
                        fontSize: "0.75rem",
                        fontWeight: "500",
                        color: "#111827",
                      }}>
                        {project.name}
                      </td>
                      <td style={{
                        padding: "0.75rem",
                        fontSize: "0.75rem",
                        color: "#6b7280",
                      }}>
                        {project.description || "-"}
                      </td>
                      <td style={{
                        padding: "0.75rem",
                        fontSize: "0.75rem",
                        color: "#6b7280",
                      }}>
                        {new Date(project.created_at).toLocaleDateString()}
                      </td>
                      <td style={{
                        padding: "0.75rem",
                        textAlign: "center",
                      }}>
                        <div style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: "0.375rem",
                        }}>
                          <button
                            onClick={() => { setSelectedProjectId(project.id); setFormData({ name: project.name, description: project.description || "" }); setShowEditModal(true); }}
                            title="Edit Project"
                            style={{
                              padding: "0.375rem",
                              backgroundColor: "transparent",
                              border: "none",
                              cursor: "pointer",
                              color: "#2563eb",
                              transition: "all 0.2s",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "#dbeafe";
                              e.currentTarget.style.borderRadius = "0.375rem";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            onClick={() => handleDelete(project.id, project.name)}
                            title="Delete Project"
                            style={{
                              padding: "0.375rem",
                              backgroundColor: "transparent",
                              border: "none",
                              cursor: "pointer",
                              color: "#dc2626",
                              transition: "all 0.2s",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "#fee2e2";
                              e.currentTarget.style.borderRadius = "0.375rem";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "transparent";
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div style={{
              padding: "1rem",
              backgroundColor: "#f9fafb",
              borderTop: "1px solid #e5e7eb",
            }}>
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
            </div>
          </>
        )}
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 9998,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
        }}>
          <div style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(4px)",
          }} onClick={() => setShowCreateModal(false)} />
          <div style={{
            position: "relative",
            backgroundColor: "#ffffff",
            borderRadius: "0.375rem",
            padding: "1.25rem",
            width: "100%",
            maxWidth: "28rem",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
          }}>
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "4px",
              backgroundColor: "#2563eb",
            }} />
            <div style={{ marginBottom: "0.75rem" }}>
              <h2 style={{
                fontSize: "1rem",
                fontWeight: "bold",
                color: "#111827",
                margin: "0 0 0.25rem 0",
              }}>
                Create Project
              </h2>
              <p style={{
                fontSize: "0.75rem",
                fontWeight: "500",
                color: "#6b7280",
                margin: 0,
              }}>
                Start a new workspace for your team.
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <Input
                label="Project Title *"
                placeholder="e.g. Q1 Marketing Campaign"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                maxLength={VALIDATION_LIMITS.PROJECT.NAME_MAX}
                showCharCount={true}
                error={formErrors.name}
                isEmptyRequired={!formData.name && formErrors.name === VALIDATION_MESSAGES.PROJECT.NAME_REQUIRED}
              />

              <Textarea
                label="Description"
                placeholder="Project description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                maxLength={VALIDATION_LIMITS.PROJECT.DESCRIPTION_MAX}
                showCharCount={true}
                error={formErrors.description}
              />

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "0.375rem 0.75rem",
                    backgroundColor: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "0.375rem",
                    fontWeight: "600",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1d4ed8";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#2563eb";
                  }}
                >
                  Create Project
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{
                    flex: 1,
                    padding: "0.375rem 0.75rem",
                    backgroundColor: "#f3f4f6",
                    color: "#111827",
                    border: "1px solid #d1d5db",
                    borderRadius: "0.375rem",
                    fontWeight: "600",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#e5e7eb";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#f3f4f6";
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Project Modal */}
      {showEditModal && selectedProjectId && (
        <div style={{
          position: "fixed",
          inset: 0,
          zIndex: 9998,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
        }}>
          <div style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            backdropFilter: "blur(4px)",
          }} onClick={() => setShowEditModal(false)} />
          <div style={{
            position: "relative",
            backgroundColor: "#ffffff",
            borderRadius: "0.375rem",
            padding: "1.25rem",
            width: "100%",
            maxWidth: "28rem",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
          }}>
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "4px",
              backgroundColor: "#2563eb",
            }} />
            <div style={{ marginBottom: "0.75rem" }}>
              <h2 style={{
                fontSize: "1rem",
                fontWeight: "bold",
                color: "#111827",
                margin: "0 0 0.25rem 0",
              }}>
                Edit Project
              </h2>
              <p style={{
                fontSize: "0.75rem",
                fontWeight: "500",
                color: "#6b7280",
                margin: 0,
              }}>
                Update project name and description.
              </p>
            </div>

            <form onSubmit={handleUpdateProject} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <Input
                label="Project Title *"
                placeholder="e.g. Q1 Marketing Campaign"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                maxLength={VALIDATION_LIMITS.PROJECT.NAME_MAX}
                showCharCount={true}
                error={formErrors.name}
                isEmptyRequired={!formData.name && formErrors.name === VALIDATION_MESSAGES.PROJECT.NAME_REQUIRED}
              />

              <Textarea
                label="Overall Goals (Optional)"
                placeholder="What are we trying to achieve?"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                maxLength={VALIDATION_LIMITS.PROJECT.DESCRIPTION_MAX}
                showCharCount={true}
                error={formErrors.description}
              />

              <div style={{ display: "flex", gap: "0.75rem" }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "0.375rem 0.75rem",
                    backgroundColor: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "0.375rem",
                    fontWeight: "600",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1d4ed8";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#2563eb";
                  }}
                >
                  Save Changes
                </button>
                <button
                  type="button"
                  onClick={() => { setShowEditModal(false); setFormData({ name: "", description: "" }); }}
                  style={{
                    flex: 1,
                    padding: "0.375rem 0.75rem",
                    backgroundColor: "#f3f4f6",
                    color: "#111827",
                    border: "1px solid #d1d5db",
                    borderRadius: "0.375rem",
                    fontWeight: "600",
                    fontSize: "0.75rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#e5e7eb";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#f3f4f6";
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
}
