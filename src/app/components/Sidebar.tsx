import { Home, BookOpen, Shield, TrendingUp, Settings, HelpCircle } from 'lucide-react';
import { ViewType } from '@/app/App';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as ViewType, label: 'Home', icon: Home },
    { id: 'learning' as ViewType, label: 'My Courses', icon: BookOpen },
    { id: 'safety' as ViewType, label: 'Safety Center', icon: Shield },
    { id: 'progress' as ViewType, label: 'Progress', icon: TrendingUp },
  ];

  return (
    <aside className="w-64 bg-white border-r-2 border-blue-200 flex flex-col">
      <div className="p-6 border-b-2 border-blue-200">
        <h1 className="text-2xl font-bold text-blue-500">TechBridge</h1>
        <p className="text-sm text-gray-500 mt-1">Learning made simple</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onViewChange(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 border-2 transition-colors ${
                    currentView === item.id
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-300 text-gray-700 hover:border-blue-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-base">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t-2 border-blue-200 space-y-2">
        <button className="w-full flex items-center gap-3 px-4 py-3 border-2 border-gray-300 text-gray-700 hover:border-blue-300 transition-colors">
          <Settings className="w-5 h-5" />
          <span className="text-base">Settings</span>
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 border-2 border-gray-300 text-gray-700 hover:border-blue-300 transition-colors">
          <HelpCircle className="w-5 h-5" />
          <span className="text-base">Help</span>
        </button>
      </div>
    </aside>
  );
}