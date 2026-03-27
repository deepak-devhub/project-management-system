/**
 * Award-Winning Project Timeline Component
 * Cinematic, data-storytelling focused timeline visualization
 */

"use client";

import React from "react";
import { ArrowRight, Circle, CheckCircle2 } from "lucide-react";

interface TimelineProject {
  id: string;
  name: string;
  phase: "planning" | "development" | "review" | "create";
  progress: number;
  daysLeft: number;
  team: number;
  color: "acid" | "electric" | "neutral";
}

const ProjectTimeline = () => {
  const projects: TimelineProject[] = [
    {
      id: "1",
      name: "AI Creative Suite",
      phase: "development",
      progress: 72,
      daysLeft: 14,
      team: 5,
      color: "acid",
    },
    {
      id: "2",
      name: "Brand Guidelines Redesign",
      phase: "review",
      progress: 95,
      daysLeft: 3,
      team: 3,
      color: "electric",
    },
    {
      id: "3",
      name: "Client Onboarding Portal",
      phase: "planning",
      progress: 25,
      daysLeft: 30,
      team: 4,
      color: "neutral",
    },
  ];

  const phaseConfig = {
    planning: { label: "Planning", color: "#888" },
    development: { label: "Development", color: "#00ff41" },
    review: { label: "Review", color: "#0080ff" },
    create: { label: "create", color: "#ff6b9d" },
  };

  const colorMap = {
    acid: "from-[#00ff41] to-[#00cc33]",
    electric: "from-[#0080ff] to-[#00b8ff]",
    neutral: "from-[#666] to-[#444]",
  };

  return (
    <div className="space-y-12">
      {/* Section Header */}
      <div className="space-y-3 border-b border-[var(--border-light)] pb-8">
        <div className="mono-label">Project Evolution</div>
        <h2 className="serif-headline serif-md text-white">
          Timeline & Momentum
        </h2>
        <p className="text-sm text-gray-400 max-w-md">
          Real-time project trajectories. Track progress, anticipate blockers,
          celebrate wins.
        </p>
      </div>

      {/* Timeline Container */}
      <div className="space-y-8">
        {projects.map((project, idx) => (
          <div key={project.id} className="group">
            {/* Project Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-2 h-2 rounded-full bg-[var(--primary)]"></div>
                  <h3 className="text-base font-bold text-white">
                    {project.name}
                  </h3>
                </div>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span className="mono-text">{phaseConfig[project.phase].label}</span>
                  <span>
                    {project.daysLeft} day{project.daysLeft !== 1 ? "s" : ""} left
                  </span>
                  <span>{project.team} team members</span>
                </div>
              </div>

              {/* Progress Badge */}
              <div className="text-right">
                <div className="text-2xl font-bold bg-gradient-to-r from-[#00ff41] to-[#00cc33] bg-clip-text text-transparent">
                  {project.progress}%
                </div>
                <div className="text-xs text-gray-500 mono-text">Complete</div>
              </div>
            </div>

            {/* Cinematic Progress Bar */}
            <div className="relative h-2 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden border border-[var(--border-light)]">
              {/* Gradient Progress */}
              <div
                className={`h-full bg-gradient-to-r ${colorMap[project.color]} transition-all duration-500 relative overflow-hidden`}
                style={{ width: `${project.progress}%` }}
              >
                {/* Shimmer Effect */}
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)",
                    animation: "shimmer 2s infinite",
                  }}
                ></div>
              </div>

              {/* Milestone Markers */}
              <div className="absolute inset-0 flex items-center">
                {[25, 50, 75].map((mark) => (
                  <div
                    key={mark}
                    className="absolute top-1/2 -translate-y-1/2 w-0.5 h-4 bg-[var(--border-light)] -translate-x-1/2"
                    style={{ left: `${mark}%` }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Hover State - Additional Data */}
            <div className="mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <div className="flex items-center gap-6 text-xs">
                <div className="px-3 py-1.5 bg-[rgba(0,255,65,0.1)] text-[#00ff41] rounded border border-[rgba(0,255,65,0.2)]">
                  <span className="mono-text">+{Math.floor(Math.random() * 5) + 1} updates this week</span>
                </div>
                <button className="flex items-center gap-1 text-[#00b8ff] hover:text-[#0080ff] transition-colors">
                  View details <ArrowRight size={12} />
                </button>
              </div>
            </div>

            {/* Divider */}
            {idx < projects.length - 1 && (
              <div className="mt-8 border-t border-[var(--border-light)] opacity-50"></div>
            )}
          </div>
        ))}
      </div>

      {/* CTA */}
      <div className="flex items-center justify-center mt-8">
        <button className="btn-tertiary">
          View All Projects <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
};

export default ProjectTimeline;
