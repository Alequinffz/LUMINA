import React, { useState, useEffect } from 'react';

export const Settings: React.FC = () => {
    // 1. Theme State (Persisted)
    const [darkMode, setDarkMode] = useState(() => {
        const saved = localStorage.getItem('lumina_theme');
        return saved ? saved === 'dark' : document.documentElement.classList.contains('dark');
    });

    // 2. Language State (Persisted)
    const [language, setLanguage] = useState(() => localStorage.getItem('lumina_language') || 'Português (BR)');
    
    // 3. App Settings (Persisted)
    const [settings, setSettings] = useState(() => {
        const saved = localStorage.getItem('lumina_settings');
        return saved ? JSON.parse(saved) : {
            notifications: true,
            autoSave: true,
            highQualityPreview: false
        };
    });

    // Diagnostic State
    const [apiKeyDetected, setApiKeyDetected] = useState<boolean | null>(null);

    useEffect(() => {
        // Check for key in all possible locations
        // @ts-ignore
        const viteKey = import.meta?.env?.VITE_API_KEY;
        const processKey = typeof process !== 'undefined' && process.env && (process.env.VITE_API_KEY || process.env.API_KEY);
        setApiKeyDetected(!!viteKey || !!processKey);
    }, []);

    // Effect: Apply Dark Mode
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('lumina_theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('lumina_theme', 'light');
        }
    }, [darkMode]);

    // Effect: Save Settings
    useEffect(() => {
        localStorage.setItem('lumina_settings', JSON.stringify(settings));
    }, [settings]);

    // Effect: Save Language
    useEffect(() => {
        localStorage.setItem('lumina_language', language);
    }, [language]);

    const toggleSetting = (key: keyof typeof settings) => {
        setSettings((prev: any) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleDeleteAccount = () => {
        if (window.confirm("⚠️ ZONA DE PERIGO\n\nTem certeza que deseja excluir sua conta permanentemente? \n\nIsso apagará todos os seus projetos salvos e configurações. Esta ação não pode ser desfeita.")) {
            localStorage.removeItem('lumina_user_profile');
            localStorage.removeItem('lumina_settings');
            localStorage.removeItem('lumina_theme');
            localStorage.removeItem('lumina_language');
            localStorage.removeItem('lumina_new_project_image');
            window.location.reload();
        }
    };

    const Toggle = ({ label, desc, checked, onChange }: any) => (
        <div className="flex items-center justify-between py-4 border-b border-slate-100 dark:border-white/5 last:border-0">
            <div className="pr-4">
                <p className="font-bold text-sm text-slate-900 dark:text-white">{label}</p>
                <p className="text-xs text-slate-500 dark:text-text-muted mt-0.5 font-medium leading-relaxed">{desc}</p>
            </div>
            <button 
                onClick={() => onChange(!checked)}
                className={`w-11 h-6 rounded-full p-1 transition-colors duration-300 flex-shrink-0 cursor-pointer ${checked ? 'bg-primary' : 'bg-slate-300 dark:bg-slate-700'}`}
            >
                <div className={`size-4 bg-white rounded-full shadow-md transform transition-transform duration-300 ${checked ? 'translate-x-5' : 'translate-x-0'}`}></div>
            </button>
        </div>
    );

    return (
        <div className="max-w-2xl mx-auto p-6 animate-fade-in text-slate-900 dark:text-white pb-20">
            <h1 className="text-2xl font-bold mb-8">Configurações</h1>

            <div className="space-y-8">
                 {/* System Diagnostics */}
                 <section>
                    <h2 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">terminal</span>
                        Status do Sistema
                    </h2>
                    <div className="bg-white dark:bg-panel-dark rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-white/5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="font-bold text-sm text-slate-900 dark:text-white">API Gemini</p>
                                <p className="text-xs text-slate-500 dark:text-text-muted mt-0.5 font-medium">Status da chave de API no ambiente</p>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${apiKeyDetected ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                                {apiKeyDetected ? 'Configurada' : 'Não Detectada'}
                            </div>
                        </div>
                        {!apiKeyDetected && (
                            <div className="mt-4 p-4 bg-red-900/10 border border-red-900/20 rounded-lg">
                                <p className="text-xs text-red-400 leading-relaxed mb-2">
                                    <strong>Problema:</strong> A variável <code>VITE_API_KEY</code> não foi encontrada.
                                </p>
                                <ul className="text-[11px] text-slate-400 list-disc pl-4 space-y-1">
                                    <li>Verifique se você adicionou <code>VITE_API_KEY</code> no Vercel.</li>
                                    <li>Ignore o aviso amarelo "sensitive information" do Vercel.</li>
                                    <li><strong>Importante:</strong> Após adicionar a chave, você deve ir em <em>Deployments</em> e clicar em <strong>Redeploy</strong>.</li>
                                </ul>
                            </div>
                        )}
                    </div>
                </section>

                {/* Interface & Appearance */}
                <section>
                    <h2 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">palette</span>
                        Interface & Aparência
                    </h2>
                    <div className="bg-white dark:bg-panel-dark rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-white/5">
                        <Toggle 
                            label="Modo Escuro" 
                            desc="Utilizar tema escuro em toda a aplicação" 
                            checked={darkMode} 
                            onChange={setDarkMode} 
                        />
                        <div className="py-4 flex justify-between items-center border-b border-slate-100 dark:border-white/5 last:border-0">
                             <div>
                                <p className="font-bold text-sm text-slate-900 dark:text-white">Idioma</p>
                                <p className="text-xs text-slate-500 dark:text-text-muted mt-0.5 font-medium">Selecione o idioma da interface</p>
                            </div>
                            <select 
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-white focus:ring-1 focus:ring-primary focus:border-primary outline-none cursor-pointer"
                            >
                                <option>Português (BR)</option>
                                <option>English (US)</option>
                                <option>Español</option>
                            </select>
                        </div>
                    </div>
                </section>

                {/* Workflow */}
                <section>
                    <h2 className="text-[10px] font-bold text-primary uppercase tracking-widest mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">tune</span>
                        Fluxo de Trabalho
                    </h2>
                     <div className="bg-white dark:bg-panel-dark rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-white/5">
                        <Toggle 
                            label="Auto-Salvar Projetos" 
                            desc="Salvar automaticamente alterações a cada 2 minutos" 
                            checked={settings.autoSave} 
                            onChange={() => toggleSetting('autoSave')} 
                        />
                         <Toggle 
                            label="Preview em Alta Qualidade" 
                            desc="Usar renderização de alta fidelidade no editor (pode ser mais lento)" 
                            checked={settings.highQualityPreview} 
                            onChange={() => toggleSetting('highQualityPreview')} 
                        />
                         <Toggle 
                            label="Notificações de Sistema" 
                            desc="Receber alertas sobre atualizações e dicas" 
                            checked={settings.notifications} 
                            onChange={() => toggleSetting('notifications')} 
                        />
                    </div>
                </section>

                {/* Danger Zone */}
                <section>
                    <h2 className="text-[10px] font-bold text-red-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <span className="material-symbols-outlined text-sm">warning</span>
                        Zona de Perigo
                    </h2>
                    <div className="bg-white dark:bg-panel-dark rounded-2xl p-6 shadow-sm border border-red-100 dark:border-red-900/20">
                         <div className="flex items-center justify-between">
                            <div>
                                <p className="font-bold text-sm text-slate-900 dark:text-white">Deletar Conta</p>
                                <p className="text-xs text-slate-500 dark:text-text-muted mt-0.5 font-medium">Esta ação é irreversível e excluirá todos os seus dados.</p>
                            </div>
                            <button 
                                onClick={handleDeleteAccount}
                                className="px-4 py-2 border border-red-200 dark:border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-[10px] font-bold transition-colors uppercase tracking-wide"
                            >
                                Excluir Conta
                            </button>
                        </div>
                    </div>
                </section>

                <div className="text-center pt-8 opacity-40">
                    <p className="text-[10px] font-mono tracking-widest">Lumina AI v2.4.0 (Build 24059)</p>
                </div>
            </div>
        </div>
    );
};