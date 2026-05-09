import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  Newspaper, 
  Calendar, 
  TrendingUp, 
  PieChart, 
  Bell, 
  Wallet, 
  Settings,
  Menu,
  X,
  Zap,
  Users,
  FileText,
  Target
} from 'lucide-react';
import { cn } from '../lib/utils';

const navigation = [
  { name: 'Dashboard', icon: LayoutDashboard, href: '#' },
  { name: 'News & Sentiment', icon: Newspaper, href: '#news' },
  { name: 'Corporate Actions', icon: Calendar, href: '#events' },
  { name: 'Insider Tracker', icon: Users, href: '#insider' },
  { name: 'Themes', icon: Target, href: '#themes' },
  { name: 'Portfolio Health', icon: PieChart, href: '#health' },
  { name: 'Alerts', icon: Bell, href: '#alerts' },
  { name: 'Paper Trading', icon: Zap, href: '#paper' },
  { name: 'Tax Harvesting', icon: FileText, href: '#tax' },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ x: sidebarOpen ? 0 : '-100%' }}
        className={cn(
          'fixed top-0 left-0 z-50 h-full w-72 bg-white border-r border-slate-200 lg:translate-x-0 lg:static',
          'transition-transform duration-300 ease-in-out'
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900">MarketPulse</h1>
                <p className="text-xs text-slate-500">AI-Powered Insights</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 overflow-y-auto">
            <ul className="space-y-1">
              {navigation.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors"
                  >
                    <item.icon className="w-5 h-5" />
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* User section */}
          <div className="p-4 border-t border-slate-200">
            <div className="flex items-center gap-3 px-4 py-3">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-700 font-semibold text-sm">JD</span>
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">John Doe</p>
                <p className="text-xs text-slate-500">Pro Plan</p>
              </div>
              <Settings className="w-5 h-5 text-slate-400 hover:text-slate-600 cursor-pointer" />
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main content */}
      <div className="lg:ml-72">
        {/* Top bar */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-200">
          <div className="flex items-center justify-between px-4 py-3 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-6 h-6 text-slate-600" />
            </button>
            
            <div className="flex-1" />
            
            <div className="flex items-center gap-4">
              <button className="p-2 hover:bg-slate-100 rounded-lg relative">
                <Bell className="w-5 h-5 text-slate-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
              </button>
              <button className="hidden sm:flex btn-primary items-center gap-2">
                <Wallet className="w-4 h-4" />
                Connect Broker
              </button>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
