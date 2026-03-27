/**
 * Design System Showcase & Component Library
 * Demonstrates the award-winning Awwwards aesthetic
 */

"use client";

import React from "react";
import { Heart, Zap, AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";

export const DesignShowcase = () => {
  return (
    <div className="space-y-16 py-16">
      {/* Typography Showcase */}
      <section className="space-y-8">
        <div className="border-b border-[var(--border-light)] pb-8">
          <div className="mono-label mb-4">Design System</div>
          <h2 className="serif-headline serif-lg text-white mb-2">
            Typography & Hierarchy
          </h2>
          <p className="text-sm text-gray-400">
            Playfair Display for cinematic headlines, Space Mono for data labels,
            Inter for functional text.
          </p>
        </div>

        <div className="space-y-12">
          <div>
            <p className="mono-label mb-3">Display XL (Serif)</p>
            <h1 className="serif-headline serif-lg">
              Crafted for Creative Excellence
            </h1>
          </div>

          <div>
            <p className="mono-label mb-3">Display Large (Serif)</p>
            <h2 className="serif-headline serif-md">
              Real-Time Project Momentum
            </h2>
          </div>

          <div>
            <p className="mono-label mb-3">Display Small (Serif)</p>
            <h3 className="serif-headline serif-sm">Team Bandwidth Heat-Map</h3>
          </div>

          <div>
            <p className="mono-label mb-3">Monospace Label</p>
            <p className="mono-text text-sm">
              TEAM_CAPACITY · WORKLOAD_DISTRIBUTION · PROJECT_MOMENTUM
            </p>
          </div>

          <div>
            <p className="mono-label mb-3">Body Text</p>
            <p className="text-sm text-gray-300 max-w-2xl">
              The dashboard combines data storytelling with cinematic design.
              Every visualization tells a story about your creative operations,
              from project timelines to team vibes. Ultra-minimalist layouts with
              maximum impact.
            </p>
          </div>
        </div>
      </section>

      {/* Color Palette */}
      <section className="space-y-8">
        <div className="border-b border-[var(--border-light)] pb-8">
          <div className="mono-label mb-4">Color System</div>
          <h2 className="serif-headline serif-md text-white mb-2">
            Acid Green & Electric Blue
          </h2>
          <p className="text-sm text-gray-400">
            High-contrast accent colors on dark Eerie Black backgrounds. Sharp,
            sophisticated, cinematic.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Acid Green */}
          <div className="space-y-2">
            <div className="w-full h-24 rounded-lg bg-[#00ff41] border border-[rgba(0,255,65,0.3)]"></div>
            <p className="mono-text text-xs text-gray-400">Acid Green</p>
            <p className="text-xs text-gray-500">#00ff41</p>
          </div>

          {/* Electric Blue */}
          <div className="space-y-2">
            <div className="w-full h-24 rounded-lg bg-[#0080ff] border border-[rgba(0,128,255,0.3)]"></div>
            <p className="mono-text text-xs text-gray-400">Electric Blue</p>
            <p className="text-xs text-gray-500">#0080ff</p>
          </div>

          {/* Dark 950 */}
          <div className="space-y-2">
            <div className="w-full h-24 rounded-lg bg-[#0f0f0f] border border-[rgba(255,255,255,0.2)]"></div>
            <p className="mono-text text-xs text-gray-400">Eerie Black</p>
            <p className="text-xs text-gray-500">#0f0f0f</p>
          </div>

          {/* Border Gray */}
          <div className="space-y-2">
            <div className="w-full h-24 rounded-lg bg-[#2a2a2a] border border-[#333]"></div>
            <p className="mono-text text-xs text-gray-400">Border Light</p>
            <p className="text-xs text-gray-500">#2a2a2a</p>
          </div>
        </div>
      </section>

      {/* Button Styles */}
      <section className="space-y-8">
        <div className="border-b border-[var(--border-light)] pb-8">
          <div className="mono-label mb-4">Interaction</div>
          <h2 className="serif-headline serif-md text-white mb-2">
            Button & CTA Patterns
          </h2>
          <p className="text-sm text-gray-400">
            Liquid-smooth transitions with high-contrast states.
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs text-gray-400 mono-label">Primary Button</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn-modern">
                <Zap size={16} />
                Generate Report
              </button>
              <button className="btn-modern opacity-75">
                <Zap size={16} />
                Hover State
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-gray-400 mono-label">Secondary Button</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn-secondary-modern">
                <ArrowRight size={16} />
                View Details
              </button>
              <button className="btn-secondary-modern">
                <Heart size={16} />
                Favorite
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs text-gray-400 mono-label">Tertiary Button</p>
            <div className="flex flex-wrap gap-3">
              <button className="btn-tertiary">
                <ArrowRight size={14} />
                Learn More
              </button>
              <button className="btn-tertiary">
                <AlertCircle size={14} />
                Report Issue
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Status Badges */}
      <section className="space-y-8">
        <div className="border-b border-[var(--border-light)] pb-8">
          <div className="mono-label mb-4">Status System</div>
          <h2 className="serif-headline serif-md text-white mb-2">
            Badge & Indicator Styles
          </h2>
          <p className="text-sm text-gray-400">
            Color-coded status indicators for quick visual scanning.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <span className="status-badge">Available</span>
            <p className="text-xs text-gray-500">Ready to ship</p>
          </div>
          <div className="space-y-2">
            <span className="status-in-progress">In Progress</span>
            <p className="text-xs text-gray-500">Currently active</p>
          </div>
          <div className="space-y-2">
            <span className="status-done">Completed</span>
            <p className="text-xs text-gray-500">Shipped & live</p>
          </div>
          <div className="space-y-2">
            <span className="status-todo">Pending</span>
            <p className="text-xs text-gray-500">Awaiting action</p>
          </div>
        </div>
      </section>

      {/* Card Variations */}
      <section className="space-y-8">
        <div className="border-b border-[var(--border-light)] pb-8">
          <div className="mono-label mb-4">Components</div>
          <h2 className="serif-headline serif-md text-white mb-2">
            Glassmorphism Cards
          </h2>
          <p className="text-sm text-gray-400">
            Frosted glass effect with 1px borders and subtle gradients.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1 */}
          <div className="glass-effect rounded-lg p-6 border border-[var(--border-light)] hover:border-[var(--primary)] hover:shadow-glow transition-all duration-300">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="mono-label mb-2">Active Projects</p>
                <h3 className="text-3xl font-bold text-white">12</h3>
              </div>
              <div className="px-2 py-1 bg-[rgba(0,255,65,0.1)] border border-[rgba(0,255,65,0.2)] rounded">
                <span className="text-xs font-bold text-[#00ff41] mono-text">
                  +2
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              3 projects createing this month
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-effect rounded-lg p-6 border border-[var(--border-light)] hover:border-[var(--primary)] hover:shadow-glow transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="mono-label mb-2">Team Capacity</p>
                <h3 className="text-3xl font-bold text-white">78%</h3>
              </div>
              <div className="w-16 h-16 rounded-full border-2 border-[#0080ff] flex items-center justify-center">
                <span className="text-lg font-bold text-[#0080ff]">78</span>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              2 team members have availability
            </p>
          </div>
        </div>
      </section>

      {/* Animations Demo */}
      <section className="space-y-8">
        <div className="border-b border-[var(--border-light)] pb-8">
          <div className="mono-label mb-4">Motion</div>
          <h2 className="serif-headline serif-md text-white mb-2">
            Liquid Transitions
          </h2>
          <p className="text-sm text-gray-400">
            Smooth, cinematic animations with cubic-bezier easing.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-xs text-gray-400 mono-label mb-3">Fade In</p>
            <div className="animate-fade-in p-4 bg-[rgba(0,255,65,0.05)] border border-[rgba(0,255,65,0.2)] rounded-lg">
              <p className="text-sm text-gray-300">
                This element animates in with opacity and Y-translation.
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-400 mono-label mb-3">
              Glow Effect on Hover
            </p>
            <div className="group cursor-pointer p-4 bg-[rgba(0,255,65,0.05)] border border-[var(--border-light)] rounded-lg hover:border-[var(--primary)] hover:shadow-glow transition-all duration-300">
              <p className="text-sm text-gray-300">
                Hover to see the acid green glow effect activate.
              </p>
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-400 mono-label mb-3">Progress Bar</p>
            <div className="space-y-2">
              {[30, 60, 90].map((percent) => (
                <div key={percent} className="space-y-1">
                  <p className="text-xs text-gray-500">{percent}%</p>
                  <div className="h-2 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden border border-[var(--border-light)]">
                    <div
                      className="h-full bg-gradient-to-r from-[#00ff41] to-[#00cc33] transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DesignShowcase;
