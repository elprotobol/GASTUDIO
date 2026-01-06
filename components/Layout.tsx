
import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, Building2, Users, Receipt, CreditCard, UserCheck, Wrench, Home } from 'lucide-react';

interface LayoutProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, setView, children }) => {
  const menuItems = [
    { id: ViewState.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: ViewState.BUILDINGS, label: 'Buildings', icon: Building2 },
    { id: ViewState.APARTMENTS, label: 'Apartments', icon: Home },
    { id: ViewState.OWNERS, label: 'Owners', icon: Users },
    { id: ViewState.SERVICES, label: 'Services', icon: Wrench },
    { id: ViewState.BILLING, label: 'Billing', icon: Receipt },
    { id: ViewState.PAYMENTS, label: 'Collections', icon: CreditCard },
    { id: ViewState.OWNER_PORTAL, label: 'Owner Portal', icon: UserCheck, special: true },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-2xl font-bold text-blue-600 flex items-center gap-2">
            <Building2 className="w-8 h-8" />
            CondoAI
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-150 ${
                currentView === item.id
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              } ${item.special ? 'mt-8 border border-dashed border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100' : ''}`}
            >
              <item.icon className={`w-5 h-5 ${item.special ? 'text-indigo-600' : ''}`} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100 text-xs text-gray-400">
          v1.0.0 • Powered by Gemini
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white shadow-sm sticky top-0 z-10 px-8 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800 capitalize">
            {currentView.replace('_', ' ').toLowerCase()}
          </h2>
          <div className="flex items-center space-x-4">
             <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
               A
             </div>
             <span className="text-sm text-gray-600">Admin User</span>
          </div>
        </header>
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
};
