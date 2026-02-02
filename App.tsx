import React, { useState, useEffect } from 'react';
import { View } from './types';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Editor } from './components/Editor';
import { ToolsHub } from './components/ToolsHub';
import { Pricing } from './components/Pricing';
import { Account } from './components/Account';
import { Settings } from './components/Settings';
import { AuthScreen } from './components/AuthScreen';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  // Check authentication on mount
  useEffect(() => {
      const checkAuth = () => {
          try {
            const user = localStorage.getItem('lumina_user_profile');
            if (user) {
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
            }
          } catch (e) {
            console.error("Auth check failed", e);
            setIsAuthenticated(false);
          } finally {
            setIsLoadingAuth(false);
          }
      };

      // Safety timeout: force loading to finish after 1s if something hangs
      const timeout = setTimeout(() => {
          setIsLoadingAuth(false);
      }, 1000);

      checkAuth();
      return () => clearTimeout(timeout);
  }, []);

  const handleLoginSuccess = () => {
      setIsAuthenticated(true);
      setCurrentView(View.DASHBOARD);
  };

  const handleLogout = () => {
      localStorage.removeItem('lumina_user_profile');
      localStorage.removeItem('lumina_settings');
      localStorage.removeItem('lumina_new_project_image');
      setIsAuthenticated(false);
  };

  // Top Search Header (visible on Dashboard/Tools)
  const Header = () => {
    const [isProfileOpen, setProfileOpen] = useState(false);
    const [isNotificationsOpen, setNotificationsOpen] = useState(false);
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
    
    // Read User Profile
    const [user, setUser] = useState(() => {
        const saved = localStorage.getItem('lumina_user_profile');
        return saved ? JSON.parse(saved) : {
            name: 'Alex Rivier',
            email: 'alex@exemplo.com',
            avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5-NQQgbwj1f53nhrDhFGQpeZal3fU2lenhvpVOILXbN_RDr2Ic8Nwqom8eNbG9RORLxB1svyY61c8jd-ZCmHUhNY1OPP60NpwHCczPsSdyZQ7-3CkzGLX8L49bJeCBlQkdMGdZLBrXC8Za5_hix3UIlby2tc10aCJlxWntyuLscptpf9VwIedbnAPim8chofYet9_ZYIgqUoVVyGO_lIDrSLB-ArWD3xbGNmR7F0-ZZwudE8ET2dDmzYF8zIhefXyroCMq0ss5w'
        };
    });

    useEffect(() => {
        const handleProfileUpdate = () => {
             const saved = localStorage.getItem('lumina_user_profile');
             if (saved) {
                 setUser(JSON.parse(saved));
             }
        };
        window.addEventListener('lumina_user_updated', handleProfileUpdate);
        return () => window.removeEventListener('lumina_user_updated', handleProfileUpdate);
    }, []);

    const [notifications, setNotifications] = useState([
        {
            id: 1,
            title: "Nova Ferramenta IA",
            message: "O Removedor de Fundo V2 está disponível com maior precisão e rapidez.",
            time: "Há 2 min",
            type: "feature",
            read: false
        },
        {
            id: 2,
            title: "Atualização de Sistema",
            message: "Lumina v2.4 traz melhorias de performance na exportação de arquivos 4K.",
            time: "Há 1 hora",
            type: "update",
            read: false
        },
        {
            id: 3,
            title: "Dica de Edição",
            message: "Experimente o novo filtro 'Cyberpunk' em suas fotos noturnas para realçar luzes.",
            time: "Há 5 horas",
            type: "info",
            read: false
        }
    ]);

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
    <header className="flex items-center justify-between px-4 md:px-8 py-4 border-b border-slate-200 dark:border-border-dark sticky top-0 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-3 flex-1 max-w-xl">
          {/* Mobile Menu Trigger */}
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-2 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined">more_vert</span>
          </button>

          <div className="relative group w-full">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-text-muted">search</span>
            <input 
                className="w-full bg-slate-100 dark:bg-panel-dark border-none rounded-xl pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-primary/50 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-text-muted" 
                placeholder="Pesquisar projetos, ativos ou ferramentas..." 
                type="text" 
            />
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
            <>
                <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setMobileMenuOpen(false)}></div>
                <div className="fixed inset-y-0 left-0 z-[100] w-72 bg-white dark:bg-[#101d22] border-r border-slate-200 dark:border-border-dark p-6 shadow-2xl md:hidden animate-slide-right flex flex-col">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-3">
                            <div className="bg-primary rounded-lg p-2 flex items-center justify-center shadow-lg shadow-primary/20">
                                <span className="material-symbols-outlined text-white">flare</span>
                            </div>
                            <h1 className="text-lg font-bold dark:text-white">Lumina AI</h1>
                        </div>
                        <button onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-border-dark text-slate-500 dark:text-text-muted transition-colors">
                            <span className="material-symbols-outlined">close</span>
                        </button>
                    </div>

                    <nav className="flex flex-col gap-2">
                        <button onClick={() => { setCurrentView(View.DASHBOARD); setMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === View.DASHBOARD ? 'bg-primary/10 text-primary' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark'}`}>
                            <span className={`material-symbols-outlined ${currentView === View.DASHBOARD ? 'fill-1' : ''}`}>home</span>
                            <span className="font-semibold">Início</span>
                        </button>
                        <button onClick={() => { setCurrentView(View.TOOLS); setMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === View.TOOLS ? 'bg-primary/10 text-primary' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark'}`}>
                            <span className={`material-symbols-outlined ${currentView === View.TOOLS ? 'fill-1' : ''}`}>grid_view</span>
                            <span className="font-semibold">Ferramentas</span>
                        </button>
                        <button onClick={() => { setCurrentView(View.EDITOR); setMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === View.EDITOR ? 'bg-primary/10 text-primary' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark'}`}>
                            <span className={`material-symbols-outlined ${currentView === View.EDITOR ? 'fill-1' : ''}`}>edit_square</span>
                            <span className="font-semibold">Editor</span>
                        </button>
                        <div className="h-px bg-slate-200 dark:bg-border-dark my-2"></div>
                        <button className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark transition-colors">
                            <span className="material-symbols-outlined">history</span>
                            <span className="font-semibold">Recentes</span>
                        </button>
                         <button onClick={() => { setCurrentView(View.SETTINGS); setMobileMenuOpen(false); }} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors ${currentView === View.SETTINGS ? 'bg-primary/10 text-primary' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark'}`}>
                            <span className={`material-symbols-outlined ${currentView === View.SETTINGS ? 'fill-1' : ''}`}>settings</span>
                            <span className="font-semibold">Configurações</span>
                        </button>
                    </nav>

                    <div className="mt-auto">
                        <div className="bg-gradient-to-br from-panel-dark to-[#111e22] border border-border-dark rounded-xl p-4 shadow-lg">
                            <div className="flex items-center gap-2 mb-2">
                                <span className="material-symbols-outlined text-primary text-lg">auto_awesome</span>
                                <span className="text-sm font-bold text-white">Seja Pro</span>
                            </div>
                            <button 
                                onClick={() => { setCurrentView(View.PRICING); setMobileMenuOpen(false); }}
                                className="w-full py-2 bg-primary text-background-dark text-xs font-bold rounded-lg hover:opacity-90 transition-opacity"
                            >
                                Começar Agora
                            </button>
                        </div>
                    </div>
                </div>
            </>
        )}

        <div className="flex items-center gap-2 md:gap-4 ml-3">
             {/* Notification Bell */}
             <div className="relative">
                <button 
                    onClick={() => setNotificationsOpen(!isNotificationsOpen)}
                    className={`p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-border-dark relative transition-colors ${isNotificationsOpen ? 'bg-slate-100 dark:bg-border-dark text-primary dark:text-primary' : ''}`}
                >
                    <span className="material-symbols-outlined">notifications</span>
                    {unreadCount > 0 && <span className="absolute top-2 right-2 size-2.5 bg-red-500 rounded-full border-2 border-background-light dark:border-background-dark animate-pulse"></span>}
                </button>

                {isNotificationsOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setNotificationsOpen(false)}></div>
                        <div className="absolute right-0 top-12 w-80 bg-white dark:bg-panel-dark rounded-xl shadow-2xl border border-slate-200 dark:border-border-dark py-2 z-50 animate-fade-in flex flex-col origin-top-right">
                            <div className="px-4 py-3 border-b border-slate-100 dark:border-border-dark flex justify-between items-center bg-slate-50/50 dark:bg-black/20">
                                <h3 className="font-bold text-sm dark:text-white flex items-center gap-2">
                                    Notificações
                                    {unreadCount > 0 && <span className="bg-primary/20 text-primary text-[10px] px-1.5 py-0.5 rounded-full">{unreadCount}</span>}
                                </h3>
                                {unreadCount > 0 && (
                                    <button 
                                        onClick={markAllAsRead}
                                        className="text-[10px] text-primary font-bold hover:underline cursor-pointer"
                                    >
                                        Marcar lidas
                                    </button>
                                )}
                            </div>
                            <div className="max-h-[350px] overflow-y-auto">
                                {notifications.map(note => (
                                     <div key={note.id} className={`px-4 py-3 hover:bg-slate-50 dark:hover:bg-border-dark/50 border-b border-slate-100 dark:border-border-dark/50 last:border-0 transition-colors cursor-pointer group ${!note.read ? 'bg-primary/5 dark:bg-primary/5' : ''}`}>
                                        <div className="flex items-start gap-3">
                                            <div className={`mt-1 p-2 rounded-lg shrink-0 ${
                                                note.type === 'feature' ? 'bg-purple-500/10 text-purple-500' : 
                                                note.type === 'update' ? 'bg-green-500/10 text-green-500' : 
                                                'bg-blue-500/10 text-blue-500'
                                            }`}>
                                                <span className="material-symbols-outlined text-[18px] font-bold">
                                                    {note.type === 'feature' ? 'auto_awesome' : note.type === 'update' ? 'system_update' : 'lightbulb'}
                                                </span>
                                            </div>
                                            <div className="flex-1">
                                                <p className={`text-sm font-bold dark:text-slate-200 leading-tight mb-1 group-hover:text-primary transition-colors ${!note.read ? 'text-slate-900' : 'text-slate-500 dark:text-slate-400'}`}>{note.title}</p>
                                                <p className="text-xs text-slate-500 dark:text-text-muted leading-relaxed line-clamp-2">{note.message}</p>
                                                <p className="text-[10px] text-slate-400 mt-1.5 font-medium">{note.time}</p>
                                            </div>
                                            {!note.read && <div className="size-2 bg-primary rounded-full mt-2 shrink-0"></div>}
                                        </div>
                                    </div>
                                ))}
                            </div>
                             <div className="p-2 text-center border-t border-slate-100 dark:border-border-dark bg-slate-50/50 dark:bg-black/20">
                                <button className="text-xs font-bold text-text-muted hover:text-primary transition-colors flex items-center justify-center gap-1 w-full py-1">
                                    Ver todas as notificações
                                    <span className="material-symbols-outlined text-xs">arrow_forward</span>
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            <div className="h-8 w-[1px] bg-slate-200 dark:bg-border-dark mx-1 md:mx-2"></div>
            
            {/* Profile Section */}
            <div className="relative">
                <div 
                    className="flex items-center gap-3 cursor-pointer group"
                    onClick={() => setProfileOpen(!isProfileOpen)}
                >
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-bold leading-none mb-1 dark:text-white">{user.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-primary uppercase tracking-wider font-bold">Membro Pro</p>
                    </div>
                    <div 
                        className="h-10 w-10 rounded-full bg-center bg-cover border-2 border-transparent group-hover:border-primary transition-all" 
                        style={{ backgroundImage: `url('${user.avatar}')` }}
                    ></div>
                </div>

                {/* Dropdown */}
                {isProfileOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)}></div>
                        <div className="absolute right-0 top-12 w-48 bg-white dark:bg-panel-dark rounded-xl shadow-xl border border-slate-200 dark:border-border-dark py-1 z-50 animate-fade-in flex flex-col">
                            <div className="px-4 py-3 border-b border-slate-100 dark:border-border-dark mb-1">
                                <p className="text-sm font-bold dark:text-white">{user.name}</p>
                                <p className="text-xs text-text-muted truncate">{user.email}</p>
                            </div>
                            <button onClick={() => { setCurrentView(View.ACCOUNT); setProfileOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark text-left transition-colors">
                                <span className="material-symbols-outlined text-lg">person</span>
                                Minha Conta
                            </button>
                            <button onClick={() => { setCurrentView(View.SETTINGS); setProfileOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark text-left transition-colors">
                                <span className="material-symbols-outlined text-lg">settings</span>
                                Configurações
                            </button>
                            <button onClick={() => { setCurrentView(View.PRICING); setProfileOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark text-left transition-colors">
                                <span className="material-symbols-outlined text-lg">credit_card</span>
                                Assinatura
                            </button>
                             <div className="h-px bg-slate-100 dark:bg-border-dark my-1"></div>
                            <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-left transition-colors font-medium">
                                <span className="material-symbols-outlined text-lg">logout</span>
                                Sair
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    </header>
  )};

  if (isLoadingAuth) {
      return (
          <div className="h-screen w-full bg-background-dark flex flex-col items-center justify-center gap-4">
              <span className="material-symbols-outlined text-primary text-5xl animate-spin">flare</span>
              <p className="text-text-muted text-xs uppercase tracking-widest animate-pulse">Iniciando Lumina AI...</p>
          </div>
      );
  }

  if (!isAuthenticated) {
      return <AuthScreen onLogin={handleLoginSuccess} />;
  }

  return (
    <div className="flex h-screen w-full bg-background-light dark:bg-background-dark">
      {currentView !== View.EDITOR && <Sidebar currentView={currentView} setCurrentView={setCurrentView} />}
      
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Render Header only for non-Editor views for specific layout requirement */}
        {currentView !== View.EDITOR && <Header />}
        
        <div className={`flex-1 overflow-auto ${currentView === View.EDITOR ? 'bg-background-dark' : ''}`}>
             {currentView === View.DASHBOARD && <Dashboard setCurrentView={setCurrentView} />}
             {currentView === View.EDITOR && <Editor setCurrentView={setCurrentView} />}
             {currentView === View.TOOLS && <ToolsHub setCurrentView={setCurrentView} />}
             {currentView === View.PRICING && <Pricing setCurrentView={setCurrentView} />}
             {currentView === View.ACCOUNT && <Account />}
             {currentView === View.SETTINGS && <Settings />}
        </div>
      </main>
    </div>
  );
};

export default App;