import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, FolderOpen, CheckSquare, HelpCircle } from "lucide-react";

interface SidebarProps {
  role: "admin" | "developer";
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const menuItems = [
    {
      title: "Dashboard",
      href: role === "admin" ? "/auth/admin" : "/auth/dev",
      icon: LayoutDashboard,
    },
    ...(role === "admin"
      ? [
          {
            title: "Team Personnel",
            href: "/auth/employees",
            icon: Users,
          },
          {
            title: "Project Boards",
            href: "/auth/projects",
            icon: FolderOpen,
          },
          {
            title: "Operational Tasks",
            href: "/auth/tasks",
            icon: CheckSquare,
          },
        ]
      : [
          {
            title: "Projects",
            href: "/auth/dev/projects",
            icon: FolderOpen,
          },
          {
            title: "Tasks",
            href: "/auth/dev/tasks",
            icon: CheckSquare,
          },
        ]),
  ];

  return (
    <aside className="w-[300px] bg-white border-r border-[#f1f1f3] min-h-screen flex flex-col p-8 sticky top-0">
      <div className="mb-12">
        <div className="flex items-center gap-4 pl-1">
          <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center shadow-xl shadow-slate-200">
            <div className="w-5 h-5 border-[3px] border-white rounded-sm rotate-45" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tighter text-[#1a1a1e] leading-none">PMS</h2>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1.5">
              {role === "admin" ? "Management Console" : "Developer Portal"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4 ml-1"></p>
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          const IconComponent = item.icon as React.ComponentType<{ size: number; color: string }>;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${isActive ? "nav-link-active" : "hover:translate-x-1"}`}
            >
              <IconComponent size={20} color={isActive ? "#ffffff" : "#9ca3af"} />
              <span className="text-[11px] font-bold uppercase tracking-wider">{item.title}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-8">
        <div className="bg-slate-50/50 rounded-3xl p-6 border border-[#f1f1f3] shadow-sm">
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center mb-3 shadow-sm border border-[#f1f1f3]">
            <HelpCircle size={16} color="#9ca3af" />
          </div>
          <p className="text-xs font-bold text-slate-900 mb-1"></p>
          <p className="text-[10px] font-medium text-slate-400 mb-4 leading-relaxed line-clamp-2"></p>
          <button className="w-full py-2.5 bg-white border border-[#f1f1f3] rounded-xl text-[10px] font-bold text-slate-900 shadow-sm hover:bg-slate-900 hover:text-white transition-all transform hover:-translate-y-0.5 active:translate-y-0 group">
            
          </button>
        </div>
      </div>
    </aside>
  );
}
