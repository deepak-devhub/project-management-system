/**
 * Tasks page - role-aware
 * Admin: shows task management table
 * Developer: shows kanban board with status columns
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useTaskActions } from "@/hooks/useTaskActions";
import { useNotification } from "@/hooks/useNotification";
import { useDebounce } from "@/hooks/useDebounce";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import Textarea from "@/components/ui/textarea";
import Dropdown, { DropdownOption } from "@/components/ui/dropdown";
import DatePicker from "@/components/ui/date-picker";
import { CheckCircle, Clock, AlertCircle, Edit2, Trash2, UserPlus, RefreshCw } from "lucide-react";
import { VALIDATION_LIMITS, VALIDATION_MESSAGES } from "@/lib/validation-constants";
import { validateTask } from "@/lib/validation";

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: "todo" | "in_progress" | "done";
  project_id: number;
  project?: { id: number; name: string };
  assigned_to?: { id: number; name: string } | null;
  due_date: string | null;
  created_at: string;
}

interface PaginatedResponse {
  items: Task[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

interface Project {
  id: number;
  name: string;
}

interface Employee {
  id: number;
  name: string;
  email: string;
}

export default function TasksPage() {
  const notification = useNotification();
  const user = useAuthStore((state) => state.user);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [filterProject, setFilterProject] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterAssignedUser, setFilterAssignedUser] = useState<string>("all");

  // Projects and employees for dropdowns
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [projectDropdownOpen, setProjectDropdownOpen] = useState(false);
  const [statusDropdownOpen, setStatusDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [employeeDropdownOpen, setEmployeeDropdownOpen] = useState(false);
  const [projectSearchQuery, setProjectSearchQuery] = useState("");
  const [projectHighlightedIndex, setProjectHighlightedIndex] = useState(-1);
  const [employeeSearchQuery, setEmployeeSearchQuery] = useState("");
  const [filterUserSearchQuery, setFilterUserSearchQuery] = useState("");
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedTaskForAssign, setSelectedTaskForAssign] = useState<number | null>(null);
  const [assigneeSearchQuery, setAssigneeSearchQuery] = useState("");
  const [assigneeDropdownOpen, setAssigneeDropdownOpen] = useState(false);
  const [modalStatusDropdownOpen, setModalStatusDropdownOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    status: "todo",
    project_id: 0,
    assigned_to: null as number | null,
    due_date: "",
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Refs for click-outside handling
  const projectDropdownRef = useRef<HTMLDivElement>(null);
  const employeeDropdownRef = useRef<HTMLDivElement>(null);
  const modalStatusDropdownRef = useRef<HTMLDivElement>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);
  const assigneeDropdownRef = useRef<HTMLDivElement>(null);

  // Debounce search queries
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const debouncedProjectSearchQuery = useDebounce(projectSearchQuery, 300);
  const debouncedEmployeeSearchQuery = useDebounce(employeeSearchQuery, 300);
  const debouncedFilterUserSearchQuery = useDebounce(filterUserSearchQuery, 300);
  const debouncedAssigneeSearchQuery = useDebounce(assigneeSearchQuery, 300);

  // Fetch projects when debounced search changes
  useEffect(() => {
    if (projectDropdownOpen) {
      fetchProjects(debouncedProjectSearchQuery);
    }
  }, [debouncedProjectSearchQuery]);

  // Fetch employees when debounced search changes (for modal)
  useEffect(() => {
    if (employeeDropdownOpen) {
      fetchEmployees(debouncedEmployeeSearchQuery);
    }
  }, [debouncedEmployeeSearchQuery]);

  // Fetch employees when debounced filter search changes (for filter dropdown)
  useEffect(() => {
    if (userDropdownOpen) {
      fetchEmployees(debouncedFilterUserSearchQuery);
    }
  }, [debouncedFilterUserSearchQuery]);

  // Fetch employees when debounced assignee search changes (for Assign Developer modal)
  useEffect(() => {
    if (assignModalOpen) {
      fetchEmployees(debouncedAssigneeSearchQuery);
    }
  }, [debouncedAssigneeSearchQuery]);

  // Load employees when assign to dropdown opens
  useEffect(() => {
    if (employeeDropdownOpen && employees.length === 0) {
      fetchEmployees();
    }
  }, [employeeDropdownOpen]);

  // Load projects when project dropdown opens
  useEffect(() => {
    if (projectDropdownOpen && projects.length === 0) {
      fetchProjects();
    }
  }, [projectDropdownOpen]);

  // Click outside handlers for dropdowns
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (projectDropdownRef.current && !projectDropdownRef.current.contains(event.target as Node)) {
        setProjectDropdownOpen(false);
      }
      if (employeeDropdownRef.current && !employeeDropdownRef.current.contains(event.target as Node)) {
        setEmployeeDropdownOpen(false);
      }
      if (modalStatusDropdownRef.current && !modalStatusDropdownRef.current.contains(event.target as Node)) {
        setModalStatusDropdownOpen(false);
      }
      if (assigneeDropdownRef.current && !assigneeDropdownRef.current.contains(event.target as Node)) {
        setAssigneeDropdownOpen(false);
      }
    };

    if (projectDropdownOpen || employeeDropdownOpen || modalStatusDropdownOpen || assigneeDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [projectDropdownOpen, employeeDropdownOpen, modalStatusDropdownOpen, assigneeDropdownOpen]);

  const handleItemsPerPageChange = (value: number) => {
    setItemsPerPage(value);
    setCurrentPage(1);
  };

  const fetchProjects = async (search: string = "") => {
    try {
      setProjectsLoading(true);
      const params = new URLSearchParams({
        skip: "0",
        limit: "100",
      });
      if (search) {
        params.append("search", search);
      }
      const response = await api.get<any>(`/projects?${params}`);
      console.log("Projects response:", response.data);
      setProjects(response.data.items || []);
    } catch (err) {
      console.error("Failed to load projects", err);
      setProjects([]);
    } finally {
      setProjectsLoading(false);
    }
  };

  const fetchEmployees = async (search: string = "") => {
    try {
      setEmployeesLoading(true);
      const params = new URLSearchParams({
        skip: "0",
        limit: "100",
      });
      if (search) {
        params.append("search", search);
      }
      console.log("Fetching employees from /users");
      const response = await api.get<any>(`/users?${params}`);
      console.log("Employees response:", response.data);
      setEmployees(response.data.items || []);
    } catch (err) {
      console.error("Failed to load employees", err);
      setEmployees([]);
    } finally {
      setEmployeesLoading(false);
    }
  };

  const fetchTasks = async () => {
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

      if (filterProject !== "all") {
        params.append("project_id", filterProject);
      }

      if (filterAssignedUser !== "all") {
        params.append("assigned_to", filterAssignedUser);
      }

      const response = await api.get<PaginatedResponse>(
        `/tasks?${params}`
      );

      let filteredItems = response.data.items;

      // Client-side filter by status since backend doesn't have status filter
      if (filterStatus !== "all") {
        filteredItems = filteredItems.filter(task => task.status === filterStatus);
      }

      setTasks(filteredItems);
      setTotal(response.data.total);
      setTotalPages(response.data.total_pages);
    } catch (err: any) {
      notification.error("Failed to load tasks", "Error");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusChange = async (taskId: number, newStatus: "todo" | "in_progress" | "done") => {
    try {
      await api.put(`/tasks/${taskId}`, { status: newStatus });
      setSuccess("Task status updated");
      setTasks(tasks.map(t =>
        t.id === taskId ? { ...t, status: newStatus } : t
      ));
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError("Failed to update task status");
      console.error(err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    const validationErrors = validateTask(formData.title, formData.description, formData.project_id);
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
      // Convert empty due_date to null for optional field
      // Backend expects assigned_to_id, not assigned_to
      const dataToSubmit = {
        title: formData.title,
        description: formData.description,
        status: formData.status,
        project_id: formData.project_id,
        assigned_to_id: formData.assigned_to,
        due_date: formData.due_date ? formData.due_date : null,
      };

      if (editingId) {
        await api.put(`/tasks/${editingId}`, dataToSubmit);
        setSuccess("Task updated successfully");
      } else {
        await api.post("/tasks", dataToSubmit);
        setSuccess("Task created successfully");
      }
      setFormData({ title: "", description: "", status: "todo", project_id: 0, assigned_to: null, due_date: "" });
      setEditingId(null);
      setEditingTask(null);
      setShowModal(false);
      fetchTasks();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(editingId ? "Failed to update task" : "Failed to create task");
      console.error(err);
    }
  };

  const handleEdit = async (task: Task) => {
    setEditingId(task.id);
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || "",
      status: task.status,
      project_id: task.project_id,
      assigned_to: task.assigned_to?.id || null,
      due_date: task.due_date || "",
    });
    setFormErrors({});
    setShowModal(true);
    // Fetch employees if not already loaded
    if (employees.length === 0) {
      await fetchEmployees();
    }
    // Fetch projects if not already loaded
    if (projects.length === 0) {
      await fetchProjects();
    }
  };

  const { deleteTask, assignDeveloper } = useTaskActions({
    onSuccess: () => {
      setAssignModalOpen(false);
      setSelectedTaskForAssign(null);
      fetchTasks();
    }
  });

  const handleDelete = async (id: number, title: string) => {
    await deleteTask(id, title);
  };

  const handleAssignDeveloper = async (taskId: number, developerId: number, developerName?: string) => {
    await assignDeveloper(taskId, developerId, developerName);
  };

  useEffect(() => {
    fetchTasks();
  }, [currentPage, itemsPerPage, debouncedSearchQuery, filterProject, filterStatus, filterAssignedUser]);

  // Calculate stats for stat cards
  const totalTasks = total;
  const completedTasks = tasks.filter(t => t.status === "done").length;
  const inProgressTasks = tasks.filter(t => t.status === "in_progress").length;

  // ADMIN VIEW - Table management
  return (
    <div style={{ padding: "0" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.25rem" }}>
        <div>
          <h1 style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#111827", marginBottom: "0.25rem" }}>Tasks</h1>
          <p style={{ fontSize: "0.75rem", color: "#6b7280" }}>Manage and track all project tasks</p>
        </div>
        <Button onClick={() => {
          setEditingId(null);
          setFormData({ title: "", description: "", status: "todo", project_id: 0, assigned_to: null, due_date: "" });
          setFormErrors({});
          setProjectDropdownOpen(false);
          setEmployeeDropdownOpen(false);
          setProjectSearchQuery("");
          setEmployeeSearchQuery("");
          setShowModal(true);
        }}>
          + Create Task
        </Button>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem", marginBottom: "1rem" }}>
        {/* Total Tasks */}
        <div style={{ padding: "0.75rem", backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontSize: "0.75rem", color: "#6b7280", marginBottom: "0.25rem" }}>Total Tasks</p>
            <p style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#111827" }}>{totalTasks}</p>
          </div>
          <div style={{ width: "2rem", height: "2rem", borderRadius: "0.375rem", backgroundColor: "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AlertCircle size={18} color="#6b7280" />
          </div>
        </div>

        {/* In Progress */}
        <div style={{ padding: "0.75rem", backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontSize: "0.75rem", color: "#6b7280", marginBottom: "0.25rem" }}>In Progress</p>
            <p style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#111827" }}>{inProgressTasks}</p>
          </div>
          <div style={{ width: "2rem", height: "2rem", borderRadius: "0.375rem", backgroundColor: "#fef3c7", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Clock size={18} color="#b45309" />
          </div>
        </div>

        {/* Completed */}
        <div style={{ padding: "0.75rem", backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <p style={{ fontSize: "0.75rem", color: "#6b7280", marginBottom: "0.25rem" }}>Completed</p>
            <p style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#111827" }}>{completedTasks}</p>
          </div>
          <div style={{ width: "2rem", height: "2rem", borderRadius: "0.375rem", backgroundColor: "#d1fae5", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckCircle size={18} color="#059669" />
          </div>
        </div>
      </div>


      {/* Search and Filters */}
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end", marginBottom: "1.5rem" }}>
        {/* Search */}
        <div style={{ flex: "1", minWidth: "200px" }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>
            Search Tasks
          </label>
          <SearchBar
            value={searchQuery}
            onChange={(value) => {
              setSearchQuery(value);
              setCurrentPage(1);
            }}
            placeholder="Search by title..."
          />
        </div>

        {/* Filter by Project */}
        <div style={{ minWidth: "200px" }}>
          <Dropdown
            label="Project"
            placeholder="All Projects"
            options={[
              { id: "all", label: "All Projects" },
              ...projects.map(p => ({ id: p.id, label: p.name }))
            ]}
            value={filterProject === "all" ? "all" : parseInt(filterProject)}
            onChange={(option) => {
              setFilterProject(option.id.toString());
              setCurrentPage(1);
            }}
            onSearch={(query) => setProjectSearchQuery(query)}
            isOpen={projectDropdownOpen}
            onOpenChange={(open) => {
              setProjectDropdownOpen(open);
              if (open) {
                setStatusDropdownOpen(false);
                setUserDropdownOpen(false);
                if (projects.length === 0) {
                  fetchProjects();
                }
              }
            }}
            isLoading={projectsLoading}
          />
        </div>

        {/* Filter by Status */}
        <div style={{ minWidth: "150px", position: "relative" }}>
          <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>Status</label>
          <button
            type="button"
            onClick={() => {
              setStatusDropdownOpen(!statusDropdownOpen);
              setProjectDropdownOpen(false);
              setUserDropdownOpen(false);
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
              ].map(option => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    setFilterStatus(option.id);
                    setStatusDropdownOpen(false);
                    setCurrentPage(1);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.375rem 0.625rem",
                    backgroundColor: filterStatus === option.id ? "#dbeafe" : "#ffffff",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.75rem",
                    color: filterStatus === option.id ? "#2563eb" : "#111827",
                    fontWeight: filterStatus === option.id ? "600" : "400",
                    transition: "all 0.15s ease"
                  }}
                  onMouseEnter={(e) => {
                    if (filterStatus !== option.id) {
                      e.currentTarget.style.backgroundColor = "#f3f4f6";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (filterStatus !== option.id) {
                      e.currentTarget.style.backgroundColor = "#ffffff";
                    }
                  }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filter by Assigned User */}
        <div style={{ minWidth: "200px" }}>
          <Dropdown
            label="Assigned User"
            placeholder="All Users"
            options={[
              { id: "all", label: "All Users" },
              ...employees.map(e => ({ id: e.id, label: e.name }))
            ]}
            value={filterAssignedUser === "all" ? "all" : parseInt(filterAssignedUser)}
            onChange={(option) => {
              setFilterAssignedUser(option.id.toString());
              setCurrentPage(1);
            }}
            onSearch={(query) => setFilterUserSearchQuery(query)}
            isOpen={userDropdownOpen}
            onOpenChange={(open) => {
              setUserDropdownOpen(open);
              if (open) {
                setProjectDropdownOpen(false);
                setStatusDropdownOpen(false);
                if (employees.length === 0) {
                  fetchEmployees();
                }
              }
            }}
            isLoading={employeesLoading}
          />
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

      {/* Table */}
      <div style={{ backgroundColor: "#ffffff", borderRadius: "0.5rem", border: "1px solid #e5e7eb", overflow: "visible", marginBottom: "1.5rem" }}>
        {isLoading ? (
          <div style={{ padding: "1.5rem", textAlign: "center", color: "#6b7280", fontSize: "0.75rem" }}>Loading tasks...</div>
        ) : (total === 0 || tasks.length === 0) ? (
          <div style={{ padding: "2rem 1.5rem", minHeight: "120px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", color: "#6b7280", fontSize: "0.75rem" }}>
            {searchQuery
              ? "No tasks match your search"
              : (filterProject !== "all" || filterStatus !== "all" || filterAssignedUser !== "all")
              ? "No tasks match your filters"
              : "No tasks yet"}
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.75rem", fontWeight: "600", color: "#111827" }}>Title</th>
                <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.75rem", fontWeight: "600", color: "#111827" }}>Project</th>
                <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.75rem", fontWeight: "600", color: "#111827" }}>Status</th>
                <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.75rem", fontWeight: "600", color: "#111827" }}>Assigned To</th>
                <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.75rem", fontWeight: "600", color: "#111827" }}>Due Date</th>
                <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.75rem", fontWeight: "600", color: "#111827" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => {
                const assignedDeveloper = task.assigned_to || employees.find(e => e.id === (task.assigned_to as any));
                return (
                  <tr key={task.id} style={{ borderBottom: "1px solid #e5e7eb" }} onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#f9fafb"; }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "transparent"; }}>
                    <td style={{ padding: "0.75rem", fontSize: "0.75rem", color: "#111827", fontWeight: "500" }}>{task.title}</td>
                    <td style={{ padding: "0.75rem", fontSize: "0.75rem", color: "#111827" }}>
                      {task.project?.name || "Unknown"}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.75rem" }}>
                      <span style={{
                        padding: "0.25rem 0.75rem",
                        borderRadius: "9999px",
                        fontSize: "0.75rem",
                        fontWeight: "600",
                        backgroundColor: task.status === "done" ? "#d1fae5" : task.status === "in_progress" ? "#fef3c7" : "#f3f4f6",
                        color: task.status === "done" ? "#065f46" : task.status === "in_progress" ? "#92400e" : "#374151"
                      }}>
                        {task.status === "todo" ? "To Do" : task.status === "in_progress" ? "In Progress" : "Done"}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.75rem", color: "#111827" }}>
                      {assignedDeveloper ? (
                        <div>
                          <div style={{ fontWeight: "500" }}>{assignedDeveloper.name}</div>
                          {(assignedDeveloper as any).email && (
                            <div style={{ fontSize: "0.75rem", color: "#6b7280" }}>{(assignedDeveloper as any).email}</div>
                          )}
                        </div>
                      ) : (
                        <span style={{ color: "#9ca3af", fontStyle: "italic" }}>Unassigned</span>
                      )}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.75rem", color: "#6b7280" }}>
                      {task.due_date ? new Date(task.due_date).toLocaleDateString() : "-"}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.75rem", display: "flex", gap: "0.375rem" }}>
                      <button
                        onClick={() => handleEdit(task)}
                        style={{
                          padding: "0.375rem",
                          backgroundColor: "#dbeafe",
                          color: "#1e40af",
                          borderRadius: "0.375rem",
                          border: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s ease"
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#bfdbfe"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#dbeafe"; }}
                        title="Edit task"
                      >
                        <Edit2 size={14} />
                      </button>
                      {!task.assigned_to && (
                        <button
                          onClick={() => {
                            setSelectedTaskForAssign(task.id);
                            setAssignModalOpen(true);
                            if (employees.length === 0) {
                              fetchEmployees();
                            }
                          }}
                          style={{
                            padding: "0.375rem",
                            backgroundColor: "#e0e7ff",
                            color: "#3730a3",
                            borderRadius: "0.375rem",
                            border: "none",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            transition: "all 0.2s ease"
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#c7d2fe"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#e0e7ff"; }}
                          title="Assign developer"
                        >
                          <UserPlus size={14} />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(task.id, task.title)}
                        style={{
                          padding: "0.375rem",
                          backgroundColor: "#fee2e2",
                          color: "#991b1b",
                          borderRadius: "0.375rem",
                          border: "none",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s ease"
                        }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#fecaca"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#fee2e2"; }}
                        title="Delete task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {total > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          itemsPerPage={itemsPerPage}
          totalItems={total}
          onItemsPerPageChange={handleItemsPerPageChange}
        />
      )}

      {/* Assign Developer Modal */}
      {assignModalOpen && selectedTaskForAssign && (
        <div onClick={(e) => {
          if (e.target === e.currentTarget) {
            setAssignModalOpen(false);
            setSelectedTaskForAssign(null);
            setAssigneeSearchQuery("");
            setAssigneeDropdownOpen(false);
          }
        }} style={{ position: "fixed", inset: "0", backgroundColor: "rgba(0, 0, 0, 0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9998 }}>
          <div style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem", padding: "1.25rem", width: "100%", maxWidth: "400px", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)", borderTop: "3px solid #6366f1" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: "bold", marginBottom: "1rem", color: "#111827" }}>Assign Developer</h2>
            <div ref={assigneeDropdownRef} style={{ position: "relative", marginBottom: "0.75rem" }}>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>Select Developer</label>
              <button
                type="button"
                onClick={() => {
                  setAssigneeDropdownOpen(!assigneeDropdownOpen);
                }}
                style={{
                  width: "100%",
                  padding: "0.375rem 0.625rem",
                  border: "1px solid #e5e7eb",
                  borderRadius: "0.375rem",
                  fontSize: "0.75rem",
                  textAlign: "left",
                  backgroundColor: "#ffffff",
                  cursor: "pointer"
                }}
              >
                Select developer...
              </button>
              {assigneeDropdownOpen && (
                <div style={{ position: "absolute", top: "100%", left: "0", right: "0", backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", marginTop: "0.25rem", zIndex: 99999, boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)" }}>
                  <input
                    type="text"
                    placeholder="Search developers..."
                    value={assigneeSearchQuery}
                    onChange={(e) => {
                      setAssigneeSearchQuery(e.target.value);
                    }}
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                    autoFocus
                    style={{
                      width: "100%",
                      padding: "0.375rem 0.625rem",
                      borderBottom: "1px solid #e5e7eb",
                      fontSize: "0.75rem",
                      border: "none",
                      boxSizing: "border-box"
                    }}
                  />
                  <div style={{ maxHeight: "90px", overflowY: "scroll" }}>
                    {employeesLoading ? (
                      <div style={{ padding: "0.375rem 0.625rem", color: "#6b7280", fontSize: "0.75rem" }}>Loading...</div>
                    ) : (
                      employees.map(employee => (
                        <button
                          key={employee.id}
                          type="button"
                          onClick={() => {
                            handleAssignDeveloper(selectedTaskForAssign, employee.id);
                            setAssigneeDropdownOpen(false);
                            setAssigneeSearchQuery("");
                          }}
                          style={{
                            display: "block",
                            width: "100%",
                            textAlign: "left",
                            padding: "0.5rem 0.75rem",
                            backgroundColor: "#ffffff",
                            border: "none",
                            cursor: "pointer",
                            fontSize: "0.75rem"
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#f9fafb"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#ffffff"; }}
                        >
                          <div style={{ fontWeight: "500" }}>{employee.name}</div>
                          <div style={{ fontSize: "0.75rem", color: "#6b7280" }}>{employee.email}</div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: "0.375rem", paddingTop: "0.75rem" }}>
              <Button type="button" onClick={() => {
                setAssignModalOpen(false);
                setSelectedTaskForAssign(null);
                setAssigneeSearchQuery("");
                setAssigneeDropdownOpen(false);
              }} variant="secondary" style={{ flex: 1 }} size="base">
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Create/Edit Task Modal */}
      {showModal && (
        <div onClick={(e) => {
          if (e.target === e.currentTarget) {
            setShowModal(false);
            setEditingTask(null);
            setModalStatusDropdownOpen(false);
            setProjectDropdownOpen(false);
            setEmployeeDropdownOpen(false);
          }
        }} style={{ position: "fixed", inset: "0", backgroundColor: "rgba(0, 0, 0, 0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9998, overflowY: "auto" }}>
          <div ref={modalContentRef} style={{ backgroundColor: "#ffffff", borderRadius: "0.375rem", padding: "1.25rem", width: "100%", maxWidth: "550px", margin: "1rem 0", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)", borderTop: "3px solid #2563eb", overflow: "visible", position: "relative" }}>
            <h2 style={{ fontSize: "1rem", fontWeight: "bold", marginBottom: "0.75rem", color: "#111827" }}>{editingId ? "Edit Task" : "Create Task"}</h2>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
              <Input
                label="Task Title *"
                placeholder="e.g. Update user dashboard"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                maxLength={VALIDATION_LIMITS.TASK.TITLE_MAX}
                showCharCount={true}
                error={formErrors.title}
                isEmptyRequired={!formData.title && formErrors.title === VALIDATION_MESSAGES.TASK.TITLE_REQUIRED}
              />

              <Textarea
                label="Description (Optional)"
                placeholder="e.g. Add new features and fix bugs"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                maxLength={VALIDATION_LIMITS.TASK.DESCRIPTION_MAX}
                showCharCount={true}
                error={formErrors.description}
              />

              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "0.75rem" }}>
                <div ref={modalStatusDropdownRef} style={{ position: "relative" }}>
                  <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>Status *</label>
                  <button
                    type="button"
                    onClick={() => setModalStatusDropdownOpen(!modalStatusDropdownOpen)}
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
                      alignItems: "center"
                    }}
                  >
                    <span>{formData.status === "todo" ? "To Do" : formData.status === "in_progress" ? "In Progress" : "Done"}</span>
                    <span style={{ fontSize: "0.625rem" }}>▼</span>
                  </button>
                  {modalStatusDropdownOpen && (
                    <div style={{ position: "absolute", top: "100%", left: 0, right: 0, backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", marginTop: "0.25rem", zIndex: 99999, boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)" }}>
                      {[
                        { value: "todo", label: "To Do" },
                        { value: "in_progress", label: "In Progress" },
                        { value: "done", label: "Done" }
                      ].map(option => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            setFormData({ ...formData, status: option.value as "todo" | "in_progress" | "done" });
                            setModalStatusDropdownOpen(false);
                          }}
                          style={{
                            display: "block",
                            width: "100%",
                            textAlign: "left",
                            padding: "0.5rem 0.625rem",
                            backgroundColor: formData.status === option.value ? "#dbeafe" : "#ffffff",
                            border: "none",
                            cursor: "pointer",
                            fontSize: "0.75rem",
                            color: formData.status === option.value ? "#1e40af" : "#111827",
                            fontWeight: formData.status === option.value ? "600" : "400",
                            transition: "all 0.15s ease"
                          }}
                          onMouseEnter={(e) => {
                            if (formData.status !== option.value) {
                              e.currentTarget.style.backgroundColor = "#f3f4f6";
                            }
                          }}
                          onMouseLeave={(e) => {
                            if (formData.status !== option.value) {
                              e.currentTarget.style.backgroundColor = "#ffffff";
                            }
                          }}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <DatePicker
                  label="Due Date"
                  value={formData.due_date}
                  onChange={(date) => setFormData({ ...formData, due_date: date })}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>Project *</label>
                <div ref={projectDropdownRef} style={{ position: "relative" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setProjectDropdownOpen(!projectDropdownOpen);
                      setProjectHighlightedIndex(-1);
                      if (!projectDropdownOpen) {
                        fetchProjects();
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "0.375rem 0.625rem",
                      border: formErrors.project_id ? "1px solid #ef4444" : "1px solid #e5e7eb",
                      borderRadius: "0.375rem",
                      fontSize: "0.75rem",
                      textAlign: "left",
                      backgroundColor: formErrors.project_id ? "#fef2f2" : "#ffffff",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                  >
                    {editingTask?.project?.name || projects.find(p => p.id === formData.project_id)?.name || "Select project"}
                  </button>
                  {projectDropdownOpen && (
                    <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", top: "100%", left: "0", right: "0", backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", marginTop: "0.25rem", zIndex: 99999, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}>
                      <input
                        type="text"
                        placeholder="Search projects..."
                        value={projectSearchQuery}
                        onChange={(e) => setProjectSearchQuery(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => {
                          e.stopPropagation();
                          if (e.key === "ArrowDown") {
                            e.preventDefault();
                            setProjectHighlightedIndex(prev => Math.min(prev + 1, projects.length - 1));
                          } else if (e.key === "ArrowUp") {
                            e.preventDefault();
                            setProjectHighlightedIndex(prev => Math.max(prev - 1, -1));
                          } else if (e.key === "Enter" && projectHighlightedIndex >= 0) {
                            e.preventDefault();
                            setFormData({ ...formData, project_id: projects[projectHighlightedIndex].id });
                            setProjectDropdownOpen(false);
                            setProjectHighlightedIndex(-1);
                          }
                        }}
                        autoFocus
                        style={{
                          width: "100%",
                          padding: "0.375rem 0.625rem",
                          borderBottom: "1px solid #e5e7eb",
                          fontSize: "0.75rem",
                          border: "none",
                          boxSizing: "border-box"
                        }}
                      />
                      <div style={{ maxHeight: "90px", overflowY: "scroll" }}>
                        {projectsLoading ? (
                          <div style={{ padding: "0.375rem 0.625rem", color: "#6b7280", fontSize: "0.75rem" }}>Loading...</div>
                        ) : (
                          projects.map((project, index) => (
                            <button
                              key={project.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setFormData({ ...formData, project_id: project.id });
                                setProjectDropdownOpen(false);
                              }}
                              style={{
                                display: "block",
                                width: "100%",
                                textAlign: "left",
                                padding: "0.375rem 0.625rem",
                                backgroundColor: projectHighlightedIndex === index ? "#dbeafe" : (formData.project_id === project.id ? "#dbeafe" : "#ffffff"),
                                border: "none",
                                cursor: "pointer",
                                fontSize: "0.75rem",
                                color: projectHighlightedIndex === index ? "#2563eb" : (formData.project_id === project.id ? "#2563eb" : "#111827"),
                                fontWeight: projectHighlightedIndex === index ? "600" : (formData.project_id === project.id ? "600" : "400"),
                                transition: "all 0.15s ease"
                              }}
                              onMouseEnter={(e) => {
                                if (formData.project_id !== project.id) {
                                  e.currentTarget.style.backgroundColor = "#f3f4f6";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (formData.project_id !== project.id) {
                                  e.currentTarget.style.backgroundColor = "#ffffff";
                                }
                              }}
                            >
                              {project.name}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
                {formErrors.project_id && (
                  <span style={{ fontSize: "0.75rem", fontWeight: "600", color: "#ef4444", marginTop: "0.25rem", display: "block" }}>
                    {formErrors.project_id}
                  </span>
                )}
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>Assign To</label>
                <div ref={employeeDropdownRef} style={{ position: "relative" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setEmployeeDropdownOpen(!employeeDropdownOpen);
                      if (!employeeDropdownOpen) {
                        fetchEmployees();
                      }
                    }}
                    style={{
                      width: "100%",
                      padding: "0.375rem 0.625rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "0.375rem",
                      fontSize: "0.75rem",
                      textAlign: "left",
                      backgroundColor: "#ffffff",
                      cursor: "pointer"
                    }}
                  >
                    {employees.find(e => e.id === formData.assigned_to)?.name || "Select developer"}
                  </button>
                  {employeeDropdownOpen && (
                    <div onClick={(e) => e.stopPropagation()} style={{ position: "absolute", top: "100%", left: "0", right: "0", backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: "0.375rem", marginTop: "0.25rem", zIndex: 99999, boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)" }}>
                      <input
                        type="text"
                        placeholder="Search developers..."
                        value={employeeSearchQuery}
                        onChange={(e) => setEmployeeSearchQuery(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                        autoFocus
                        style={{
                          width: "100%",
                          padding: "0.375rem 0.625rem",
                          borderBottom: "1px solid #e5e7eb",
                          fontSize: "0.75rem",
                          border: "none",
                          boxSizing: "border-box"
                        }}
                      />
                      <div style={{ maxHeight: "90px", overflowY: "scroll" }}>
                        {employeesLoading ? (
                          <div style={{ padding: "0.375rem 0.625rem", color: "#6b7280", fontSize: "0.75rem" }}>Loading...</div>
                        ) : (
                          employees.map(employee => (
                            <button
                              key={employee.id}
                              type="button"
                              onMouseDown={(e) => {
                                e.preventDefault();
                                setFormData({ ...formData, assigned_to: employee.id });
                                setEmployeeDropdownOpen(false);
                              }}
                              style={{
                                display: "block",
                                width: "100%",
                                textAlign: "left",
                                padding: "0.375rem 0.625rem",
                                backgroundColor: formData.assigned_to === employee.id ? "#dbeafe" : "#ffffff",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "0.75rem",
                                color: formData.assigned_to === employee.id ? "#2563eb" : "#111827",
                                fontWeight: formData.assigned_to === employee.id ? "600" : "400",
                                transition: "all 0.15s ease"
                              }}
                              onMouseEnter={(e) => {
                                if (formData.assigned_to !== employee.id) {
                                  e.currentTarget.style.backgroundColor = "#f3f4f6";
                                }
                              }}
                              onMouseLeave={(e) => {
                                if (formData.assigned_to !== employee.id) {
                                  e.currentTarget.style.backgroundColor = "#ffffff";
                                }
                              }}
                            >
                              {employee.name} ({employee.email})
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: "flex", gap: "0.75rem", paddingTop: "0.75rem" }}>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "0.75rem 1rem",
                    backgroundColor: "#2563eb",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "0.375rem",
                    fontWeight: "600",
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#1d4ed8";
                    e.currentTarget.style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#2563eb";
                    e.currentTarget.style.boxShadow = "0 1px 2px 0 rgba(0, 0, 0, 0.05)";
                  }}
                >
                  {editingId ? "Update Task" : "Create Task"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingTask(null);
                  }}
                  style={{
                    flex: 1,
                    padding: "0.75rem 1rem",
                    backgroundColor: "#f3f4f6",
                    color: "#111827",
                    border: "1px solid #d1d5db",
                    borderRadius: "0.375rem",
                    fontWeight: "600",
                    fontSize: "0.875rem",
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = "#e5e7eb";
                    e.currentTarget.style.borderColor = "#9ca3af";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = "#f3f4f6";
                    e.currentTarget.style.borderColor = "#d1d5db";
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function TaskCard({
  task,
  onStatusChange,
}: {
  task: Task;
  onStatusChange: (taskId: number, status: "todo" | "in_progress" | "done") => void;
}) {
  const getNextStatus = (current: "todo" | "in_progress" | "done") => {
    if (current === "todo") return "in_progress";
    if (current === "in_progress") return "done";
    return "todo";
  };

  return (
    <div style={{
      backgroundColor: "#f9fafb",
      borderRadius: "0.375rem",
      padding: "0.75rem",
      border: "1px solid #e5e7eb",
      transition: "all 0.2s ease"
    }} onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.1)"; }} onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none"; }}>
      <h3 style={{ fontWeight: "600", fontSize: "0.875rem", color: "#111827", marginBottom: "0.5rem" }}>{task.title}</h3>
      {task.description && (
        <p style={{ fontSize: "0.75rem", color: "#6b7280", marginBottom: "0.5rem", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{task.description}</p>
      )}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: "0.75rem" }}>
        <span style={{ color: "#9ca3af" }}>
          {task.due_date ? new Date(task.due_date).toLocaleDateString() : "No due date"}
        </span>
        <button
          onClick={() => onStatusChange(task.id, getNextStatus(task.status))}
          style={{
            backgroundColor: "#2563eb",
            color: "#ffffff",
            padding: "0.25rem 0.5rem",
            borderRadius: "0.25rem",
            fontSize: "0.75rem",
            border: "none",
            cursor: "pointer",
            fontWeight: "500",
            transition: "all 0.2s ease"
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = "#1d4ed8"; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#2563eb"; }}
        >
          Move
        </button>
      </div>
    </div>
  );
}
