'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  MessageSquare,
} from 'lucide-react';

interface AdminNavigationProps {
  locale: string;
  onItemClick?: () => void;
}

export function AdminNavigation({ locale, onItemClick }: AdminNavigationProps) {
  const t = useTranslations('admin.navigation');
  const pathname = usePathname();

  const navigation = [
    {
      name: t('dashboard'),
      href: `/${locale}/admin`,
      icon: LayoutDashboard,
      current: pathname === `/${locale}/admin`,
    },
    {
      name: t('waitlist'),
      href: `/${locale}/admin/waitlist`,
      icon: Clock,
      current: pathname === `/${locale}/admin/waitlist`,
    },
    {
      name: t('users'),
      href: `/${locale}/admin/users`,
      icon: Users,
      current: pathname === `/${locale}/admin/users`,
    },
    {
      name: t('contacts'),
      href: `/${locale}/admin/contacts`,
      icon: MessageSquare,
      current: pathname === `/${locale}/admin/contacts`,
    },
  ];

  return (
    <nav className="space-y-2">
      {navigation.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.name}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              'flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
              item.current
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-accent'
            )}
          >
            <Icon className="mr-3 h-4 w-4" />
            {item.name}
          </Link>
        );
      })}
    </nav>
  );
}