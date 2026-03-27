/**
 * Employees management page - KDS Design Pattern
 */

"use client";

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useUserActions } from "@/hooks/useUserActions";
import { useNotification } from "@/hooks/useNotification";
import { useDebounce } from "@/hooks/useDebounce";
import { SearchBar } from "@/components/common/search-bar";
import { Pagination } from "@/components/common/pagination";
import Button from "@/components/ui/button";
import Input from "@/components/ui/input";
import { Plus, Edit2, Trash2, User, Shield, RefreshCw } from "lucide-react";
import { VALIDATION_LIMITS, VALIDATION_MESSAGES } from "@/lib/validation-constants";
import { validateUser } from "@/lib/validation";

interface Employee {
  id: number;
  name: string;
  email: string;
  role: "admin" | "developer";
  created_at: string;
}

interface PaginatedResponse {
  items: Employee[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export default function EmployeesPage() {
  const notification = useNotification();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Debounce search query
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  useEffect(() => {
    fetchEmployees();
  }, [currentPage, itemsPerPage, debouncedSearchQuery]);

  const fetchEmployees = async () => {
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

      const response = await api.get<PaginatedResponse>(`/users?${params}`);
      setEmployees(response.data.items);
      setTotal(response.data.total);
      setTotalPages(response.data.total_pages);
    } catch (err: any) {
      notification.error("Failed to load employees", "Error");
      console.error(err);
    } finally {
      setIsLoading(false);
      setSearchLoading(false);
    }
  };

  const handleEdit = (emp: Employee) => {
    setEditingId(emp.id);
    setFormData({
      name: emp.name,
      email: emp.email,
      password: ""
    });
    setFormErrors({});
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Client-side validation
    const validationErrors = validateUser(
      formData.name,
      formData.email,
      editingId ? undefined : formData.password
    );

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
      if (editingId) {
        await updateUser(editingId, { name: formData.name, email: formData.email });
      } else {
        await createUser({ ...formData, role: "developer" });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const { deleteUser, createUser, updateUser } = useUserActions({
    onSuccess: () => {
      setFormData({ name: "", email: "", password: "" });
      setEditingId(null);
      setShowModal(false);
      fetchEmployees();
    }
  });

  const handleDelete = async (id: number, name: string) => {
    await deleteUser(id, name);
  };

  return (
    <div style={{ padding: "2rem" }}>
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
            Developers
          </h1>
          <p style={{
            fontSize: "0.75rem",
            color: "#6b7280",
            margin: 0,
          }}>
            Manage your team and their access levels.
          </p>
        </div>
        <Button onClick={() => { setShowModal(true); setFormErrors({}); setFormData({ name: "", email: "", password: "" }); setEditingId(null); }} size="base">
          <Plus size={16} />
          Add Developers
        </Button>
      </div>

      {/* Stat Cards - 3 Column Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(3, 1fr)",
        gap: "1rem",
        marginBottom: "1.25rem",
      }}>
        {/* Total Employees Card */}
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
            <User size={18} strokeWidth={1.5} />
          </div>
          <div style={{ flex: 1 }}>
            <p style={{
              fontSize: "0.75rem",
              color: "#6b7280",
              margin: "0 0 0.25rem 0",
            }}>
              Total Developers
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
        marginBottom: "1.25rem",
      }}>
        <div style={{ position: "relative", flex: 1 }}>
          <SearchBar
            value={searchQuery}
            onChange={(value) => {
              setSearchQuery(value);
              setCurrentPage(1);
              setSearchLoading(true);
            }}
            placeholder="Search employees..."
            isLoading={searchLoading}
          />
        </div>

        <button
          onClick={() => fetchEmployees()}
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
        borderRadius: "0.5rem",
        overflow: "visible",
        marginBottom: "1.25rem",
      }}>
        {/* Table Content */}
        {isLoading ? (
          <div style={{
            padding: "3rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1rem",
          }}>
            <div style={{
              width: "50px",
              height: "50px",
              border: "4px solid #e5e7eb",
              borderTop: "4px solid #2563eb",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }} />
            <p style={{ fontSize: "0.875rem", color: "#6b7280" }}>
              Loading developers...
            </p>
          </div>
        ) : (total === 0 || employees.length === 0) ? (
          <div style={{
            padding: "4rem 2rem",
            minHeight: "200px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            color: "#6b7280",
          }}>
            <p style={{ fontSize: "0.875rem" }}>
              {searchQuery ? "No employees match your search" : "No employees yet"}
            </p>
          </div>
        ) : (
          <>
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
                    color: "#111827",
                    letterSpacing: "0.05em",
                  }}>
                    Name
                  </th>
                  <th style={{
                    padding: "0.75rem",
                    textAlign: "left",
                    fontSize: "0.75rem",
                    fontWeight: "600",
                    color: "#111827",
                    letterSpacing: "0.05em",
                  }}>
                    Email
                  </th>
                  <th style={{
                    padding: "0.75rem",
                    textAlign: "left",
                    fontSize: "0.75rem",
                    fontWeight: "600",
                    color: "#111827",
                    letterSpacing: "0.05em",
                  }}>
                    Role
                  </th>
                  <th style={{
                    padding: "0.75rem",
                    textAlign: "left",
                    fontSize: "0.75rem",
                    fontWeight: "600",
                    color: "#111827",
                    letterSpacing: "0.05em",
                  }}>
                    Created At
                  </th>
                  <th style={{
                    padding: "0.75rem",
                    textAlign: "center",
                    fontSize: "0.75rem",
                    fontWeight: "600",
                    color: "#111827",
                    letterSpacing: "0.05em",
                  }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr
                    key={employee.id}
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
                      {employee.name}
                    </td>
                    <td style={{
                      padding: "0.75rem",
                      fontSize: "0.75rem",
                      color: "#6b7280",
                    }}>
                      {employee.email}
                    </td>
                    <td style={{
                      padding: "0.75rem",
                      fontSize: "0.75rem",
                      color: "#6b7280",
                    }}>
                      <span style={{
                        padding: "0.25rem 0.75rem",
                        backgroundColor: employee.role === "admin" ? "#fee2e2" : "#dbeafe",
                        color: employee.role === "admin" ? "#dc2626" : "#2563eb",
                        borderRadius: "0.25rem",
                        fontSize: "0.75rem",
                        fontWeight: "600",
                      }}>
                        {employee.role.charAt(0).toUpperCase() + employee.role.slice(1)}
                      </span>
                    </td>
                    <td style={{
                      padding: "0.75rem",
                      fontSize: "0.75rem",
                      color: "#6b7280",
                    }}>
                      {new Date(employee.created_at).toLocaleDateString()}
                    </td>
                    <td style={{
                      padding: "1rem",
                      textAlign: "center",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "0.5rem",
                    }}>
                      <button
                        onClick={() => handleEdit(employee)}
                        style={{
                          width: "32px",
                          height: "32px",
                          padding: 0,
                          borderRadius: "0.375rem",
                          border: "none",
                          backgroundColor: "#dbeafe",
                          color: "#2563eb",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#2563eb";
                          e.currentTarget.style.color = "#ffffff";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#dbeafe";
                          e.currentTarget.style.color = "#2563eb";
                        }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(employee.id, employee.name)}
                        style={{
                          width: "32px",
                          height: "32px",
                          padding: 0,
                          borderRadius: "0.375rem",
                          border: "none",
                          backgroundColor: "#fee2e2",
                          color: "#dc2626",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          transition: "all 0.2s",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#dc2626";
                          e.currentTarget.style.color = "#ffffff";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "#fee2e2";
                          e.currentTarget.style.color = "#dc2626";
                        }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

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

      {/* Add/Edit Employee Modal */}
      {showModal && (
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
          }} onClick={() => setShowModal(false)} />
          <div style={{
            position: "relative",
            backgroundColor: "#ffffff",
            borderRadius: "0.5rem",
            padding: "2.5rem",
            width: "100%",
            maxWidth: "28rem",
            boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.05)",
          }}>
            <div style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "3px",
              backgroundColor: "#2563eb",
              borderRadius: "0.5rem 0.5rem 0 0",
            }} />
            <div style={{ marginBottom: "2rem" }}>
              <h2 style={{
                fontSize: "1.5rem",
                fontWeight: "700",
                color: "#111827",
                margin: "0 0 0.375rem 0",
                letterSpacing: "-0.5px",
              }}>
                {editingId ? "Edit Employee" : "Add Employee"}
              </h2>
              <p style={{
                fontSize: "0.875rem",
                fontWeight: "400",
                color: "#6b7280",
                margin: 0,
              }}>
                {editingId ? "Update employee information" : "Add a new team member"}
              </p>
            </div>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <Input
                label="Full Name *"
                placeholder="e.g. John Doe"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                maxLength={VALIDATION_LIMITS.USER.NAME_MAX}
                showCharCount={true}
                error={formErrors.name}
                isEmptyRequired={!formData.name && formErrors.name === VALIDATION_MESSAGES.USER.NAME_REQUIRED}
              />

              <Input
                label="Email *"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                error={formErrors.email}
                isEmptyRequired={!formData.email && formErrors.email === VALIDATION_MESSAGES.USER.EMAIL_REQUIRED}
              />

              {!editingId && (
                <Input
                  label="Password *"
                  type="password"
                  placeholder="e.g. SecurePass123"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  maxLength={VALIDATION_LIMITS.USER.PASSWORD_MAX}
                  showCharCount={true}
                  error={formErrors.password}
                  helperText="Must contain uppercase letter (A-Z) and digit (0-9)"
                  isEmptyRequired={!formData.password && formErrors.password === VALIDATION_MESSAGES.USER.PASSWORD_REQUIRED}
                />
              )}

              <div style={{ display: "flex", gap: "0.75rem", paddingTop: "0.5rem" }}>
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
                  {editingId ? "Update" : "Add"} Employee
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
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
