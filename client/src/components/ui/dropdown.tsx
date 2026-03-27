/**
 * Reusable Dropdown component with search support
 */

import React from "react";

export interface DropdownOption {
  id: number | string;
  label: string;
  [key: string]: any;
}

interface DropdownProps {
  label?: string;
  placeholder?: string;
  options: DropdownOption[];
  value?: number | string | null;
  onChange: (option: DropdownOption) => void;
  onSearch?: (query: string) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  isOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  error?: string;
  isLoading?: boolean;
  disabled?: boolean;
  required?: boolean;
}

const Dropdown = React.forwardRef<HTMLDivElement, DropdownProps>(
  (
    {
      label,
      placeholder = "Select an option",
      options,
      value,
      onChange,
      onSearch,
      searchQuery = "",
      onSearchChange,
      isOpen = false,
      onOpenChange,
      error,
      isLoading = false,
      disabled = false,
      required = false,
    },
    ref
  ) => {
    const dropdownRef = React.useRef<HTMLDivElement>(null);
    const [internalSearchQuery, setInternalSearchQuery] = React.useState("");
    const selectedOption = options.find((opt) => opt.id === value);

    // Use internal state if onSearchChange is not provided
    const currentSearchQuery = onSearchChange ? searchQuery : internalSearchQuery;

    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          onOpenChange?.(false);
        }
      };

      if (isOpen) {
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
          document.removeEventListener("mousedown", handleClickOutside);
        };
      }
    }, [isOpen, onOpenChange]);

    const handleToggle = () => {
      if (!disabled) {
        onOpenChange?.(!isOpen);
      }
    };

    const handleSelect = (option: DropdownOption) => {
      onChange(option);
      onOpenChange?.(false);
    };

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const query = e.target.value;
      if (onSearchChange) {
        onSearchChange(query);
      } else {
        setInternalSearchQuery(query);
      }
      onSearch?.(query);
    };

    const filteredOptions = options.filter((opt) =>
      opt.label.toLowerCase().includes(currentSearchQuery.toLowerCase())
    );

    return (
      <div ref={dropdownRef} style={{ position: "relative", overflow: "visible", zIndex: 100 }}>
        {label && (
          <label
            style={{
              display: "block",
              fontSize: "0.75rem",
              fontWeight: "500",
              color: "#111827",
              marginBottom: "0.25rem",
            }}
          >
            {label} {required && "*"}
          </label>
        )}

        <button
          type="button"
          onClick={handleToggle}
          disabled={disabled}
          style={{
            width: "100%",
            padding: "0.375rem 0.625rem",
            border: error ? "1px solid #ef4444" : "1px solid #e5e7eb",
            borderRadius: "0.375rem",
            fontSize: "0.75rem",
            textAlign: "left",
            backgroundColor: error ? "#fef2f2" : "#ffffff",
            cursor: disabled ? "not-allowed" : "pointer",
            transition: "all 0.2s ease",
            opacity: disabled ? 0.6 : 1,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
          onMouseEnter={(e) => {
            if (!disabled) {
              e.currentTarget.style.borderColor = "#d1d5db";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = error ? "#ef4444" : "#e5e7eb";
          }}
        >
          <span style={{ color: selectedOption ? "#111827" : "#9ca3af" }}>
            {selectedOption?.label || placeholder}
          </span>
          <span
            style={{
              transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
              transition: "transform 0.2s ease",
              color: "#6b7280",
            }}
          >
            ▼
          </span>
        </button>

        {isOpen && !disabled && (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              backgroundColor: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: "0.375rem",
              marginTop: "0.25rem",
              maxHeight: "240px",
              overflowY: "auto",
              zIndex: 99999,
              boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
            }}
          >
            {/* Search Input */}
            <input
              type="text"
              placeholder="Search..."
              value={currentSearchQuery}
              onChange={handleSearchChange}
              onClick={(e) => e.stopPropagation()}
              onMouseDown={(e) => e.stopPropagation()}
              autoFocus
              style={{
                width: "100%",
                padding: "0.375rem 0.625rem",
                borderBottom: "1px solid #e5e7eb",
                fontSize: "0.75rem",
                border: "none",
                borderRadius: "0.375rem 0.375rem 0 0",
                boxSizing: "border-box",
              }}
            />

            {/* Options */}
            {isLoading ? (
              <div
                style={{
                  padding: "0.5rem 0.625rem",
                  textAlign: "center",
                  color: "#6b7280",
                  fontSize: "0.75rem",
                }}
              >
                Loading...
              </div>
            ) : filteredOptions.length === 0 ? (
              <div
                style={{
                  padding: "0.5rem 0.625rem",
                  textAlign: "center",
                  color: "#6b7280",
                  fontSize: "0.75rem",
                }}
              >
                No options found
              </div>
            ) : (
              filteredOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelect(option)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    padding: "0.375rem 0.625rem",
                    backgroundColor:
                      value === option.id ? "#dbeafe" : "#ffffff",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "0.75rem",
                    color: value === option.id ? "#2563eb" : "#111827",
                    fontWeight: value === option.id ? "600" : "400",
                    transition: "all 0.15s ease",
                  }}
                  onMouseEnter={(e) => {
                    if (value !== option.id) {
                      e.currentTarget.style.backgroundColor = "#f3f4f6";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (value !== option.id) {
                      e.currentTarget.style.backgroundColor = "#ffffff";
                    }
                  }}
                >
                  {option.label}
                </button>
              ))
            )}
          </div>
        )}

        {error && (
          <span
            style={{
              fontSize: "0.75rem",
              fontWeight: "600",
              color: "#ef4444",
              marginTop: "0.25rem",
              display: "block",
            }}
          >
            {error}
          </span>
        )}
      </div>
    );
  }
);

Dropdown.displayName = "Dropdown";

export default Dropdown;
