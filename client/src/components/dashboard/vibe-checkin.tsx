/**
 * Vibe Check-In Component
 * Qualitative team morale and creative momentum tracker
 * Award-winning minimalist interaction pattern
 */

"use client";

import React, { useState } from "react";
import { Heart, MessageSquare, Send, TrendingUp, Zap } from "lucide-react";

interface VibeEntry {
  id: string;
  name: string;
  vibe: number;
  mood: "energized" | "focused" | "struggling" | "creative" | "calm";
  message?: string;
  timestamp: Date;
  emoji: string;
}

const VibeCheckin = () => {
  const [hasVotedToday, setHasVotedToday] = useState(false);
  const [selectedVibe, setSelectedVibe] = useState<number | null>(null);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const vibeEntries: VibeEntry[] = [
    {
      id: "1",
      name: "Alex Chen",
      vibe: 5,
      mood: "energized",
      message:
        "New project kickoff has everyone pumped. The energy is immaculate.",
      timestamp: new Date(Date.now() - 30 * 60000),
      emoji: "⚡",
    },
    {
      id: "2",
      name: "Sam Patel",
      vibe: 3,
      mood: "struggling",
      message: "Deadline pressure is real. Need some slack to breathe.",
      timestamp: new Date(Date.now() - 90 * 60000),
      emoji: "😮‍💨",
    },
    {
      id: "3",
      name: "Morgan Lee",
      vibe: 4,
      mood: "creative",
      message: "In the zone with the new visual direction. Love where this is going.",
      timestamp: new Date(Date.now() - 2 * 3600000),
      emoji: "🎨",
    },
    {
      id: "4",
      name: "Casey Rivera",
      vibe: 5,
      mood: "focused",
      message: "Deep work day. Motion design is flowing.",
      timestamp: new Date(Date.now() - 4 * 3600000),
      emoji: "🎬",
    },
  ];

  const moodConfig = {
    energized: { color: "#ff6b9d", label: "Energized", emoji: "⚡" },
    focused: { color: "#00ff41", label: "Focused", emoji: "🎯" },
    creative: { color: "#0080ff", label: "Creative", emoji: "🎨" },
    struggling: { color: "#ff9500", label: "Struggling", emoji: "😮‍💨" },
    calm: { color: "#8b5cf6", label: "Calm", emoji: "🧘" },
  };

  const handleSubmitVibe = () => {
    if (selectedVibe && selectedMood) {
      setHasVotedToday(true);
      setSelectedVibe(null);
      setSelectedMood(null);
      setMessage("");
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  const avgVibe = Math.round(
    vibeEntries.reduce((sum, v) => sum + v.vibe, 0) / vibeEntries.length
  );

  return (
    <div className="space-y-12">
      {/* Section Header */}
      <div className="space-y-3 border-b border-[var(--border-light)] pb-8">
        <div className="mono-label">Team Pulse</div>
        <h2 className="serif-headline serif-md text-white">Vibe Check-In</h2>
        <p className="text-sm text-gray-400 max-w-md">
          How's the creative energy today? Share your state of mind and see
          what's on your team's mind.
        </p>
      </div>

      {/* Current Vibe Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Average Vibe */}
        <div className="col-span-1 glass-effect rounded-lg p-6 border border-[var(--border-light)]">
          <div className="text-xs text-gray-400 mono-label mb-3">Today's Vibe</div>
          <div className="flex items-baseline gap-2 mb-4">
            <span className="text-4xl font-bold bg-gradient-to-r from-[#ff6b9d] to-[#ff9500] bg-clip-text text-transparent">
              {avgVibe}
            </span>
            <span className="text-lg text-gray-400">/5</span>
          </div>

          {/* Vibe Indicator Bar */}
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((v) => (
              <div
                key={v}
                className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                  v <= avgVibe
                    ? "bg-gradient-to-r from-[#ff6b9d] to-[#ff9500]"
                    : "bg-[rgba(255,255,255,0.1)]"
                }`}
              ></div>
            ))}
          </div>

          <p className="text-xs text-gray-400 mt-4">
            Team is {"energized and creative today".split(" ")[0]}
          </p>
        </div>

        {/* Mood Distribution */}
        <div className="col-span-1 glass-effect rounded-lg p-6 border border-[var(--border-light)]">
          <div className="text-xs text-gray-400 mono-label mb-4">Mood Mix</div>
          <div className="space-y-2">
            {Object.entries(moodConfig).map(([key, config]) => {
              const count = vibeEntries.filter(
                (v) => v.mood === key
              ).length;
              return (
                <div key={key} className="flex items-center gap-2">
                  <span className="text-lg w-5">{config.emoji}</span>
                  <div className="flex-1 h-1.5 bg-[rgba(255,255,255,0.05)] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${(count / vibeEntries.length) * 100}%`,
                        backgroundColor: config.color,
                      }}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-400 w-4">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Vibe Form */}
        <div className="col-span-1 glass-effect-strong rounded-lg p-6 border border-[rgba(0,255,65,0.2)]">
          <div className="text-xs text-gray-400 mono-label mb-4">Your Vibe</div>

          {hasVotedToday ? (
            <div className="text-center py-8">
              <Heart className="w-8 h-8 text-[#ff6b9d] mx-auto mb-3" />
              <p className="text-sm text-gray-300 font-medium">
                Thanks for sharing!
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Come back tomorrow to vibe again.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Vibe Scale */}
              <div className="flex justify-between gap-2">
                {[1, 2, 3, 4, 5].map((v) => (
                  <button
                    key={v}
                    onClick={() => setSelectedVibe(v)}
                    className={`flex-1 py-2 rounded-lg transition-all duration-300 font-semibold text-sm ${
                      selectedVibe === v
                        ? "bg-gradient-to-r from-[#ff6b9d] to-[#ff9500] text-[#0f0f0f] scale-110"
                        : "bg-[rgba(255,255,255,0.05)] text-gray-400 hover:bg-[rgba(255,255,255,0.1)]"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>

              {/* Mood Selector - Grid */}
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(moodConfig).map(([key, config]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedMood(key)}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all duration-300 flex items-center justify-center gap-1 ${
                      selectedMood === key
                        ? "bg-[rgba(255,255,255,0.2)] text-white border border-white"
                        : "bg-[rgba(255,255,255,0.05)] text-gray-400 hover:bg-[rgba(255,255,255,0.1)]"
                    }`}
                  >
                    <span>{config.emoji}</span>
                    <span>{config.label}</span>
                  </button>
                ))}
              </div>

              {/* Optional Message */}
              <div className="relative">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Something on your mind? (optional)"
                  className="input-modern resize-none h-16 text-xs placeholder-gray-600"
                />
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmitVibe}
                disabled={!selectedVibe || !selectedMood}
                className={`w-full py-2 rounded-lg font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
                  selectedVibe && selectedMood
                    ? "btn-modern"
                    : "bg-[rgba(255,255,255,0.05)] text-gray-500 cursor-not-allowed"
                }`}
              >
                <Send size={14} />
                Share Vibe
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Vibe Feed */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white mono-text uppercase tracking-widest">
          Recent Vibes
        </h3>

        <div className="space-y-3">
          {vibeEntries.map((entry, idx) => {
            const moodColor = moodConfig[entry.mood].color;
            return (
              <div
                key={entry.id}
                className="group glass-effect rounded-lg p-4 border border-[var(--border-light)] hover:border-[var(--primary)] hover:shadow-glow transition-all duration-300"
                style={{
                  animation: `slideInLeft 0.6s ease-out ${idx * 0.1}s both`,
                }}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar Placeholder */}
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0 border border-[var(--border-light)]"
                    style={{ borderColor: moodColor }}
                  >
                    {entry.emoji}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-sm font-bold text-white">
                        {entry.name}
                      </h4>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((v) => (
                          <div
                            key={v}
                            className={`w-1.5 h-1.5 rounded-full ${
                              v <= entry.vibe ? "bg-[#ff6b9d]" : "bg-[rgba(255,255,255,0.1)]"
                            }`}
                          ></div>
                        ))}
                      </div>
                    </div>

                    {entry.message && (
                      <p className="text-sm text-gray-300 mb-2">
                        "{entry.message}"
                      </p>
                    )}

                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span style={{ color: moodColor }} className="font-semibold mono-text">
                        {moodConfig[entry.mood].label}
                      </span>
                      <span>•</span>
                      <span>{formatTime(entry.timestamp)}</span>
                    </div>
                  </div>

                  {/* Interaction */}
                  <button className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-gray-400 hover:text-[#ff6b9d]">
                    <Heart size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default VibeCheckin;
