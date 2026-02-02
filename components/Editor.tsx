import React, { useState, useRef, useEffect } from 'react';
import { blobToBase64, askAi, analyzeImage, editImage } from '../services/geminiService';
import { View } from '../types';

interface EditorProps {
    setCurrentView: (view: View) => void;
}

// ToolIcon moved outside to prevent re-renders losing focus/state
const ToolIcon = ({ icon, label, active, onClick }: { icon: string, label: string, active?: boolean, onClick: () => void }) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center gap-1 group w-full p-2 rounded-lg transition-all ${active ? 'text-primary' : 'text-text-muted hover:text-white hover:bg-white/5'}`}
    >
        <div className={`size-10 flex items-center justify-center rounded-xl transition-all ${active ? 'bg-primary/20 border border-primary/30 shadow-[0_0_15px_rgba(19,182,236,0.3)]' : 'bg-transparent border border-transparent group-hover:border-white/10'}`}>
            <span className="material-symbols-outlined" style={{ fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0" }}>{icon}</span>
        </div>
        <span className="text-[9px] font-bold uppercase tracking-tighter">{label}</span>
    </button>
);

export const Editor: React.FC<EditorProps> = ({ setCurrentView }) => {
    // State - Check for passed image first
    const [image, setImage] = useState<string>(() => {
        const passedImage = localStorage.getItem('lumina_new_project_image');
        if (passedImage) {
            localStorage.removeItem('lumina_new_project_image');
            return passedImage;
        }
        return 'https://lh3.googleusercontent.com/aida-public/AB6AXuCR7ck3_yI5NjZ4uBsLka9yV6Js5EORFilnYvCoJBia8CQjE9q_YwI47bPtFtd8Y-xETmh4fYC2H22dE7rzOU0zU3wWSgsoQgVFeIGjGuxdZJ9WlhhFZ94r8a-RQ4-mryGDMzuE9eGEpnSoIYgTBT9d5UOMCTcaMrpxUvKX1gTkbbh85S4jmHYOpMclO8q0MzfgO3qvINdPPakm8xD8RZ3cZDzm8GmrLxaqi6gGx1k-EeTdiH6aAajz7ROCGjJcK8gPA9J7kugKyg';
    });
    
    const [originalImage, setOriginalImage] = useState<string>(image);
    const [activeTool, setActiveTool] = useState<string | null>(null);
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [notification, setNotification] = useState<{msg: string, type: 'success' | 'error'} | null>(null);
    const [aiResult, setAiResult] = useState<string | null>(null);
    const [isProfileOpen, setProfileOpen] = useState(false);
    const [showUploadMenu, setShowUploadMenu] = useState(false);
    const [showCameraModal, setShowCameraModal] = useState(false);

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

    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // Initial load handling if it's a URL
    useEffect(() => {
        const fetchInitial = async () => {
            try {
               const resp = await fetch(image);
               const blob = await resp.blob();
               const base64 = await blobToBase64(blob);
               setImage(base64); 
               setOriginalImage(base64);
            } catch (e) {
                console.warn("Could not load initial image as base64", e);
            }
        };
        if (image.startsWith('http')) {
             fetchInitial();
        }
        // If image is already base64 (passed from Dashboard), make sure originalImage is synced if it wasn't already
        if (!image.startsWith('http') && image !== originalImage) {
             setOriginalImage(image);
        }

        // Check for specific tool activation from ToolsHub
        const toolConfigStr = localStorage.getItem('lumina_active_tool');
        if (toolConfigStr) {
            try {
                const config = JSON.parse(toolConfigStr);
                if (config.prompt) {
                    setPrompt(config.prompt);
                    setActiveTool('edit'); // Always open edit panel for tools
                    
                    setNotification({msg: "Ferramenta Pro ativada.", type: 'success'});
                }
            } catch (e) {
                console.error("Error parsing tool config", e);
            }
            localStorage.removeItem('lumina_active_tool');
        }
    }, []);

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const base64 = await blobToBase64(file);
            setImage(base64);
            setOriginalImage(base64);
            setShowUploadMenu(false);
        }
    };

    const startCamera = async () => {
        setShowUploadMenu(false);
        setShowCameraModal(true);
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          streamRef.current = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (err) {
          console.error("Camera error", err);
          alert("Não foi possível acessar a câmera. Verifique as permissões.");
          setShowCameraModal(false);
        }
    };
    
    const stopCamera = () => {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }
        setShowCameraModal(false);
    };
    
    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const dataUrl = canvas.toDataURL('image/png');
            const base64 = dataUrl.split(',')[1];
            setImage(base64);
            setOriginalImage(base64);
            stopCamera();
          }
        }
    };

    const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
        setNotification({msg: message, type});
        setTimeout(() => setNotification(null), 4000);
    };

    // Actions
    const handleDownload = () => {
        let downloadUrl = image;
        // Check if raw base64 needs prefix
        if (!image.startsWith('http') && !image.startsWith('data:')) {
            downloadUrl = `data:image/png;base64,${image}`;
        }
        
        const link = document.createElement('a');
        link.download = `lumina-export-${Date.now()}.png`;
        link.href = downloadUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showNotification("Imagem exportada com sucesso!", 'success');
    };

    const handleSaveProject = () => {
        setSaving(true);
        // Simulate API/Storage delay
        setTimeout(() => {
            // In a real app, this would send data to backend
            try {
                localStorage.setItem('lumina_saved_project', image);
            } catch (e) {
                console.warn("Storage full");
            }
            setSaving(false);
            showNotification("Projeto salvo com sucesso!", 'success');
        }, 1000);
    };

    const handleAiEdit = async (customPrompt?: string) => {
        const finalPrompt = customPrompt || prompt;
        if (!finalPrompt) return;
        
        setLoading(true);
        setAiResult(null);
        try {
            const result = await editImage(image, finalPrompt);
            if (result) {
                setImage(result);
                setActiveTool(null);
                setPrompt('');
                showNotification("Edição gerada com sucesso!", 'success');
            } else {
                setAiResult("Falha desconhecida. Tente novamente.");
                showNotification("Falha na geração.", 'error');
            }
        } catch (e: any) {
            const errorMsg = e.message || "Ocorreu um erro durante a edição.";
            setAiResult(errorMsg);
            showNotification(errorMsg.length > 50 ? "Erro na IA. Veja detalhes no painel." : errorMsg, 'error');
        }
        setLoading(false);
    };

    const handleAnalysis = async () => {
        setLoading(true);
        const p = prompt || "Descreva esta imagem em detalhes para um profissional criativo.";
        try {
            const text = await analyzeImage(image, p);
            setAiResult(text);
        } catch (e: any) {
            setAiResult(e.message || "Análise falhou.");
        }
        setLoading(false);
    };

    const handleAskAi = async () => {
        if (!prompt) return;
        setLoading(true);
        try {
            const text = await askAi(prompt, true); 
            setAiResult(text);
        } catch (e: any) {
            setAiResult(e.message || "Falha na solicitação.");
        }
        setLoading(false);
    }

    const toggleTool = (tool: string) => {
        if (activeTool === tool) {
            setActiveTool(null);
        } else {
            setActiveTool(tool);
            setAiResult(null);
            setPrompt('');
            setShowUploadMenu(false); // Close upload menu if open
        }
    };

    return (
        <div className="flex flex-col h-full overflow-hidden animate-fade-in bg-background-dark relative">
            {/* Notification Toast */}
            {notification && (
                <div className={`absolute top-16 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 rounded-xl shadow-2xl border flex items-center gap-3 animate-fade-in ${
                    notification.type === 'error' 
                    ? 'bg-red-900/90 text-red-100 border-red-700' 
                    : 'bg-slate-800 text-white border-slate-700'
                }`}>
                    <span className={`material-symbols-outlined ${notification.type === 'error' ? 'text-red-400' : 'text-green-400'}`}>
                        {notification.type === 'error' ? 'error' : 'check_circle'}
                    </span>
                    <span className="font-semibold text-sm">{notification.msg}</span>
                </div>
            )}
            
            {/* Camera Modal */}
            {showCameraModal && (
                <div className="fixed inset-0 z-[70] bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-fade-in">
                    <div className="relative w-full max-w-3xl bg-black rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
                        <div className="absolute top-4 left-0 right-0 z-10 text-center">
                            <span className="bg-black/50 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm font-bold tracking-widest uppercase">Modo Câmera</span>
                        </div>
                        <video ref={videoRef} autoPlay playsInline className="w-full h-auto aspect-[4/3] object-cover bg-slate-900"></video>
                        <div className="absolute bottom-0 inset-x-0 p-8 bg-gradient-to-t from-black via-black/50 to-transparent flex items-center justify-center gap-12">
                            <button onClick={stopCamera} className="p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors backdrop-blur-sm group">
                                <span className="material-symbols-outlined text-2xl group-hover:scale-90 transition-transform">close</span>
                            </button>
                            <button onClick={capturePhoto} className="p-1 rounded-full border-4 border-white/80 hover:scale-105 transition-transform shadow-lg cursor-pointer">
                                <div className="size-16 bg-white rounded-full border-4 border-black/20"></div>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <header className="flex items-center justify-between border-b border-border-dark px-6 py-2 bg-background-light dark:bg-background-dark z-20 shrink-0">
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setCurrentView(View.DASHBOARD)}
                        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-border-dark text-slate-500 dark:text-slate-300 transition-colors"
                        title="Voltar ao Painel"
                    >
                        <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <div className="h-6 w-px bg-slate-200 dark:bg-border-dark"></div>
                    <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary text-3xl">auto_fix</span>
                        <div className="hidden md:block">
                            <h1 className="text-sm font-bold leading-tight dark:text-white">Espaço Profissional</h1>
                            <p className="text-[10px] text-text-muted uppercase tracking-wider font-semibold">EDITING_SESSION_V2.RAW</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1 border-l border-border-dark pl-6 ml-2">
                        <button 
                            onClick={() => setImage(originalImage)}
                            className="p-2 rounded hover:bg-border-dark text-text-muted transition-colors" title="Restaurar Original"
                        >
                            <span className="material-symbols-outlined text-[20px]">restart_alt</span>
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={handleSaveProject}
                        disabled={saving}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark font-bold text-sm transition-colors"
                    >
                        {saving ? (
                            <span className="material-symbols-outlined text-lg animate-spin">sync</span>
                        ) : (
                            <span className="material-symbols-outlined text-lg">save</span>
                        )}
                        <span>Salvar</span>
                    </button>

                    <button 
                        onClick={handleDownload}
                        className="flex items-center gap-2 h-9 px-6 rounded-lg bg-primary text-[#111e22] hover:opacity-90 transition-opacity text-sm font-bold"
                    >
                        <span>Exportar</span>
                        <span className="material-symbols-outlined text-sm">download</span>
                    </button>
                    <div className="w-px h-6 bg-border-dark mx-2"></div>
                    
                    <div className="relative">
                        <button 
                            onClick={() => setProfileOpen(!isProfileOpen)}
                            className="size-9 rounded-full bg-center bg-cover border-2 border-transparent hover:border-primary transition-all relative group cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/50" 
                            style={{ backgroundImage: `url('${user.avatar}')` }}
                        >
                             <div className="absolute top-0 right-0 size-2.5 bg-green-500 rounded-full border-2 border-background-dark"></div>
                        </button>

                        {isProfileOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)}></div>
                                <div className="absolute right-0 top-12 w-48 bg-white dark:bg-panel-dark rounded-xl shadow-xl border border-slate-200 dark:border-border-dark py-1 z-50 animate-fade-in flex flex-col">
                                    <div className="px-4 py-3 border-b border-slate-100 dark:border-border-dark mb-1">
                                        <p className="text-sm font-bold dark:text-white">{user.name}</p>
                                        <p className="text-xs text-text-muted truncate">{user.email}</p>
                                    </div>
                                    <button onClick={() => setCurrentView(View.ACCOUNT)} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark text-left transition-colors">
                                        <span className="material-symbols-outlined text-lg">person</span>
                                        Minha Conta
                                    </button>
                                    <button onClick={() => setCurrentView(View.SETTINGS)} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark text-left transition-colors">
                                        <span className="material-symbols-outlined text-lg">settings</span>
                                        Configurações
                                    </button>
                                    <button onClick={() => setCurrentView(View.PRICING)} className="flex items-center gap-3 px-4 py-2 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-border-dark text-left transition-colors">
                                        <span className="material-symbols-outlined text-lg">credit_card</span>
                                        Assinatura
                                    </button>
                                    <div className="h-px bg-slate-100 dark:bg-border-dark my-1"></div>
                                    <button className="flex items-center gap-3 px-4 py-2 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-left transition-colors font-medium">
                                        <span className="material-symbols-outlined text-lg">logout</span>
                                        Sair
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </header>

            <main className="flex flex-1 overflow-hidden relative">
                <aside className="w-20 border-r border-border-dark flex flex-col items-center py-6 gap-6 bg-background-light dark:bg-background-dark z-40 shadow-lg">
                     <div className="relative w-full flex justify-center">
                        <ToolIcon icon="upload_file" label="Upload" active={showUploadMenu} onClick={() => setShowUploadMenu(!showUploadMenu)} />
                        {showUploadMenu && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setShowUploadMenu(false)}></div>
                                <div className="absolute left-full top-0 ml-4 w-48 bg-white dark:bg-panel-dark border border-slate-200 dark:border-border-dark rounded-xl shadow-2xl overflow-hidden z-50 animate-slide-right origin-top-left">
                                    <button onClick={() => fileInputRef.current?.click()} className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-border-dark flex items-center gap-3 transition-colors border-b border-slate-100 dark:border-border-dark/50">
                                        <span className="material-symbols-outlined text-blue-500">image</span>
                                        <span className="font-bold text-xs dark:text-white">Galeria</span>
                                    </button>
                                    <button onClick={startCamera} className="w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-border-dark flex items-center gap-3 transition-colors">
                                        <span className="material-symbols-outlined text-purple-500">photo_camera</span>
                                        <span className="font-bold text-xs dark:text-white">Câmera</span>
                                    </button>
                                </div>
                            </>
                        )}
                     </div>
                     <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept="image/*" />
                     <canvas ref={canvasRef} className="hidden" />

                     <div className="w-8 h-px bg-border-dark" />
                     <ToolIcon icon="auto_fix_high" label="Edição IA" active={activeTool === 'edit'} onClick={() => toggleTool('edit')} />
                     <ToolIcon icon="document_scanner" label="Analisar" active={activeTool === 'analyze'} onClick={() => toggleTool('analyze')} />
                     <ToolIcon icon="search" label="Perguntar" active={activeTool === 'ask'} onClick={() => toggleTool('ask')} />
                </aside>
                
                {/* AI Panel */}
                {activeTool && (
                    <div className="absolute left-20 top-6 bottom-6 w-80 bg-panel-dark/95 backdrop-blur-md border border-border-dark rounded-xl z-30 shadow-2xl p-6 flex flex-col gap-4 animate-slide-right">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-white flex items-center gap-2">
                                <span className="material-symbols-outlined text-primary">
                                    {activeTool === 'edit' ? 'auto_fix_high' : activeTool === 'analyze' ? 'document_scanner' : 'search'}
                                </span>
                                {activeTool === 'edit' ? 'Edição Generativa' : activeTool === 'analyze' ? 'Análise de Imagem' : 'Perguntar à IA'}
                            </h3>
                            <button onClick={() => setActiveTool(null)} className="text-text-muted hover:text-white"><span className="material-symbols-outlined">close</span></button>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                            <p className="text-sm text-text-muted mb-4">
                                {activeTool === 'edit' && "Descreva como deseja alterar esta imagem. A IA gerará uma nova versão com base no seu prompt."}
                                {activeTool === 'analyze' && "Faça perguntas sobre a composição, iluminação ou conteúdo da imagem."}
                                {activeTool === 'ask' && "Use a base de Pesquisa do Google para fazer perguntas ou encontrar inspiração."}
                            </p>
                            <textarea 
                                className="w-full bg-background-dark border border-border-dark rounded-lg p-3 text-sm text-white placeholder:text-slate-600 focus:ring-1 focus:ring-primary focus:border-primary resize-none h-32"
                                placeholder={activeTool === 'edit' ? "ex: Adicionar letreiro neon, pôr do sol..." : "Digite seu prompt..."}
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                            />
                            {activeTool === 'edit' && (
                                <button onClick={() => handleAiEdit()} disabled={loading || !prompt} className="w-full mt-4 py-2 bg-primary text-background-dark font-bold rounded-lg hover:opacity-90 disabled:opacity-50 flex justify-center gap-2 items-center">
                                    {loading ? <span className="animate-spin material-symbols-outlined text-sm">progress_activity</span> : <span className="material-symbols-outlined">auto_awesome</span>}
                                    Gerar
                                </button>
                            )}
                             {activeTool === 'analyze' && (
                                <button onClick={handleAnalysis} disabled={loading} className="w-full mt-4 py-2 bg-primary text-background-dark font-bold rounded-lg hover:opacity-90 disabled:opacity-50 flex justify-center gap-2 items-center">
                                    {loading ? <span className="animate-spin material-symbols-outlined text-sm">progress_activity</span> : <span className="material-symbols-outlined">analytics</span>}
                                    Analisar Imagem
                                </button>
                            )}
                             {activeTool === 'ask' && (
                                <button onClick={handleAskAi} disabled={loading || !prompt} className="w-full mt-4 py-2 bg-primary text-background-dark font-bold rounded-lg hover:opacity-90 disabled:opacity-50 flex justify-center gap-2 items-center">
                                    {loading ? <span className="animate-spin material-symbols-outlined text-sm">progress_activity</span> : <span className="material-symbols-outlined">search</span>}
                                    Pesquisar
                                </button>
                            )}
                            {aiResult && (
                                <div className="mt-6 p-4 bg-background-dark rounded-lg border border-border-dark">
                                    <h4 className="text-xs font-bold text-text-muted uppercase mb-2">Resposta da IA</h4>
                                    <div className="text-sm text-white whitespace-pre-wrap">{aiResult}</div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <section className="flex-1 bg-[#0b1418] relative flex items-center justify-center p-8 canvas-bg overflow-hidden z-0">
                    <div className="relative shadow-2xl shadow-black/50 max-w-full max-h-full">
                         {image.startsWith('data:') || image.startsWith('http') ? (
                            <img src={image} alt="Canvas" className="max-w-full max-h-[80vh] object-contain rounded-sm" />
                         ) : (
                             <img src={`data:image/png;base64,${image}`} alt="Canvas" className="max-w-full max-h-[80vh] object-contain rounded-sm" />
                         )}
                        {loading && (
                            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center flex-col gap-4">
                                <span className="material-symbols-outlined text-primary text-4xl animate-spin">cyclone</span>
                                <span className="text-white font-bold tracking-widest animate-pulse">PROCESSANDO...</span>
                            </div>
                        )}
                    </div>
                </section>

                <aside className="w-72 border-l border-border-dark flex flex-col bg-background-light dark:bg-background-dark overflow-y-auto hidden lg:flex z-20">
                     <div className="p-4 border-b border-border-dark bg-primary/5">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-primary flex items-center gap-2 mb-3">
                            <span className="material-symbols-outlined text-[18px]">diamond</span>
                            Ações Mágicas (PRO)
                        </h2>
                        <div className="grid grid-cols-2 gap-2">
                             <button 
                                onClick={() => handleAiEdit("Remova o fundo da imagem mantendo o objeto principal com recorte perfeito.")}
                                disabled={loading}
                                className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg bg-panel-dark border border-border-dark hover:border-primary/50 hover:bg-primary/10 transition-all text-center"
                            >
                                <span className="material-symbols-outlined text-2xl text-white">cut</span>
                                <span className="text-[10px] text-white/80 font-bold">Remover Fundo</span>
                             </button>
                             <button 
                                onClick={() => handleAiEdit("Aumente a resolução e nitidez da imagem drasticamente, removendo ruído e melhorando detalhes finos, estilo 4K.")}
                                disabled={loading}
                                className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg bg-panel-dark border border-border-dark hover:border-primary/50 hover:bg-primary/10 transition-all text-center"
                             >
                                <span className="material-symbols-outlined text-2xl text-white">hd</span>
                                <span className="text-[10px] text-white/80 font-bold">Upscale 4K</span>
                             </button>
                             <button 
                                onClick={() => handleAiEdit("Corrija automaticamente a iluminação, contraste e equilíbrio de branco para um resultado profissional e equilibrado.")}
                                disabled={loading}
                                className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg bg-panel-dark border border-border-dark hover:border-primary/50 hover:bg-primary/10 transition-all text-center"
                             >
                                <span className="material-symbols-outlined text-2xl text-white">hdr_strong</span>
                                <span className="text-[10px] text-white/80 font-bold">HDR Smart</span>
                             </button>
                             <button 
                                onClick={() => handleAiEdit("Restaure esta imagem, removendo ruídos, arranhões e melhorando a nitidez de rostos e texturas.")}
                                disabled={loading}
                                className="flex flex-col items-center justify-center gap-1 p-3 rounded-lg bg-panel-dark border border-border-dark hover:border-primary/50 hover:bg-primary/10 transition-all text-center"
                             >
                                <span className="material-symbols-outlined text-2xl text-white">healing</span>
                                <span className="text-[10px] text-white/80 font-bold">Restaurar</span>
                             </button>
                        </div>
                    </div>
                     <div className="p-4 border-b border-border-dark flex justify-between items-center">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-text-muted flex items-center gap-2">
                            <span className="material-symbols-outlined text-[18px]">tune</span>
                            Ajustes Manuais
                        </h2>
                    </div>
                    <div className="p-4 flex flex-col gap-6">
                         {['Exposição', 'Contraste', 'Realces', 'Sombras', 'Saturação', 'Vibratilidade'].map(adj => (
                             <div key={adj} className="flex flex-col gap-2">
                                <div className="flex justify-between text-xs text-text-muted">
                                    <span>{adj}</span>
                                    <span className="font-mono text-primary">0</span>
                                </div>
                                <div className="h-1 bg-border-dark rounded-full overflow-hidden">
                                    <div className="h-full w-1/2 bg-slate-600"></div>
                                </div>
                             </div>
                         ))}
                    </div>
                    <div className="mt-auto p-4 border-t border-border-dark">
                        <div className="flex flex-col gap-2">
                            <p className="text-[10px] font-bold text-text-muted uppercase mb-2">Histórico</p>
                             <div className="flex items-center gap-3 py-1 text-primary">
                                <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_rgba(19,182,236,0.6)]"></span>
                                <span className="text-[11px] font-bold">Sessão Ativa</span>
                            </div>
                        </div>
                    </div>
                </aside>
            </main>
        </div>
    );
};