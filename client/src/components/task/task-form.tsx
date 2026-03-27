/**
 * Task form component
 */

"use client";

import { useState } from "react";
import { Task, TaskStatus, TaskCreateRequest } from "@/types/task";
import Input from "../ui/input";
import Button from "../ui/button";

interface TaskFormProps {
  projectId: number;
  initialData?: Task;
  onSubmit: (data: TaskCreateRequest | any) => Promise<void>;
  isLoading?: boolean;
}

export const TaskForm = ({
  projectId,
  initialData,
  onSubmit,
  isLoading = false,
}: TaskFormProps) => {
  const [formData, setFormData] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    status: initialData?.status || TaskStatus.TODO,
    project_id: projectId,
  });

  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!formData.title.trim()) {
      setError("Title is required");
      return;
    }

    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save task");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}

      <Input
        label="Title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        required
      />

      <div>
        <label className="block text-xs font-medium text-gray-700 mb-0.5">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full px-2.5 py-1.5 border border-gray-300 rounded text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows={3}
        />
      </div>

      <div>
        <label style={{ display: "block", fontSize: "0.75rem", fontWeight: "500", color: "#111827", marginBottom: "0.25rem" }}>Status</label>
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          style={{
            width: "100%",
            padding: "0.375rem 0.625rem",
            border: "1px solid #e5e7eb",
            borderRadius: "0.375rem",
            fontSize: "0.75rem",
            backgroundColor: "#ffffff",
            cursor: "pointer"
          }}
        >
          <option value={TaskStatus.TODO}>To Do</option>
          <option value={TaskStatus.IN_PROGRESS}>In Progress</option>
          <option value={TaskStatus.DONE}>Done</option>
        </select>
      </div>

      <Button type="submit" variant="primary" isLoading={isLoading}>
        {initialData ? "Update Task" : "Create Task"}
      </Button>
    </form>
  );
};
