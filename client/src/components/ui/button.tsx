/**
 * KDS Design Button Component
 * Reusable button with KDS styling
 */

"use client";

import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: "small" | "base" | "large";
  isLoading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "base",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const getStyles = () => {
      const baseStyle = {
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.375rem",
        fontWeight: "600",
        fontSize: "0.75rem",
        borderRadius: "0.375rem",
        border: "none",
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.2s ease",
        opacity: disabled ? 0.5 : 1,
      };

      const variantStyles: Record<string, React.CSSProperties> = {
        primary: {
          ...baseStyle,
          backgroundColor: "#2563eb",
          color: "#ffffff",
        },
        secondary: {
          ...baseStyle,
          backgroundColor: "#ffffff",
          color: "#111827",
          border: "1px solid #d1d5db",
        },
        danger: {
          ...baseStyle,
          backgroundColor: "#ef4444",
          color: "#ffffff",
        },
        outline: {
          ...baseStyle,
          backgroundColor: "transparent",
          color: "#2563eb",
          border: "1px solid #2563eb",
        },
      };

      const sizeStyles: Record<string, React.CSSProperties> = {
        small: {
          padding: "0.25rem 0.5rem",
          fontSize: "0.625rem",
          fontWeight: "500",
        },
        base: {
          padding: "0.375rem 0.75rem",
          fontSize: "0.75rem",
        },
        large: {
          padding: "0.5rem 1rem",
          fontSize: "0.875rem",
        },
      };

      return {
        ...variantStyles[variant],
        ...sizeStyles[size],
      };
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        style={getStyles()}
        onMouseEnter={(e) => {
          if (!disabled) {
            const btn = e.currentTarget;
            if (variant === "primary") {
              btn.style.backgroundColor = "#1d4ed8";
            } else if (variant === "secondary") {
              btn.style.backgroundColor = "#f3f4f6";
            } else if (variant === "danger") {
              btn.style.backgroundColor = "#dc2626";
            }
          }
        }}
        onMouseLeave={(e) => {
          if (!disabled) {
            const btn = e.currentTarget;
            if (variant === "primary") {
              btn.style.backgroundColor = "#2563eb";
            } else if (variant === "secondary") {
              btn.style.backgroundColor = "#ffffff";
            } else if (variant === "danger") {
              btn.style.backgroundColor = "#ef4444";
            }
          }
        }}
        {...props}
      >
        {isLoading ? (
          <>
            <div
              style={{
                width: "14px",
                height: "14px",
                border: "2px solid currentColor",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 0.8s linear infinite",
              }}
            />
            <span>Loading...</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
