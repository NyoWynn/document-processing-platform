import React from 'react';
import { LayoutDashboard, FileText, BarChart2, Settings } from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'records', label: 'Registros', icon: FileText },
  { id: 'analytics', label: 'Analytics', icon: BarChart2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  return (
    <aside className="w-60 min-h-screen bg-slate-900 flex flex-col py-6">
      {/* Logo */}
      <div className="px-6 mb-8">
        <h1 className="text-white font-bold text-lg leading-tight">
          Document Processing<br />
          <span className="text-blue-400">&amp; Analytics Platform</span>
        </h1>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Icon className="w-5 h-5" />
            {label}
          </button>
        ))}
      </nav>

      {/* User */}
      <div className="px-4 pt-4 border-t border-slate-800 mt-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full overflow-hidden border-2 border-slate-700">
            <img src="https://picsum.photos/seed/admin/100/100" alt="Admin User" className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-sm font-medium text-white">Admin User</p>
            <p className="text-xs text-slate-400">admin@test.com</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
