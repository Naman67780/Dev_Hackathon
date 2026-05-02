import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, BookOpen, Brain, HelpCircle, Layers,
  TrendingDown, Calendar, Download, LogOut, Sparkles, Menu, X, Bookmark
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { to: '/dashboard',   label: 'Dashboard',     icon: LayoutDashboard },
  { to: '/notes',       label: 'Notes & Summary', icon: BookOpen },
  { to: '/quiz',        label: 'MCQ Quiz',        icon: HelpCircle },
  { to: '/flashcards',  label: 'Flashcards',      icon: Layers },
  { to: '/weak-topics', label: 'Weak Topics',     icon: TrendingDown },
  { to: '/study-plan',  label: 'Study Plan',      icon: Calendar },
  { to: '/saved-sessions', label: 'Saved Sessions', icon: Bookmark },
  { to: '/export',      label: 'Export Sheet',    icon: Download },
];

export default function MainLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-mesh" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #1a1542 50%, #0f0c29 100%)' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full z-30 w-64 flex flex-col
        bg-white/5 backdrop-blur-xl border-r border-white/10
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static md:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 p-6 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-btn-gradient flex items-center justify-center shadow-glow">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-lg font-display leading-tight tracking-tight">StudyMate AI</h1>
            <p className="text-white/40 text-[10px] font-medium tracking-widest uppercase mt-0.5">Study Agent</p>
          </div>
          <button
            className="ml-auto md:hidden text-white/50 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-3 mx-3 my-0.5 rounded-xl text-sm font-medium transition-all duration-200
                 ${isActive
                   ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30 shadow-glow'
                   : 'text-white/60 hover:text-white hover:bg-white/8'
                 }`
              }
            >
              <Icon className="w-4.5 h-4.5 shrink-0" size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => navigate('/')}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-white/50
                       hover:text-white hover:bg-white/8 transition-all duration-200"
          >
            <LogOut size={16} />
            Back to Home
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar (mobile) */}
        <header className="md:hidden flex items-center gap-4 px-4 py-4 border-b border-white/10 bg-white/5 backdrop-blur-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-white/70 hover:text-white"
          >
            <Menu className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-400" />
            <span className="text-white font-bold text-sm">StudyMate AI</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-4 md:px-8 py-10 animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
