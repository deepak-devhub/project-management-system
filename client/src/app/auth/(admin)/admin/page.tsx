"use client";

/**
 * Admin Dashboard
 * Shows global statistics and quick actions for admin users
 */

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Users, Briefcase, CheckSquare, CheckCircle2 } from "lucide-react";
import { ADMIN_ROUTES } from "@/lib/constants";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    isLoading: true,
    error: null as string | null
  });

  const fetchStats = async () => {
    try {
      setStats(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await api.get<any>('/tasks/dashboard/stats');

      setStats({
        totalEmployees: response.data.total_employees_count || 0,
        totalProjects: response.data.my_projects_count || 0,
        totalTasks: response.data.my_tasks_count || 0,
        completedTasks: response.data.completed_tasks_count || 0,
        isLoading: false,
        error: null
      });
    } catch (err) {
      setStats(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to load statistics'
      }));
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const StatCard = ({
    icon: Icon,
    label,
    value,
    bgColor,
    iconColor
  }: {
    icon: any;
    label: string;
    value: number;
    bgColor: string;
    iconColor: string;
  }) => (
    <div style={{
      backgroundColor: '#ffffff',
      borderRadius: '0.5rem',
      border: '1px solid #e5e7eb',
      padding: '1.5rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }}>
      <div>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.5rem', margin: 0 }}>
          {label}
        </p>
        <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#111827', margin: 0 }}>
          {value}
        </p>
      </div>
      <div style={{
        width: '3rem',
        height: '3rem',
        borderRadius: '0.5rem',
        backgroundColor: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Icon size={24} color={iconColor} />
      </div>
    </div>
  );

  const ActionCard = ({
    title,
    description,
    href,
    icon: Icon
  }: {
    title: string;
    description: string;
    href: string;
    icon: any;
  }) => (
    <a href={href} style={{
      backgroundColor: '#ffffff',
      borderRadius: '0.5rem',
      border: '1px solid #e5e7eb',
      padding: '1.5rem',
      textDecoration: 'none',
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem'
    }} onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
      e.currentTarget.style.transform = 'translateY(-2px)';
    }} onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = 'none';
      e.currentTarget.style.transform = 'translateY(0)';
    }}>
      <div style={{
        width: '3rem',
        height: '3rem',
        borderRadius: '0.5rem',
        backgroundColor: '#dbeafe',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Icon size={24} color='#2563eb' />
      </div>
      <div>
        <p style={{ fontSize: '1rem', fontWeight: '600', color: '#111827', margin: '0 0 0.25rem 0' }}>
          {title}
        </p>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>
          {description}
        </p>
      </div>
    </a>
  );

  return (
    <div style={{ padding: 0 }}>
      {/* Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', color: '#111827', marginBottom: '0.5rem' }}>
          Dashboard
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
          Welcome back! Here's an overview of your system.
        </p>
      </div>

      {/* Error Message */}
      {stats.error && (
        <div style={{
          padding: '1rem',
          backgroundColor: '#fee2e2',
          border: '1px solid #fecaca',
          borderRadius: '0.375rem',
          color: '#991b1b',
          marginBottom: '1.5rem',
          fontSize: '0.875rem'
        }}>
          {stats.error}
        </div>
      )}

      {/* Stats Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <StatCard
          icon={Users}
          label="Total Employees"
          value={stats.totalEmployees}
          bgColor="#f3f4f6"
          iconColor="#6b7280"
        />
        <StatCard
          icon={Briefcase}
          label="Total Projects"
          value={stats.totalProjects}
          bgColor="#dbeafe"
          iconColor="#2563eb"
        />
        <StatCard
          icon={CheckSquare}
          label="Total Tasks"
          value={stats.totalTasks}
          bgColor="#fee2e2"
          iconColor="#dc2626"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed Tasks"
          value={stats.completedTasks}
          bgColor="#d1fae5"
          iconColor="#059669"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
          Quick Actions
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '1.5rem'
        }}>
          <ActionCard
            title="Add Developers"
            description="Create a new developer account"
            href={ADMIN_ROUTES.EMPLOYEES}
            icon={Users}
          />
          <ActionCard
            title="Create Project"
            description="Start a new project"
            href={ADMIN_ROUTES.PROJECTS}
            icon={Briefcase}
          />
          <ActionCard
            title="Create Task"
            description="Add a new task"
            href={ADMIN_ROUTES.TASKS}
            icon={CheckSquare}
          />
        </div>
      </div>
    </div>
  );
}
