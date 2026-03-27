/**
 * Textarea component with validation support
 */

import React from "react";

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  maxLength?: number;
  showCharCount?: boolean;
  required?: boolean;
  isEmptyRequired?: boolean;  // Highlight if required field is empty
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      helperText,
      className = "",
      maxLength,
      showCharCount = false,
      isEmptyRequired = false,
      value = "",
      onChange,
      ...props
    },
    ref
  ) => {
    const [charCount, setCharCount] = React.useState(0);

    React.useEffect(() => {
      if (typeof value === "string") {
        setCharCount(value.length);
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCharCount(e.target.value.length);
      onChange?.(e);
    };

    const isOverLimit = maxLength && charCount > maxLength;
    const isEmpty = !value || value === "";
    const hasRequiredError = isEmptyRequired && isEmpty;

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <div className="flex justify-between items-center">
            <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider ml-1">
              {label}
            </label>
            {showCharCount && maxLength && (
              <span
                className={`text-[11px] ${
                  isOverLimit ? "text-red-500 font-bold" : "text-slate-400"
                }`}
              >
                {charCount}/{maxLength}
              </span>
            )}
          </div>
        )}
        <textarea
          ref={ref}
          className={`textarea-modern ${error || isOverLimit || hasRequiredError ? "border-red-500 ring-red-50 bg-red-50" : ""} ${className}`}
          style={{
            width: "100%",
            padding: "0.375rem 0.625rem",
            border: "1px solid #e5e7eb",
            borderRadius: "0.375rem",
            fontSize: "0.75rem",
            fontFamily: "inherit",
            transition: "all 0.2s ease",
            boxSizing: "border-box",
            resize: "vertical",
            minHeight: "5rem",
            ...((error || isOverLimit || hasRequiredError) && {
              borderColor: '#ef4444',
              backgroundColor: '#fef2f2',
            }),
          }}
          maxLength={maxLength}
          value={value}
          onChange={handleChange}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "#3b82f6";
            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(59, 130, 246, 0.1)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = (error || isOverLimit || hasRequiredError) ? "#ef4444" : "#e5e7eb";
            e.currentTarget.style.boxShadow = "none";
          }}
          {...props}
        />
        {error && <span className="text-[10px] font-bold text-red-500 ml-1">{error}</span>}
        {helperText && <span className="text-[10px] text-slate-400 ml-1">{helperText}</span>}
        {isOverLimit && (
          <span className="text-[10px] font-bold text-red-500 ml-1">
            Character limit exceeded
          </span>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export default Textarea;
