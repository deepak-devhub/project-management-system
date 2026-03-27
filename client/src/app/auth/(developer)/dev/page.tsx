"use client";

/**
 * Developer Dashboard
 * Shows personalized statistics for developers
 * - My Projects (count of projects user is a member of)
 * - My Tasks (total tasks assigned to user)
 * - In Progress (assigned tasks with in_progress status)
 * - Completed (assigned tasks with done status)
 */

import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { Briefcase, CheckSquare, Clock, CheckCircle2 } from "lucide-react";
import { DEVELOPER_ROUTES } from "@/lib/constants";

export default function DeveloperDashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState({
    myProjects: 0,
    myTasks: 0,
    inProgress: 0,
    completed: 0,
    isLoading: true,
    error: null as string | null
  });

  useEffect(() => {
    if (user?.id) {
      fetchStats();
    }
  }, [user?.id]);

  const fetchStats = async () => {
    try {
      setStats(prev => ({ ...prev, isLoading: true, error: null }));

      const response = await api.get<any>('/tasks/dashboard/stats');

      setStats({
        myProjects: response.data.my_projects_count || 0,
        myTasks: response.data.my_tasks_count || 0,
        inProgress: response.data.pending_tasks_count || 0,
        completed: response.data.completed_tasks_count || 0,
        isLoading: false,
        error: null
      });
    } catch (err) {
      setStats(prev => ({
        ...prev,
        isLoading: false,
        error: 'Failed to load your statistics'
      }));
      console.error('Error fetching dashboard stats:', err);
    }
  };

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
          Welcome, {user?.name}!
        </h1>
        <p style={{ fontSize: '0.875rem', color: '#6b7280' }}>
          Here's what's on your plate today.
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

      {/* Stats Grid - 4 columns */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <StatCard
          icon={Briefcase}
          label="My Projects"
          value={stats.myProjects}
          bgColor="#dbeafe"
          iconColor="#2563eb"
        />
        <StatCard
          icon={CheckSquare}
          label="My Tasks"
          value={stats.myTasks}
          bgColor="#fee2e2"
          iconColor="#dc2626"
        />
        <StatCard
          icon={Clock}
          label="In Progress"
          value={stats.inProgress}
          bgColor="#fef3c7"
          iconColor="#b45309"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={stats.completed}
          bgColor="#d1fae5"
          iconColor="#059669"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#111827', marginBottom: '1rem' }}>
          Quick Access
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '1.5rem'
        }}>
          <ActionCard
            title="View My Projects"
            description="See all projects you're assigned to"
            href={DEVELOPER_ROUTES.PROJECTS}
            icon={Briefcase}
          />
          <ActionCard
            title="View My Tasks"
            description="See all tasks assigned to you"
            href={DEVELOPER_ROUTES.TASKS}
            icon={CheckSquare}
          />
        </div>
      </div>
    </div>
  );
}
