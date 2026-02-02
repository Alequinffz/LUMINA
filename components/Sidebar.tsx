import React from 'react';
import { View } from '../types';

interface SidebarProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  const navItemClass = (view: View) => 
    `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors cursor-pointer ${
      currentView === view 
        ? 'bg-primary/10 text-primary' 
        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark'
    }`;

  const iconClass = (view: View) => 
    `material-symbols-outlined ${currentView === view ? 'fill-1' : ''}`;

  return (
    <aside className="w-64 border-r border-slate-200 dark:border-border-dark flex flex-col h-screen sticky top-0 bg-background-light dark:bg-background-dark shrink-0 hidden md:flex">
      <div className="p-6 flex flex-col h-full justify-between">
        <div className="flex flex-col gap-8">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="bg-primary rounded-lg p-2 flex items-center justify-center shadow-lg shadow-primary/20">
              <span className="material-symbols-outlined text-white">flare</span>
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold leading-none tracking-tight dark:text-white">Lumina AI</h1>
              <p className="text-text-muted text-xs">Editor de Fotos</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex flex-col gap-1">
            <div 
              className={navItemClass(View.DASHBOARD)} 
              onClick={() => setCurrentView(View.DASHBOARD)}
            >
              <span className={iconClass(View.DASHBOARD)}>home</span>
              <span className="text-sm font-semibold">Início</span>
            </div>
            
            <div 
              className={navItemClass(View.TOOLS)} 
              onClick={() => setCurrentView(View.TOOLS)}
            >
              <span className={iconClass(View.TOOLS)}>grid_view</span>
              <span className="text-sm font-medium">Ferramentas</span>
            </div>

            <div 
              className={navItemClass(View.EDITOR)} 
              onClick={() => setCurrentView(View.EDITOR)}
            >
              <span className={iconClass(View.EDITOR)}>edit_square</span>
              <span className="text-sm font-medium">Editor</span>
            </div>

            <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark transition-colors cursor-pointer">
              <span className="material-symbols-outlined">history</span>
              <span className="text-sm font-medium">Recentes</span>
            </div>

            <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark transition-colors cursor-pointer">
              <span className="material-symbols-outlined">settings</span>
              <span className="text-sm font-medium">Configurações</span>
            </div>
          </nav>
        </div>

        {/* Premium Banner */}
        <div className="bg-gradient-to-br from-panel-dark to-[#111e22] border border-border-dark rounded-xl p-4 mt-auto shadow-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-lg">auto_awesome</span>
            <span className="text-sm font-bold text-white">Seja Pro</span>
          </div>
          <p className="text-xs text-text-muted mb-4">Acesso a 50+ filtros de IA e armazenamento em nuvem.</p>
          <button 
            onClick={() => setCurrentView(View.PRICING)}
            className="w-full py-2 bg-primary text-background-dark text-xs font-bold rounded-lg hover:opacity-90 transition-opacity"
          >
            Começar Agora
          </button>
        </div>
      </div>
    </aside>
  );
};