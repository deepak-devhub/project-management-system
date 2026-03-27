/**
 * Reusable search bar component - KDS Design Pattern
 */

import { X } from "lucide-react";
import { useState } from "react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  isLoading?: boolean;
  onClear?: () => void;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
  isLoading = false,
  onClear,
}: SearchBarProps) {
  return (
    <div style={{ position: "relative", width: "100%" }} className={className}>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          width: "100%",
          padding: "0.5rem 0.75rem",
          paddingRight: value || isLoading ? "32px" : "0.75rem",
          border: "1px solid #e5e7eb",
          borderRadius: "6px",
          fontSize: "0.875rem",
          backgroundColor: "#ffffff",
          transition: "all 0.2s ease",
          boxSizing: "border-box",
          color: "#111827",
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = "#d1d5db";
          e.currentTarget.style.boxShadow = "0 0 0 3px rgba(37, 99, 235, 0.1)";
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = "#e5e7eb";
          e.currentTarget.style.boxShadow = "none";
        }}
      />

      {/* Loading Spinner */}
      {isLoading && (
        <div
          style={{
            position: "absolute",
            right: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 5,
          }}
        >
          <div
            style={{
              width: "16px",
              height: "16px",
              border: "2px solid #e5e7eb",
              borderTop: "2px solid #2563eb",
              borderRadius: "50%",
              animation: "spin 0.8s linear infinite",
              boxSizing: "border-box",
            }}
          />
        </div>
      )}

      {/* Clear Button */}
      {value && !isLoading && (
        <button
          onClick={() => {
            onChange("");
            if (onClear) onClear();
          }}
          style={{
            position: "absolute",
            right: "12px",
            top: "50%",
            transform: "translateY(-50%)",
            zIndex: 5,
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "4px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#6b7280",
            transition: "color 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#111827";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "#6b7280";
          }}
          title="Clear search"
        >
          <X size={16} />
        </button>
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
