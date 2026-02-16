'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, CheckCircle, BarChart3, Settings } from 'lucide-react';

export default function BottomNav() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/habits', icon: CheckCircle, label: 'Habits' },
    { path: '/stats', icon: BarChart3, label: 'Stats' },
    { path: '/settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 safe-area-inset-bottom z-50">
      <div className="flex items-center justify-around px-2 py-3">
        {navItems.map(({ path, icon: Icon, label }) => (
          <Link
            key={path}
            href={path}
            className="flex flex-col items-center justify-center min-w-[64px] gap-1"
          >
            <Icon
              className={`w-6 h-6 transition-colors ${
                isActive(path) ? 'text-blue-600' : 'text-gray-400'
              }`}
              strokeWidth={isActive(path) ? 2.5 : 2}
            />
            <span
              className={`text-xs font-medium transition-colors ${
                isActive(path) ? 'text-blue-600' : 'text-gray-500'
              }`}
            >
              {label}
            </span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
