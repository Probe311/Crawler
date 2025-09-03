import React from 'react';
import {
  Dashboard as DashboardIcon,
  Search as SearchIcon,
  Description as DescriptionIcon,
  Settings as SettingsIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon
} from '@mui/icons-material';

interface SidebarProps {
  activeView: string;
  onNavigate: (view: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeView, 
  onNavigate, 
  collapsed, 
  onToggleCollapse 
}) => {
  const navigationItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      subtitle: 'Vue d\'ensemble',
      icon: DashboardIcon,
      active: activeView === 'dashboard'
    },
    {
      id: 'analysis',
      label: 'Analyse',
      subtitle: 'Nouvelle analyse',
      icon: SearchIcon,
      active: activeView === 'analysis'
    },
    {
      id: 'reports',
      label: 'Rapports',
      subtitle: 'Mes rapports',
      icon: DescriptionIcon,
      active: activeView === 'reports'
    },
    {
      id: 'settings',
      label: 'Paramètres',
      subtitle: 'Configuration',
      icon: SettingsIcon,
      active: activeView === 'settings'
    }
  ];

  return (
    <div className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 z-30 ${
      collapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Logo */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <svg className="text-white" focusable="false" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20">
              <path fill="currentColor" d="M20 8h-2.81c-.45-.78-1.07-1.45-1.82-1.96L17 4.41 15.59 3l-2.17 2.17C12.96 5.06 12.49 5 12 5s-.96.06-1.41.17L8.41 3 7 4.41l1.62 1.63C7.88 6.55 7.26 7.22 6.81 8H4v2h2.09c-.05.33-.09.66-.09 1v1H4v2h2v1c0 .34.04.67.09 1H4v2h2.81c1.04 1.79 2.97 3 5.19 3s4.15-1.21 5.19-3H20v-2h-2.09c.05-.33.09-.66.09-1v-1h2v-2h-2v-1c0-.34-.04-.67-.09-1H20zm-6 8h-4v-2h4zm0-4h-4v-2h4z"></path>
            </svg>
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="font-bold text-gray-900 truncate">SEO Crawler</div>
              <div className="text-xs text-gray-500 truncate">Pro Version</div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-2 space-y-1">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg transition-all duration-200 group ${
                item.active
                  ? 'bg-blue-50 text-blue-700 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon className={`flex-shrink-0 ${item.active ? 'text-blue-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
              {!collapsed && (
                <div className="flex-1 text-left min-w-0">
                  <div className="font-medium truncate">{item.label}</div>
                  <div className="text-xs text-gray-500 truncate">{item.subtitle}</div>
                </div>
              )}
              {item.active && !collapsed && (
                <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0"></div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Status et bouton de réduction */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
        {!collapsed && (
          <div className="bg-gray-50 rounded-lg p-3 mb-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span className="text-sm font-medium text-gray-700">Système actif</span>
            </div>
            <div className="text-xs text-gray-500">Dernière analyse: il y a 2min</div>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="w-full flex items-center justify-center gap-2 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors"
          title={collapsed ? "Étendre la barre latérale" : "Réduire la barre latérale"}
        >
          {collapsed ? (
            <ChevronRightIcon className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeftIcon className="w-4 h-4" />
              <span className="text-sm">Réduire</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
