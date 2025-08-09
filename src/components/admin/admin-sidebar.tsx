'use client';

import { AdminNavigation } from './admin-navigation';

interface AdminSidebarProps {
  locale: string;
}

export function AdminSidebar({ locale }: AdminSidebarProps) {
  return (
    <aside className="w-64 h-screen sticky top-0 border-r bg-card/50 backdrop-blur supports-[backdrop-filter]:bg-card/50">
      <div className="p-4">
        <AdminNavigation locale={locale} />
      </div>
    </aside>
  );
}