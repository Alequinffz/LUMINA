import React, { useState, useEffect, useRef } from 'react';
import { blobToBase64 } from '../services/geminiService';

export const Account: React.FC = () => {
  // Initialize state from localStorage or default values
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lumina_user_profile');
    return saved ? JSON.parse(saved) : {
      name: 'Alex Rivier',
      email: 'alex@exemplo.com',
      phone: '+55 11 99999-9999',
      avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5-NQQgbwj1f53nhrDhFGQpeZal3fU2lenhvpVOILXbN_RDr2Ic8Nwqom8eNbG9RORLxB1svyY61c8jd-ZCmHUhNY1OPP60NpwHCczPsSdyZQ7-3CkzGLX8L49bJeCBlQkdMGdZLBrXC8Za5_hix3UIlby2tc10aCJlxWntyuLscptpf9VwIedbnAPim8chofYet9_ZYIgqUoVVyGO_lIDrSLB-ArWD3xbGNmR7F0-ZZwudE8ET2dDmzYF8zIhefXyroCMq0ss5w',
      projects: 124,
      storage: '14GB'
    };
  });

  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persist changes in real-time and notify other components
  useEffect(() => {
    localStorage.setItem('lumina_user_profile', JSON.stringify(user));
    // Dispatch custom event so App header and Editor header can update instantly
    window.dispatchEvent(new Event('lumina_user_updated'));
  }, [user]);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await blobToBase64(file);
        setUser(prev => ({ ...prev, avatar: `data:image/png;base64,${base64}` }));
      } catch (error) {
        console.error("Failed to upload avatar", error);
      }
    }
  };

  const handleChange = (field: string, value: string) => {
    setUser(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-md mx-auto p-6 animate-fade-in text-white min-h-full">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleAvatarChange} 
        className="hidden" 
        accept="image/*" 
      />

      <h1 className="text-2xl font-bold mb-6 text-slate-900 dark:text-white">Minha Conta</h1>

      {/* Profile Card */}
      <div className="bg-[#152228] dark:bg-panel-dark rounded-3xl p-8 flex flex-col items-center text-center shadow-lg border border-slate-200 dark:border-white/5 mb-6 relative overflow-hidden">
        {/* Avatar */}
        <div className="relative mb-4 group cursor-pointer" onClick={handleAvatarClick}>
            <div className="size-24 rounded-full bg-cover bg-center border-4 border-[#1e2f36] dark:border-border-dark" style={{ backgroundImage: `url('${user.avatar}')` }}></div>
            <div className="absolute bottom-0 right-0 bg-primary p-1.5 rounded-full border-4 border-[#152228] dark:border-panel-dark transition-transform group-hover:scale-110 shadow-lg">
                <span className="material-symbols-outlined text-[14px] text-background-dark font-bold">edit</span>
            </div>
        </div>

        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{user.name}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{user.email}</p>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#1c3a44] dark:bg-background-dark text-primary rounded-full text-[10px] font-black uppercase tracking-widest mb-8 border border-primary/20">
            <span className="material-symbols-outlined text-[14px]">diamond</span>
            Membro Pro
        </div>

        <div className="flex w-full justify-center gap-12 border-t border-slate-200 dark:border-white/5 pt-6">
             <div className="text-center">
                 <p className="text-2xl font-black text-slate-900 dark:text-white">{user.projects}</p>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Projetos</p>
             </div>
             <div className="text-center">
                 <p className="text-2xl font-black text-slate-900 dark:text-white">{user.storage}</p>
                 <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Em Uso</p>
             </div>
        </div>
      </div>

      {/* Personal Data Section */}
      <div className="bg-[#152228] dark:bg-panel-dark rounded-3xl p-6 border border-slate-200 dark:border-white/5 shadow-sm">
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold flex items-center gap-2 text-slate-900 dark:text-white">
                <span className="material-symbols-outlined text-slate-400">person</span>
                Dados Pessoais
            </h3>
            <button 
                onClick={() => setIsEditing(!isEditing)}
                className="text-xs text-primary font-bold hover:text-primary/80 transition-colors uppercase tracking-wider"
            >
                {isEditing ? 'Concluir' : 'Editar'}
            </button>
        </div>

        <div className="space-y-5">
            <div className="group">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-wider">Nome Completo</label>
                <input 
                    type="text" 
                    value={user.name} 
                    onChange={(e) => handleChange('name', e.target.value)}
                    readOnly={!isEditing}
                    className={`w-full bg-slate-100 dark:bg-[#101d22] border ${isEditing ? 'border-primary/50 focus:border-primary' : 'border-transparent'} rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none transition-all placeholder:text-slate-400 font-medium`}
                />
            </div>
            <div className="group">
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-2 tracking-wider">Email</label>
                <input 
                    type="email" 
                    value={user.email} 
                    onChange={(e) => handleChange('email', e.target.value)}
                    readOnly={!isEditing}
                    className={`w-full bg-slate-100 dark:bg-[#101d22] border ${isEditing ? 'border-primary/50 focus:border-primary' : 'border-transparent'} rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:outline-none transition-all placeholder:text-slate-400 font-medium`}
                />
            </div>
        </div>
      </div>
    </div>
  );
};