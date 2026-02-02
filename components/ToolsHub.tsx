import React, { useState, useRef, useEffect } from 'react';
import { View, Tool } from '../types';
import { blobToBase64 } from '../services/geminiService';

interface ToolsHubProps {
    setCurrentView: (view: View) => void;
}

interface ExtendedTool extends Omit<Tool, 'category'> {
    category: 'Retoque' | 'Mágica' | 'Melhoria' | 'Generativo' | 'Profissional';
    defaultPrompt: string;
}

const TOOLS: ExtendedTool[] = [
    {
        id: '1',
        title: 'Removedor de Fundo V2',
        description: 'Detecção neural de bordas para recortes complexos (cabelo, vidro).',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAbDDLZAzrhd-J4G2gjXxypQG2ARz3jeXIOJedHi96JpRVTCcCkt2HeGaxPj83Z4EzUTn_q24ctEWJ6Ax1hSN0poFTdVuo0YkupV-9oyKr3vTLx0aU7kTVzThxmOSfWrIOBTaBA1-3rczofb8K31Lurb4mLTzpXGD4E5jXDEzLtfYRuKN6K18DP0Q38xfsaB9CLN7fm-kr7lopGvQPWHjGUC6EZ3WlHymVLV9omOY9xjY-vpdLT7gigmPVUYIKK9zHxckMi_N6o9Q',
        isPremium: false,
        category: 'Retoque',
        defaultPrompt: "Isole o objeto principal e remova completamente o fundo, substituindo-o por transparência alfa perfeita."
    },
    {
        id: '2',
        title: 'Restauração Neural',
        description: 'Recupere fotos antigas, remova riscos, rasgos e ruídos digitais.',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBVPmFJi4UHANIjLUJzuwTaeILz1VOXR_3l-Y4S-cT0mY4lA_Ij4Ihg3K8UMnBbbpziqO8LhbBue5663fIC51fxIgsYvnNEmbqKZWk-HCDnSS8B8CVWthHs07DAlPAMZVQeZLdFbsx6WFcf7x7o_xg4SMgdTp_2lApmwoMnzG3Dzt2KAlCu30akl1peqO9c4QQo2TWS7jTzqrkqc7jWV_7jS7TuXvtz2drLIf4WdR00cZVhqu_tubRqFOFmfkGugEwSX7aMWZqfzw',
        isPremium: true,
        category: 'Profissional',
        defaultPrompt: "Restaure esta fotografia antiga. Remova riscos, poeira, rasgos e ruído. Melhore a nitidez dos rostos e detalhes, mantendo a autenticidade histórica."
    },
    {
        id: '3',
        title: 'Reiluminação de Estúdio',
        description: 'Altere a fonte de luz da imagem para um setup de estúdio profissional.',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDGvenNtCiapio9dw2qv84tJD5u_nqNLKLrFYW7yv03MZeSIK98L24ho5c0ZXp57cWV2AIX7jW8AEicmqTBalXCeepx59GoNg2qpcXP_5UnzRJKOqdOEu5aY3fNcaavrSirp6rb8NV-JhhCyrY6v6uykBzoBfzqptngpATvkQO7U9OOKt7sl1alNdnoIjLMAhIzVTSaKejdo6pDBoU2Y7X9hCK5uA-m9PbovLWQKZ4dNsJfwFjkOSX2k3yo45wzwC25EadSyPg8ig',
        isPremium: true,
        category: 'Profissional',
        defaultPrompt: "Altere a iluminação da cena para parecer um estúdio profissional. Adicione uma luz principal suave (softbox) a 45 graus, luz de recorte (rim light) para separar o sujeito do fundo e aumente o contraste dramático."
    },
    {
        id: '4',
        title: 'Super Resolução 4K',
        description: 'Upscaling inteligente que recria texturas perdidas e detalhes.',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCetxfwbCqkBKwur3afT5GLmSm_a_BegI2NBXrBRl8ONEeFujtlLPKgf1eTpadsn7JLjJbB3c27rb7-UFfSxkRHr6XYnYp7Qb_T0_5Ze9MUkoBIa2pYqis4xHnEcXLJBeWCJ5gtNAu_o3Tsl4s3B00nTaeSU-jqYuTJA9wsnadR8BOOyCZ4q_B-jtTVdK00kR6kYzLzSAKrl9iZ8t8k1MGA0Xd4dCG6XJlOwKQA9xt89zBWABb4OfkhDIi--P7gRBGRXFKncMnS_g',
        isPremium: true,
        category: 'Melhoria',
        defaultPrompt: "Faça um upscale para 4K ultra-realista. Adicione micro-detalhes de textura à pele e objetos, remova compressão JPEG e aumente a nitidez sem criar artefatos."
    },
    {
        id: '5',
        title: 'Colorização Inteligente',
        description: 'Dê vida a fotos preto e branco com cores historicamente precisas.',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB8a4FuY5-tu2fAAll-jPq5gqpVbNHdwJ29WV-WKu7L92a9pA0Kbs0pC8N6WcxnmHOwI9Dyk5VClrg9A__-8-2_Th2EbkVu31rP4WEBve18x8H9l6Fht_M88mQkvteFCTlAqUhqI814ykgNyrz5gQu-Fo5BxVxvssJJYf9scMfXIn8B5Ottggn63ewC62xPei-rrJxo0ERjHX5PN0VgtLOnmJ5F-kGwmxUDtC4tSEMUK3APXjGIPaFQWarzH_YxcWcTHEyM5T0Pyg',
        isPremium: true,
        category: 'Profissional',
        defaultPrompt: "Colorize esta imagem preto e branco de forma realista e vibrante. Atenção aos tons de pele naturais, cor do céu e folhagens. Mantenha o contraste original."
    },
    {
        id: '6',
        title: 'Remoção Mágica',
        description: 'Apague pessoas ou objetos indesejados preenchendo o fundo.',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA9Y3p1ncJRbYZvl1uJA0UdF-ga5rlPSQKB6szNgysG1Ixf8kRIpvSiKBf-0vl-VaC6C8Y1JnwuFFiRRC9-esqlM1b-oAJMS5uQWaC0mTccHQ4avCSdsZvDl0kCelZ4mq4MnMkrvjdF4w3-Sjqa9vXsm-lLz-7_UTzub-nRg2t05e0Vtjty0HYwaO2CSZS95NosxTFo3CgR632D1nQukywvG1HGurrvKzLIEC2Uhqxgp4xC_1FIl5I_P2xXzB99ZJN9ZPjKUeuqNQ',
        isPremium: false,
        category: 'Mágica',
        defaultPrompt: "Identifique e remova distrações, pessoas no fundo ou objetos indesejados, preenchendo o espaço de forma invisível e coerente."
    },
    {
        id: '7',
        title: 'Expansão de Cenário',
        description: 'Outpainting generativo para criar novas bordas na imagem.',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCR7ck3_yI5NjZ4uBsLka9yV6Js5EORFilnYvCoJBia8CQjE9q_YwI47bPtFtd8Y-xETmh4fYC2H22dE7rzOU0zU3wWSgsoQgVFeIGjGuxdZJ9WlhhFZ94r8a-RQ4-mryGDMzuE9eGEpnSoIYgTBT9d5UOMCTcaMrpxUvKX1gTkbbh85S4jmHYOpMclO8q0MzfgO3qvINdPPakm8xD8RZ3cZDzm8GmrLxaqi6gGx1k-EeTdiH6aAajz7ROCGjJcK8gPA9J7kugKyg',
        isPremium: true,
        category: 'Profissional',
        defaultPrompt: "Faça um zoom-out imaginário, expandindo o cenário ao redor do objeto central. Crie um ambiente coerente nas bordas que combine perspectiva e estilo."
    },
    {
        id: '8',
        title: 'Retrato Corporativo',
        description: 'Transforme selfies em headshots profissionais para LinkedIn.',
        thumbnail: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBtzNCNPvMI-rHMwvBKPTMO1Lcp9sQhlVyNPrtRBI9-LdgwT2_WvlQCyOpkoXiek--IbPz5wyoswFk3_DPTYFK6tfZE0ya9huGTjcThX4w8I0o4Se0Y96dOEgBa58GLCJ3vxFBXxQrJXiubwE1HdYSZIwRlStZluJ619ptVMOVmhKrSPDdGrJZl8PNgGykOfQyauJEYrGBQmvEM0hGSpeHZZnGKSMc7-58t81ltQ_M-CLEbv_LKLNjtyAcQp-4PUr6uHWydDYJE4A',
        isPremium: true,
        category: 'Generativo',
        defaultPrompt: "Transforme a pessoa da foto em um profissional corporativo. Adicione um terno elegante, melhore a postura, coloque um fundo de escritório desfocado e iluminação profissional."
    }
];

