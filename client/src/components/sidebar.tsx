import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { User } from "@shared/schema";
import { Home, BarChart3, DollarSign, Users, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

interface SidebarProps {
  user: User;
}

export default function Sidebar({ user }: SidebarProps) {
  const [location] = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const isActive = (path: string) => location === path;

  const menuItems = [
    { path: '/', icon: Home, label: 'Dashboard' },
    { path: '/production', icon: BarChart3, label: 'Production' },
    { path: '/sales', icon: DollarSign, label: 'Sales' },
    ...(user.role === 'owner' ? [{ path: '/customers', icon: Users, label: 'Customers' }] : []),
  ];

  return (
    <div className={`bg-white shadow-lg border-r border-gray-200 transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} flex flex-col h-screen`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🥚</span>
              <span className="text-xl font-bold text-farm-green">EggPro</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hover:bg-gray-100"
            data-testid="button-toggle-sidebar"
          >
            {isCollapsed ? <Menu size={20} /> : <X size={20} />}
          </Button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.path} href={item.path}>
                <div
                  className={`flex items-center space-x-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                    isActive(item.path)
                      ? 'bg-farm-green text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                  data-testid={`link-${item.label.toLowerCase()}`}
                >
                  <Icon size={20} />
                  {!isCollapsed && <span className="font-medium">{item.label}</span>}
                </div>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-gray-200">
        {!isCollapsed && (
          <div className="mb-3">
            <p className="text-sm font-medium text-gray-900" data-testid="text-user-name">
              {user.fullName}
            </p>
            <p className="text-xs text-gray-500" data-testid="text-user-role">
              {user.role === 'owner' ? 'Farm Owner' : 'Supervisor'}
            </p>
          </div>
        )}
        <Button
          onClick={() => window.location.href = "/api/logout"}
          variant="outline"
          size="sm"
          className={`w-full ${isCollapsed ? 'px-2' : 'px-4'} border-gray-300 hover:bg-gray-50`}
          data-testid="button-logout"
        >
          <LogOut size={16} />
          {!isCollapsed && <span className="ml-2">Logout</span>}
        </Button>
      </div>
    </div>
  );
}