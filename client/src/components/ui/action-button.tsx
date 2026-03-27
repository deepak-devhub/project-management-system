"use client";

import React from 'react';
import { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface ActionButtonProps {
  icon: LucideIcon;
  label: string;
  href: string;
  color: string;
  onClick?: () => void;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  icon: Icon,
  label,
  href,
  color,
  onClick,
}) => {
  const [isHovered, setIsHovered] = React.useState(false);

  const content = (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      style={{
        background: '#ffffff',
        border: `1.5px solid ${color}30`,
        borderColor: isHovered ? `${color}50` : `${color}30`,
        borderRadius: '0.5rem',
        padding: '0.75rem',
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        boxShadow: isHovered
          ? `0 2px 16px ${color}20, 0 8px 24px rgba(0,0,0,0.08)`
          : '0 2px 8px rgba(0,0,0,0.04)',
        transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '0.5rem',
        textAlign: 'center'
      }}
    >
      <div style={{
        width: '32px',
        height: '32px',
        borderRadius: '0.375rem',
        backgroundColor: `${color}10`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s ease'
      }}>
        <Icon size={18} color={color} strokeWidth={1.5} />
      </div>
      <p style={{
        fontSize: '0.75rem',
        fontWeight: '600',
        color: '#0f172a',
        letterSpacing: '-0.01em'
      }}>{label}</p>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
};