export const ToolsHub: React.FC<ToolsHubProps> = ({ setCurrentView }) => {
    const [activeTab, setActiveTab] = useState('Todas');
    const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
    const [showProModal, setShowProModal] = useState(false);
    const [isUserPro, setIsUserPro] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Read initial state and listen for updates (e.g., after subscription)
    useEffect(() => {
        const checkProStatus = () => {
            const userStr = localStorage.getItem('lumina_user_profile');
            if (userStr) {
                const user = JSON.parse(userStr);
                setIsUserPro(!!user.isPro);
            }
        };

        checkProStatus();
        window.addEventListener('lumina_user_updated', checkProStatus);
        return () => window.removeEventListener('lumina_user_updated', checkProStatus);
    }, []);

    const filteredTools = activeTab === 'Todas' 
        ? TOOLS 
        : TOOLS.filter(tool => tool.category === activeTab);

    const handleToolClick = (tool: ExtendedTool) => {
        if (tool.isPremium && !isUserPro) {
            setShowProModal(true);
            return;
        }

        setSelectedToolId(tool.id);
        // Trigger file input to start the flow
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && selectedToolId) {
            try {
                const base64 = await blobToBase64(file);
                const tool = TOOLS.find(t => t.id === selectedToolId);
                
                if (tool) {
                    // Save image and tool configuration for the Editor
                    localStorage.setItem('lumina_new_project_image', base64);
                    localStorage.setItem('lumina_active_tool', JSON.stringify({
                        toolId: tool.id,
                        prompt: tool.defaultPrompt
                    }));
                    setCurrentView(View.EDITOR);
                }
            } catch (error) {
                console.error("Error processing file", error);
            }
        }
    };

    return (
        <div className="p-8 max-w-[1200px] mx-auto w-full animate-fade-in text-white relative">
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*" 
            />

            {/* Pro Modal Simulation */}
            {showProModal && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-panel-dark border border-primary/50 rounded-2xl p-8 max-w-md w-full text-center relative overflow-hidden shadow-[0_0_50px_rgba(19,182,236,0.2)]">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent"></div>
                        <span className="material-symbols-outlined text-5xl text-primary mb-4">diamond</span>
                        <h3 className="text-2xl font-black text-white mb-2">Recurso Exclusivo Pro</h3>
                        <p className="text-text-muted mb-6">Esta ferramenta de IA avançada está disponível apenas para membros Pro. Desbloqueie todo o potencial criativo agora.</p>
                        <div className="flex gap-3">
                            <button onClick={() => setShowProModal(false)} className="flex-1 py-3 rounded-xl border border-border-dark text-text-muted hover:bg-white/5 transition-colors font-bold">Talvez depois</button>
                            <button onClick={() => setCurrentView(View.PRICING)} className="flex-1 py-3 rounded-xl bg-primary text-background-dark font-bold hover:opacity-90 transition-opacity shadow-lg shadow-primary/20">Fazer Upgrade</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="mb-10 flex flex-col gap-4">
                <div className="flex flex-col gap-2">
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white lg:text-5xl">Suíte de IA Profissional</h1>
                    <p className="max-w-2xl text-lg font-normal text-text-muted">Ferramentas criativas de ponta impulsionadas por redes neurais personalizadas. Eleve seu fluxo de trabalho com precisão pixel-perfect.</p>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="mb-8 border-b border-[#325a67]">
                <div className="flex gap-8 overflow-x-auto no-scrollbar">
                    {['Todas', 'Profissional', 'Retoque', 'Mágica', 'Melhoria', 'Generativo'].map((tab) => (
                        <button 
                            key={tab} 
                            onClick={() => setActiveTab(tab)}
                            className={`border-b-[3px] pb-3 pt-2 text-sm font-bold tracking-wide transition-colors ${activeTab === tab ? 'border-primary text-slate-900 dark:text-white' : 'border-transparent text-text-muted hover:text-white'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid */}
            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Ferramentas Inteligentes em Destaque</h2>
                <div className="flex items-center gap-2 text-xs font-semibold text-primary uppercase tracking-widest">
                    <span>Acesso Pro Necessário</span>
                    <span className="material-symbols-outlined text-sm">lock</span>
                </div>
            </div>

            {filteredTools.length > 0 ? (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {filteredTools.map(tool => (
                        <div key={tool.id} onClick={() => handleToolClick(tool)} className="group flex flex-col gap-4 rounded-xl bg-white dark:bg-panel-dark p-2 hover:bg-slate-50 dark:hover:bg-border-dark transition-all duration-300 border border-slate-200 dark:border-transparent cursor-pointer shadow-sm hover:shadow-lg relative overflow-hidden">
                            {/* Pro Glow Effect for Premium tools */}
                            {tool.isPremium && <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/0 via-primary/20 to-primary/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-xl"></div>}
                            
                            <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-border-dark z-10">
                                <div className="absolute inset-0 bg-center bg-cover" style={{ backgroundImage: `url('${tool.thumbnail}')` }}></div>
                                <div className={`absolute top-3 left-3 flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm border uppercase tracking-tighter ${tool.isPremium ? 'bg-black/60 text-primary border-primary/50' : 'bg-white/20 text-white/90 border-white/10'}`}>
                                    {tool.isPremium && <span className="material-symbols-outlined text-[10px]">diamond</span>}
                                    {tool.isPremium ? 'PRO' : 'Grátis'}
                                </div>
                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <button className="rounded-full bg-primary p-3 text-background-dark shadow-xl hover:scale-110 transition-transform">
                                        {tool.isPremium && !isUserPro ? (
                                             <span className="material-symbols-outlined font-bold">lock</span>
                                        ) : (
                                            <span className="material-symbols-outlined font-bold">play_arrow</span>
                                        )}
                                    </button>
                                </div>
                            </div>
                            <div className="px-2 pb-2 z-10">
                                <h3 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                                    {tool.title}
                                </h3>
                                <p className="mt-1 text-sm text-text-muted line-clamp-2">{tool.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="py-20 text-center">
                    <span className="material-symbols-outlined text-4xl text-text-muted mb-2">construction</span>
                    <p className="text-text-muted">Nenhuma ferramenta encontrada nesta categoria.</p>
                </div>
            )}
        </div>
    );
};