/**
 * Team Bandwidth Heat-Map Component
 * Interactive Bento-box style visualization
 * Shows workload distribution and team capacity at a glance
 */

"use client";

import React, { useState } from "react";
import {
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  MoreVertical,
} from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  capacity: number;
  projects: number;
  status: "available" | "moderate" | "overloaded" | "at-capacity";
}

const BandwidthHeatmap = () => {
  const [selectedMember, setSelectedMember] = useState<string | null>(null);

  const teamMembers: TeamMember[] = [
    {
      id: "1",
      name: "Alex Chen",
      role: "Creative Director",
      capacity: 85,
      projects: 4,
      status: "at-capacity",
    },
    {
      id: "2",
      name: "Jordan Smith",
      role: "Brand Designer",
      capacity: 45,
      projects: 2,
      status: "moderate",
    },
    {
      id: "3",
      name: "Sam Patel",
      role: "UX/UI Designer",
      capacity: 95,
      projects: 5,
      status: "overloaded",
    },
    {
      id: "4",
      name: "Morgan Lee",
      role: "Art Director",
      capacity: 30,
      projects: 1,
      status: "available",
    },
    {
      id: "5",
      name: "Casey Rivera",
      role: "Motion Designer",
      capacity: 70,
      projects: 3,
      status: "at-capacity",
    },
    {
      id: "6",
      name: "Taylor Kim",
      role: "Product Manager",
      capacity: 50,
      projects: 2,
      status: "moderate",
    },
  ];

  const statusConfig = {
    available: {
      color: "from-[#00ff41] to-[#00cc33]",
      label: "Available",
      bg: "bg-[rgba(0,255,65,0.1)]",
      border: "border-[rgba(0,255,65,0.3)]",
      text: "text-[#00ff41]",
    },
    moderate: {
      color: "from-[#0080ff] to-[#00b8ff]",
      label: "Moderate",
      bg: "bg-[rgba(0,128,255,0.1)]",
      border: "border-[rgba(0,128,255,0.3)]",
      text: "text-[#00b8ff]",
    },
    "at-capacity": {
      color: "from-[#ff9500] to-[#ff7500]",
      label: "At Capacity",
      bg: "bg-[rgba(255,149,0,0.1)]",
      border: "border-[rgba(255,149,0,0.3)]",
      text: "text-[#ff9500]",
    },
    overloaded: {
      color: "from-[#ff4444] to-[#cc0000]",
      label: "Overloaded",
      bg: "bg-[rgba(255,68,68,0.1)]",
      border: "border-[rgba(255,68,68,0.3)]",
      text: "text-[#ff4444]",
    },
  };

  const HeatmapCell = ({ member, index }: { member: TeamMember; index: number }) => {
    const config = statusConfig[member.status];
    const isSelected = selectedMember === member.id;

    return (
      <div
        key={member.id}
        onClick={() => setSelectedMember(isSelected ? null : member.id)}
        className={`group relative overflow-hidden rounded-lg border transition-all duration-300 cursor-pointer ${
          isSelected
            ? `${config.bg} ${config.border} border-2`
            : "bg-[rgba(20,20,20,0.4)] border-[var(--border-light)]"
        } p-4 backdrop-blur-sm hover:border-[var(--primary)] hover:bg-[rgba(0,255,65,0.05)] ${
          config.border
        } hover:shadow-glow`}
        style={{
          animation: `fadeIn 0.6s ease-out ${index * 0.1}s both`,
        }}
      >
        {/* Background Gradient */}
        <div
          className={`absolute -inset-1 bg-gradient-to-br ${config.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-lg -z-10`}
        ></div>

        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="font-bold text-sm text-white mb-1">{member.name}</h3>
            <p className="text-xs text-gray-400 mono-text">{member.role}</p>
          </div>
          <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-gray-400 hover:text-[#00ff41]">
            <MoreVertical size={16} />
          </button>
        </div>

        {/* Capacity Gauge */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Workload</span>
            <span className={`text-sm font-bold ${config.text}`}>
              {member.capacity}%
            </span>
          </div>

          {/* Animated Gauge */}
          <div className="relative h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden border border-[var(--border-light)]">
            <div
              className={`h-full bg-gradient-to-r ${config.color} transition-all duration-500 ease-out`}
              style={{
                width: `${member.capacity}%`,
                animation: `slideInLeft 1s ease-out ${index * 0.1}s both`,
              }}
            >
              {/* Shimmer */}
              <div
                className="absolute inset-0 opacity-40"
                style={{
                  background:
                    "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)",
                  animation: "shimmer 2s infinite",
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Active Projects */}
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-[var(--border-light)]">
          <span className="text-xs text-gray-400 mono-text">
            {member.projects} Active Project{member.projects !== 1 ? "s" : ""}
          </span>
          <div className="flex gap-1">
            {Array.from({ length: Math.min(member.projects, 3) }).map(
              (_, i) => (
                <div
                  key={i}
                  className="w-1.5 h-1.5 rounded-full bg-[#00ff41] opacity-70"
                ></div>
              )
            )}
            {member.projects > 3 && (
              <span className="text-xs text-gray-400">+{member.projects - 3}</span>
            )}
          </div>
        </div>

        {/* Status Badge */}
        <div className={`flex items-center gap-2 px-2 py-1 rounded ${config.bg} ${config.border} border`}>
          {member.status === "available" && (
            <CheckCircle2 size={12} className={config.text} />
          )}
          {(member.status === "at-capacity" || member.status === "overloaded") && (
            <AlertCircle size={12} className={config.text} />
          )}
          <span className={`text-xs font-semibold mono-text ${config.text}`}>
            {statusConfig[member.status].label}
          </span>
        </div>

        {/* Expanded State - Details */}
        {isSelected && (
          <div className="mt-4 pt-4 border-t border-[var(--border-light)] space-y-2 text-xs text-gray-400">
            <div className="flex justify-between">
              <span>Availability:</span>
              <span>{100 - member.capacity}% free</span>
            </div>
            <div className="flex justify-between">
              <span>Recommended:</span>
              <span>
                {member.status === "available"
                  ? "Add 1-2 more projects"
                  : member.status === "overloaded"
                    ? "Reallocate resources"
                    : "Maintain current load"}
              </span>
            </div>
          </div>
        )}
      </div>
    );
  };

  const totalCapacity = Math.round(
    teamMembers.reduce((sum, m) => sum + m.capacity, 0) / teamMembers.length
  );
  const overloadedCount = teamMembers.filter(
    (m) => m.status === "overloaded"
  ).length;
  const availableCount = teamMembers.filter(
    (m) => m.status === "available"
  ).length;

  return (
    <div className="space-y-12">
      {/* Section Header with Stats */}
      <div className="space-y-4 border-b border-[var(--border-light)] pb-8">
        <div className="mono-label">Team Intelligence</div>
        <h2 className="serif-headline serif-md text-white">
          Bandwidth Heat-Map
        </h2>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-[rgba(0,255,65,0.05)] border border-[rgba(0,255,65,0.2)] rounded-lg p-3">
            <div className="text-xs text-gray-400 mono-label mb-1">
              Team Capacity
            </div>
            <div className="text-xl font-bold text-[#00ff41]">
              {totalCapacity}%
            </div>
          </div>

          <div className="bg-[rgba(255,149,0,0.05)] border border-[rgba(255,149,0,0.2)] rounded-lg p-3">
            <div className="text-xs text-gray-400 mono-label mb-1">
              At Capacity
            </div>
            <div className="text-xl font-bold text-[#ff9500]">{overloadedCount}</div>
          </div>

          <div className="bg-[rgba(0,128,255,0.05)] border border-[rgba(0,128,255,0.2)] rounded-lg p-3">
            <div className="text-xs text-gray-400 mono-label mb-1">
              Available
            </div>
            <div className="text-xl font-bold text-[#00b8ff]">{availableCount}</div>
          </div>
        </div>
      </div>

      {/* Heatmap Grid - Bento Style */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {teamMembers.map((member, idx) => (
          <HeatmapCell key={member.id} member={member} index={idx} />
        ))}
      </div>

      {/* Team Insights */}
      {overloadedCount > 0 && (
        <div className="mt-8 p-4 bg-[rgba(255,68,68,0.05)] border border-[rgba(255,68,68,0.2)] rounded-lg">
          <div className="flex items-start gap-3">
            <AlertCircle size={16} className="text-[#ff4444] mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="text-[#ff4444] font-semibold mb-1">Team Alert</p>
              <p className="text-xs text-gray-400">
                {overloadedCount} team member{overloadedCount !== 1 ? "s" : ""} showing signs
                of overload. Consider reallocating{" "}
                {overloadedCount === 1 ? "their" : "their"} workload for optimal
                performance and morale.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BandwidthHeatmap;
