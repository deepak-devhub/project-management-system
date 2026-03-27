/**
 * Global Pagination Component - KDS Design Pattern
 * Reusable pagination for all list pages
 */

"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  onItemsPerPageChange?: (itemsPerPage: number) => void;
}

const ITEMS_PER_PAGE_OPTIONS = [5, 10, 20, 30, 50, 100];

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
}: PaginationProps) {
  const [isPerPageDropdownOpen, setIsPerPageDropdownOpen] = useState(false);

  const startItem = (currentPage - 1) * itemsPerPage + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  const getPageNumbers = () => {
    const pages = [];
    const maxPagesToShow = 5;

    if (totalPages <= maxPagesToShow) {
      // Show all pages if total is less than max
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show pages around current page
      const start = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
      const end = Math.min(totalPages, start + maxPagesToShow - 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }

    return pages;
  };

  const PaginationButton = ({
    page,
    isActive,
    disabled,
    onClick,
    children,
  }: {
    page?: number;
    isActive?: boolean;
    disabled?: boolean;
    onClick: () => void;
    children: React.ReactNode;
  }) => (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        minWidth: "28px",
        height: "28px",
        padding: "0.375rem",
        borderRadius: "0.375rem",
        border: isActive ? "none" : "1px solid #d1d5db",
        backgroundColor: isActive ? "#2563eb" : "#ffffff",
        color: isActive ? "#ffffff" : "#111827",
        fontSize: "0.75rem",
        fontWeight: isActive ? "600" : "500",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "all 0.2s ease",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.25rem",
      }}
      onMouseEnter={(e) => {
        if (!disabled && !isActive) {
          e.currentTarget.style.backgroundColor = "#f3f4f6";
          e.currentTarget.style.borderColor = "#9ca3af";
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !isActive) {
          e.currentTarget.style.backgroundColor = "#ffffff";
          e.currentTarget.style.borderColor = "#d1d5db";
        }
      }}
    >
      {children}
    </button>
  );

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0.75rem",
        backgroundColor: "#f9fafb",
        borderRadius: "0.375rem",
        flexWrap: "wrap",
        gap: "0.75rem",
        overflow: "visible",
        position: "relative",
      }}
    >
      {/* Left: Showing X to Y of Z results */}
      <div
        style={{
          fontSize: "0.75rem",
          color: "#6b7280",
          minWidth: "200px",
        }}
      >
        Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of{" "}
        <strong>{totalItems}</strong> results
      </div>

      {/* Center: Previous, Page Numbers, Next */}
      <div
        style={{
          display: "flex",
          gap: "0.25rem",
          alignItems: "center",
        }}
      >
        <PaginationButton
          disabled={currentPage === 1}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        >
          <ChevronLeft size={16} />
          Previous
        </PaginationButton>

        <div
          style={{
            display: "flex",
            gap: "0.25rem",
            alignItems: "center",
          }}
        >
          {getPageNumbers().map((page) => (
            <PaginationButton
              key={page}
              page={page}
              isActive={page === currentPage}
              onClick={() => onPageChange(page)}
            >
              {page}
            </PaginationButton>
          ))}
        </div>

        <PaginationButton
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        >
          Next
          <ChevronRight size={16} />
        </PaginationButton>
      </div>

      {/* Right: Per page selector and Page info */}
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          alignItems: "center",
        }}
      >
        {onItemsPerPageChange && (
          <div
            style={{
              display: "flex",
              gap: "0.375rem",
              alignItems: "center",
            }}
          >
            <label
              style={{
                fontSize: "0.75rem",
                color: "#6b7280",
                whiteSpace: "nowrap",
              }}
            >
              Per page:
            </label>
            <div style={{ position: "relative", minWidth: "70px", zIndex: 100 }}>
              <button
                type="button"
                onClick={() => setIsPerPageDropdownOpen(!isPerPageDropdownOpen)}
                style={{
                  width: "100%",
                  padding: "0.375rem 0.625rem",
                  borderRadius: "0.375rem",
                  border: "1px solid #e5e7eb",
                  backgroundColor: "#ffffff",
                  color: "#111827",
                  fontSize: "0.75rem",
                  fontWeight: "500",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  position: "relative",
                  zIndex: 101,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#9ca3af";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#e5e7eb";
                }}
              >
                <span>{itemsPerPage}</span>
                <span style={{ marginLeft: "0.5rem", fontSize: "0.7rem" }}>▼</span>
              </button>

              {isPerPageDropdownOpen && (
                <>
                  <div
                    onClick={() => setIsPerPageDropdownOpen(false)}
                    style={{
                      position: "fixed",
                      inset: 0,
                      zIndex: 999,
                    }}
                  />
                  <div
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      position: "absolute",
                      bottom: "calc(100% + 0.5rem)",
                      left: 0,
                      width: "100%",
                      backgroundColor: "#ffffff",
                      border: "1px solid #e5e7eb",
                      borderRadius: "0.375rem",
                      zIndex: 1000,
                      boxShadow: "0 -5px 15px rgba(0, 0, 0, 0.2)",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                  <div
                    style={{
                      maxHeight: "280px",
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                  {ITEMS_PER_PAGE_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        onItemsPerPageChange?.(option);
                        setIsPerPageDropdownOpen(false);
                      }}
                      style={{
                        display: "block",
                        width: "100%",
                        textAlign: "left",
                        padding: "0.625rem 1rem",
                        backgroundColor:
                          itemsPerPage === option ? "#dbeafe" : "#ffffff",
                        border: "none",
                        cursor: "pointer",
                        fontSize: "0.875rem",
                        color: itemsPerPage === option ? "#2563eb" : "#111827",
                        fontWeight: itemsPerPage === option ? "600" : "400",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        if (itemsPerPage !== option) {
                          e.currentTarget.style.backgroundColor = "#f3f4f6";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (itemsPerPage !== option) {
                          e.currentTarget.style.backgroundColor = "#ffffff";
                        }
                      }}
                    >
                      {option}
                    </button>
                  ))}
                  </div>
                </div>
                </>
              )}
            </div>
          </div>
        )}

        <div
          style={{
            fontSize: "0.75rem",
            color: "#6b7280",
            minWidth: "100px",
            textAlign: "right",
            whiteSpace: "nowrap",
          }}
        >
          Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
        </div>
      </div>
    </div>
  );
}
