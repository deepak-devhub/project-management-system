"use client";

/**
 * Developer Dashboard Layout
 * Provides sidebar and header for developer users only
 * All developer pages (/auth/dev/*) inherit this layout
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/useAuthStore";
import { getNavItems } from "@/lib/rbac";
import { ADMIN_ROUTES, ROUTES } from "@/lib/constants";
import { LogOut } from "lucide-react";

function SidebarNav({ pathname }: { pathname: string }) {
  const isActive = (path: string) => pathname === path;
  const navItems = getNavItems('developer');

  return (
    <>
      {navItems.map(({ href, label, icon: IconComponent }) => {
        const active = isActive(href);
        return (
          <Link
            key={href}
            href={href}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              textDecoration: 'none',
              color: active ? '#2563eb' : '#374151',
              backgroundColor: active ? '#dbeafe' : 'transparent',
              fontWeight: active ? '600' : '400',
              transition: 'all 0.2s',
              cursor: 'pointer'
            }}
          >
            <IconComponent size={20} color={active ? '#2563eb' : '#6b7280'} />
            <span>{label}</span>
          </Link>
        );
      })}
    </>
  );
}

function LogoutButton() {
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <button
      onClick={handleLogout}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.5rem 1rem',
        borderRadius: '0.5rem',
        border: 'none',
        cursor: 'pointer',
        backgroundColor: 'transparent',
        color: '#dc2626',
        transition: 'all 0.2s',
        fontSize: '0.875rem',
        fontWeight: '500',
        width: '100%',
        justifyContent: 'flex-start'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#fee2e2';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
      title="Logout"
    >
      <LogOut size={20} />
      <span>Logout</span>
    </button>
  );
}

export default function DeveloperLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const hydrate = useAuthStore((state) => state.hydrate);
  const logout = useAuthStore((state) => state.logout);
  const [isHydrated, setIsHydrated] = useState(false);

  // Step 1: Hydrate auth state from storage on mount
  useEffect(() => {
    hydrate();
    setIsHydrated(true);
  }, [hydrate]);

  // Step 2: Check authorization after hydration
  useEffect(() => {
    if (!isHydrated) return;

    // No user found - redirect to login
    if (!user) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    // User is not developer - unauthorized access, logout and redirect
    if (user.role !== 'developer') {
      logout();
      router.replace(ROUTES.LOGIN);
    }
  }, [isHydrated, user, router, logout]);

  // Show nothing until hydrated and authorized
  if (!isHydrated || !user || user.role !== 'developer') {
    return null;
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f9fafb' }}>
      {/* Sidebar */}
      <aside
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          height: '100vh',
          width: '16rem',
          backgroundColor: 'white',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
          zIndex: 40,
          display: 'flex',
          flexDirection: 'column',
          padding: '1.5rem 0',
          borderRight: '1px solid #e5e7eb'
        }}
      >
        {/* Brand */}
        <div style={{ padding: '0 1.5rem', marginBottom: '1.5rem' }}>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#2563eb', margin: '0 0 0.5rem 0' }}>PMS</h1>
          <p style={{ fontSize: '0.875rem', color: '#4b5563', margin: 0 }}>
            Developer Panel
          </p>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '0 1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, overflowY: 'auto' }}>
          <SidebarNav pathname={pathname} />
        </nav>

        {/* Footer */}
        <div style={{ borderTop: '1px solid #e5e7eb', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <LogoutButton />
        </div>
      </aside>

      {/* Main Content */}
      <div style={{ flex: 1, marginLeft: '16rem' }}>
        {/* Header */}
        <header style={{
          position: 'fixed',
          top: 0,
          right: 0,
          left: '16rem',
          backgroundColor: 'white',
          borderBottom: '1px solid #e5e7eb',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
          zIndex: 20,
          height: '5rem',
          display: 'flex',
          alignItems: 'center',
          paddingLeft: '2rem',
          paddingRight: '2rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '0.75rem', fontWeight: '500', color: '#111827', margin: 0 }}>
                  {user?.name || 'User'}
                </p>
                <p style={{ fontSize: '0.65rem', color: '#4b5563', margin: 0 }}>
                  Developer
                </p>
              </div>
              <div style={{ width: '2.5rem', height: '2.5rem', backgroundColor: '#dbeafe', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem', color: '#2563eb', fontWeight: 'bold' }}>
                {user?.name?.charAt(0).toUpperCase() || '👤'}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main style={{ marginTop: '5rem', padding: '2rem', maxWidth: '100%', width: '100%' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
