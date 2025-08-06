import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  UserGroupIcon, 
  ClipboardDocumentListIcon, 
  BellIcon,
  HomeIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';

const Navigation: React.FC = () => {
  const location = useLocation();
  
  const navItems = [
    {
      name: 'Dashboard',
      href: '/',
      icon: HomeIcon,
      current: location.pathname === '/'
    },
    {
      name: 'Large List 1',
      href: '/large-list-1',
      icon: UserGroupIcon,
      current: location.pathname === '/large-list-1'
    },
    {
      name: 'Large List 2',
      href: '/large-list-2',
      icon: UserGroupIcon,
      current: location.pathname === '/large-list-2'
    },
    {
      name: 'Plugin Demo',
      href: '/plugin-demo',
      icon: CpuChipIcon,
      current: location.pathname === '/plugin-demo'
    },
    {
      name: 'Tasks',
      href: '/tasks',
      icon: ClipboardDocumentListIcon,
      current: location.pathname === '/tasks'
    },
    {
      name: 'Notifications',
      href: '/notifications',
      icon: BellIcon,
      current: location.pathname === '/notifications'
    }
  ];

  return (
    <nav className="bg-[var(--bg-secondary)] border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex space-x-8">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={({ isActive }) =>
                  `inline-flex items-center px-1 pt-1 pb-4 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-b-2 border-brand-accent text-brand-accent'
                      : 'border-b-2 border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border)]'
                  }`
                }
              >
                <Icon className="w-5 h-5 mr-2" />
                {item.name}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default Navigation; 