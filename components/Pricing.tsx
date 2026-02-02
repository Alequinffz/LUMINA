import React, { useState } from 'react';
import { View } from '../types';

interface PricingProps {
    setCurrentView?: (view: View) => void;
}

export const Pricing: React.FC<PricingProps> = ({ setCurrentView }) => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false); // New state for verification simulation
    const [processingPlan, setProcessingPlan] = useState<{name: string, storageLimit: string} | null>(null);

    const plans = [
        {
            name: "Pro Start",
            price: "9,90",
            period: "/mês",
            link: "https://pay.cakto.com.br/3dq5rfd",
            features: ["Ferramentas de IA Essenciais", "10GB Armazenamento", "Exportação em Alta Qualidade"],
            highlight: false,
            storageLimit: "10GB"
        },
        {
            name: "Pro Max",
            price: "19,90",
            period: "/mês",
            link: "https://pay.cakto.com.br/ivzm5pv",
            features: ["Todas Ferramentas de IA", "50GB Armazenamento", "Edição RAW", "Sem Marca D'água"],
            highlight: true,
            storageLimit: "50GB"
        },
        {
            name: "Premium",
            price: "49,90",
            period: "/mês",
            link: "https://pay.cakto.com.br/bun7ijd",
            features: ["Geração de Imagens Ilimitada", "200GB Armazenamento", "Suporte Prioritário", "Acesso Antecipado"],
            highlight: false,
            storageLimit: "200GB"
        },
        {
            name: "Vitalício",
            price: "249,90",
            period: "único",
            link: "https://pay.cakto.com.br/n2w9stc",
            features: ["Acesso Vitalício ao App", "1TB Armazenamento", "Licença Comercial", "Atualizações Gratuitas"],
            highlight: false,
            storageLimit: "1TB"
        }
    ];

    const handleSubscribe = (plan: typeof plans[0]) => {
        // Start the UI flow but DO NOT start a timer to auto-grant access
        setIsProcessing(true);
        setProcessingPlan({ name: plan.name, storageLimit: plan.storageLimit });

        // Open payment link
        window.open(plan.link, '_blank');
    };

    const handleConfirmPayment = () => {
        if (!processingPlan) return;

        setIsVerifying(true);

        // Simulate Checking Bank Status
        setTimeout(() => {
            // Update User Profile simulating a backend update
            const currentUserStr = localStorage.getItem('lumina_user_profile');
            if (currentUserStr) {
                const currentUser = JSON.parse(currentUserStr);
                const updatedUser = {
                    ...currentUser,
                    storage: processingPlan.storageLimit,
                    plan: processingPlan.name,
                    isPro: true
                };
                localStorage.setItem('lumina_user_profile', JSON.stringify(updatedUser));
                
                // Dispatch event to update UI immediately
                window.dispatchEvent(new Event('lumina_user_updated'));
            }

            setIsVerifying(false);
            setIsProcessing(false);
            setProcessingPlan(null);

            // Redirect to Account page to show new status
            if (setCurrentView) {
                setCurrentView(View.ACCOUNT);
            }
            
            // Optional: Alert success
            alert(`Parabéns! Seu plano ${processingPlan.name} foi ativado com sucesso. Aproveite os novos recursos!`);

        }, 2000); // 2 seconds check delay
    };

    const handleCancel = () => {
        setIsProcessing(false);
        setProcessingPlan(null);
    };

    return (
        <div className="flex-1 overflow-y-auto bg-background-dark text-white animate-fade-in relative">
             {/* Processing Overlay */}
             {isProcessing && (
                <div className="absolute inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-6 animate-fade-in">
                    <div className="bg-panel-dark border border-slate-700 rounded-2xl p-8 max-w-md w-full text-center shadow-2xl">
                        {isVerifying ? (
                            <>
                                <div className="size-16 rounded-full border-4 border-slate-700 border-t-primary animate-spin mx-auto mb-6"></div>
                                <h2 className="text-xl font-bold text-white mb-2">Verificando Pagamento...</h2>
                                <p className="text-slate-400 text-sm mb-4">Estamos comunicando com o banco. Isso pode levar alguns segundos.</p>
                            </>
                        ) : (
                            <>
                                <div className="size-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                                    <span className="material-symbols-outlined text-3xl text-primary">credit_card</span>
                                </div>
                                <h2 className="text-xl font-bold text-white mb-2">Finalize seu Pagamento</h2>
                                <p className="text-slate-400 text-sm mb-6 leading-relaxed">
                                    A guia de pagamento foi aberta. Após concluir a transação no seu banco, clique no botão abaixo para liberar seu acesso <strong>{processingPlan?.name}</strong>.
                                </p>
                                
                                <div className="flex flex-col gap-3">
                                    <button 
                                        onClick={handleConfirmPayment}
                                        className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-green-900/20"
                                    >
                                        <span className="material-symbols-outlined">check_circle</span>
                                        Já realizei o pagamento
                                    </button>
                                    <button 
                                        onClick={handleCancel}
                                        className="w-full py-3 bg-transparent border border-white/10 hover:bg-white/5 text-slate-400 font-bold rounded-xl transition-colors"
                                    >
                                        Cancelar / Pagar depois
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
             )}

             <div className="relative flex flex-col items-center justify-center py-20 text-center px-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-widest mb-6">
                    Oferta Exclusiva
                </div>
                <h1 className="text-4xl md:text-5xl font-black leading-tight tracking-tight mb-6 max-w-3xl">
                    Escolha o plano ideal para sua criatividade.
                </h1>
                <p className="text-white/70 text-lg font-normal leading-relaxed max-w-2xl mb-10">
                    Desbloqueie todo o potencial da IA com planos flexíveis para todos os níveis.
                </p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 px-4 md:px-10 pb-20 max-w-[1400px] mx-auto">
                {plans.map((plan) => (
                    <div key={plan.name} className={`flex flex-col gap-6 rounded-xl p-8 relative ${plan.highlight ? 'bg-panel-dark border-2 border-primary shadow-2xl shadow-primary/20 scale-105 z-10' : 'bg-white/5 border border-white/10'}`}>
                        {plan.highlight && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-background-dark text-[10px] font-black uppercase px-4 py-1 rounded-full tracking-widest">
                                Recomendado
                            </div>
                        )}
                        <div>
                            <h3 className={`${plan.highlight ? 'text-primary' : 'text-white/60'} text-sm font-bold uppercase`}>{plan.name}</h3>
                            <div className="flex items-baseline mt-2">
                                <span className="text-sm font-medium mr-1">R$</span>
                                <span className="text-4xl font-black">{plan.price}</span>
                                <span className="text-sm text-white/60 font-medium ml-1">{plan.period}</span>
                            </div>
                        </div>
                        
                        <button 
                            onClick={() => handleSubscribe(plan)}
                            className={`w-full py-3 rounded-lg text-center font-bold transition-all ${plan.highlight ? 'bg-primary text-background-dark hover:opacity-90' : 'border border-white/20 hover:bg-white/10'}`}
                        >
                            Assinar Agora
                        </button>

                        <ul className="space-y-4 text-sm text-white/80">
                             {plan.features.map((feature, idx) => (
                                 <li key={idx} className="flex gap-2">
                                     <span className="material-symbols-outlined text-primary text-lg">check</span> 
                                     {feature}
                                 </li>
                             ))}
                        </ul>
                    </div>
                ))}
             </div>
        </div>
    );
};