"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  label?: string;
}

export const DatePicker: React.FC<DatePickerProps> = ({ value, onChange, label }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(
    value ? new Date(value) : new Date()
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }
  }, [isOpen]);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const handleDateClick = (day: number) => {
    const newDate = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    );
    const dateString = newDate.toISOString().split("T")[0];
    onChange(dateString);
    setIsOpen(false);
  };

  const handlePrevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1)
    );
  };

  const handleToday = () => {
    const today = new Date();
    const dateString = today.toISOString().split("T")[0];
    onChange(dateString);
    setCurrentDate(today);
    setIsOpen(false);
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = [];

  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const displayDate = value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      })
    : "dd-mm-yyyy";

  const selectedDay = value
    ? new Date(value).getDate()
    : null;

  return (
    <div ref={containerRef} style={{ position: "relative" }}>
      {label && (
        <label
          style={{
            display: "block",
            fontSize: "0.75rem",
            fontWeight: "500",
            color: "#111827",
            marginBottom: "0.25rem"
          }}
        >
          {label}
        </label>
      )}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: "100%",
          padding: "0.375rem 0.625rem",
          border: "1px solid #e5e7eb",
          borderRadius: "0.375rem",
          fontSize: "0.75rem",
          backgroundColor: "#ffffff",
          color: "#111827",
          cursor: "pointer",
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
        <span>{displayDate}</span>
        <span style={{ fontSize: "0.75rem" }}>📅</span>
      </button>

      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            marginTop: "0.5rem",
            backgroundColor: "#ffffff",
            border: "1px solid #e5e7eb",
            borderRadius: "0.375rem",
            padding: "0.75rem",
            zIndex: 99999,
            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)",
            minWidth: "240px"
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "0.75rem"
            }}
          >
            <button
              type="button"
              onClick={handlePrevMonth}
              style={{
                backgroundColor: "transparent",
                border: "none",
                cursor: "pointer",
                padding: "0.125rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <ChevronLeft size={14} />
            </button>
            <span
              style={{
                fontSize: "0.75rem",
                fontWeight: "600",
                color: "#111827"
              }}
            >
              {monthNames[currentDate.getMonth()]}, {currentDate.getFullYear()}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              style={{
                backgroundColor: "transparent",
                border: "none",
                cursor: "pointer",
                padding: "0.125rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
            >
              <ChevronRight size={14} />
            </button>
          </div>

          {/* Day names */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "0.125rem",
              marginBottom: "0.375rem"
            }}
          >
            {dayNames.map((day) => (
              <div
                key={day}
                style={{
                  textAlign: "center",
                  fontSize: "0.65rem",
                  fontWeight: "600",
                  color: "#6b7280",
                  padding: "0.125rem"
                }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar days */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: "0.125rem",
              marginBottom: "0.5rem"
            }}
          >
            {days.map((day, index) => (
              <button
                key={index}
                type="button"
                onClick={() => day && handleDateClick(day)}
                disabled={!day}
                style={{
                  padding: "0.375rem 0.25rem",
                  border: "none",
                  borderRadius: "0.25rem",
                  fontSize: "0.7rem",
                  backgroundColor:
                    day && selectedDay === day ? "#2563eb" : "#ffffff",
                  color:
                    day && selectedDay === day ? "#ffffff" : "#111827",
                  cursor: day ? "pointer" : "default",
                  fontWeight: day && selectedDay === day ? "600" : "400",
                  opacity: day ? 1 : 0,
                  transition: "all 0.15s ease"
                }}
                onMouseEnter={(e) => {
                  if (day && selectedDay !== day) {
                    e.currentTarget.style.backgroundColor = "#f3f4f6";
                  }
                }}
                onMouseLeave={(e) => {
                  if (day && selectedDay !== day) {
                    e.currentTarget.style.backgroundColor = "#ffffff";
                  }
                }}
              >
                {day}
              </button>
            ))}
          </div>

          {/* Footer buttons */}
          <div
            style={{
              display: "flex",
              gap: "0.375rem",
              justifyContent: "space-between",
              borderTop: "1px solid #e5e7eb",
              paddingTop: "0.5rem"
            }}
          >
            <button
              type="button"
              onClick={handleClear}
              style={{
                flex: 1,
                padding: "0.3rem 0.5rem",
                backgroundColor: "#f3f4f6",
                border: "1px solid #e5e7eb",
                borderRadius: "0.25rem",
                fontSize: "0.7rem",
                fontWeight: "500",
                color: "#6b7280",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#e5e7eb";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#f3f4f6";
              }}
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleToday}
              style={{
                flex: 1,
                padding: "0.3rem 0.5rem",
                backgroundColor: "#2563eb",
                border: "none",
                borderRadius: "0.25rem",
                fontSize: "0.7rem",
                fontWeight: "500",
                color: "#ffffff",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#1d4ed8";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#2563eb";
              }}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatePicker;
