/**
 * Navigation bar component with glassmorphism
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { ROUTES } from "@/lib/constants";

interface NavbarProps {
  user: {
    id: number;
    name: string;
    email: string;
    role: "admin" | "developer";
  };
}

export const Navbar = ({ user }: NavbarProps) => {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const [showDropdown, setShowDropdown] = useState(false);

  const handleLogout = () => {
    logout();
    router.push(ROUTES.LOGIN);
  };

  return (
    <nav className="glass-effect sticky top-0 z-40 border-b border-[#f1f1f3] h-20 flex items-center">
      <div className="max-w-7xl mx-auto w-full px-6 md:px-10 flex items-center justify-between">
        {/* Right side - User menu */}
        <div className="flex items-center gap-6">


          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-2xl bg-white hover:bg-slate-50 border border-[#f1f1f3] transition-all duration-300 hover:shadow-lg hover:shadow-slate-200/40"
            >
              <div className="w-8 h-8 bg-black rounded-xl flex items-center justify-center text-[10px] text-white font-bold ring-2 ring-white">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-left hidden md:block px-1">
                <p className="text-[11px] font-bold text-slate-900 leading-none">{user.name}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mt-1">{user.role}</p>
              </div>
              <svg
                className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${
                  showDropdown ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {/* Dropdown menu */}
            {showDropdown && (
              <div className="absolute right-0 mt-4 w-60 bg-white rounded-3xl shadow-2xl shadow-slate-200/50 border border-[#f1f1f3] py-2 z-50 animate-fade-in overflow-hidden">
                <div className="px-5 py-4 border-b border-[#f1f1f3] bg-slate-50/50">
                  <p className="text-xs font-bold text-slate-900">{user.name}</p>
                  <p className="text-[10px] font-medium text-slate-400 mt-0.5">{user.email}</p>
                </div>
                <div className="p-2">
                  <button className="w-full text-left px-4 py-2.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors">
                    Account Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2.5 text-[11px] font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors mt-1"
                  >
                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
