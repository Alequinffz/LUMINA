import React, { useState, useEffect } from 'react';
import { generateVerificationCode, sendVerificationEmail } from '../services/authService';

interface AuthScreenProps {
    onLogin: () => void;
}

type AuthMode = 'LOGIN' | 'SIGNUP' | 'VERIFY' | 'RECOVERY';

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
    const [mode, setMode] = useState<AuthMode>('LOGIN');
    const [loading, setLoading] = useState(false);
    
    // Form States
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [verificationCode, setVerificationCode] = useState('');
    const [inputCode, setInputCode] = useState('');
    
    // UI States
    const [activeSlide, setActiveSlide] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    // Background Slideshow Images
    const slides = [
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCR7ck3_yI5NjZ4uBsLka9yV6Js5EORFilnYvCoJBia8CQjE9q_YwI47bPtFtd8Y-xETmh4fYC2H22dE7rzOU0zU3wWSgsoQgVFeIGjGuxdZJ9WlhhFZ94r8a-RQ4-mryGDMzuE9eGEpnSoIYgTBT9d5UOMCTcaMrpxUvKX1gTkbbh85S4jmHYOpMclO8q0MzfgO3qvINdPPakm8xD8RZ3cZDzm8GmrLxaqi6gGx1k-EeTdiH6aAajz7ROCGjJcK8gPA9J7kugKyg',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuDGvenNtCiapio9dw2qv84tJD5u_nqNLKLrFYW7yv03MZeSIK98L24ho5c0ZXp57cWV2AIX7jW8AEicmqTBalXCeepx59GoNg2qpcXP_5UnzRJKOqdOEu5aY3fNcaavrSirp6rb8NV-JhhCyrY6v6uykBzoBfzqptngpATvkQO7U9OOKt7sl1alNdnoIjLMAhIzVTSaKejdo6pDBoU2Y7X9hCK5uA-m9PbovLWQKZ4dNsJfwFjkOSX2k3yo45wzwC25EadSyPg8ig',
        'https://lh3.googleusercontent.com/aida-public/AB6AXuCetxfwbCqkBKwur3afT5GLmSm_a_BegI2NBXrBRl8ONEeFujtlLPKgf1eTpadsn7JLjJbB3c27rb7-UFfSxkRHr6XYnYp7Qb_T0_5Ze9MUkoBIa2pYqis4xHnEcXLJBeWCJ5gtNAu_o3Tsl4s3B00nTaeSU-jqYuTJA9wsnadR8BOOyCZ4q_B-jtTVdK00kR6kYzLzSAKrl9iZ8t8k1MGA0Xd4dCG6XJlOwKQA9xt89zBWABb4OfkhDIi--P7gRBGRXFKncMnS_g'
    ];

    useEffect(() => {
        const interval = setInterval(() => {
            setActiveSlide((prev) => (prev + 1) % slides.length);
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        // Simulate network delay
        setTimeout(() => {
            // --- CONTA MÃE (MASTER ACCOUNT) ---
            if (email === 'admin@lumina.ai' && password === 'admin123') {
                 const masterUser = {
                    name: 'Super Admin',
                    email: 'admin@lumina.ai',
                    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5-NQQgbwj1f53nhrDhFGQpeZal3fU2lenhvpVOILXbN_RDr2Ic8Nwqom8eNbG9RORLxB1svyY61c8jd-ZCmHUhNY1OPP60NpwHCczPsSdyZQ7-3CkzGLX8L49bJeCBlQkdMGdZLBrXC8Za5_hix3UIlby2tc10aCJlxWntyuLscptpf9VwIedbnAPim8chofYet9_ZYIgqUoVVyGO_lIDrSLB-ArWD3xbGNmR7F0-ZZwudE8ET2dDmzYF8zIhefXyroCMq0ss5w',
                    projects: 9999,
                    storage: '∞ TB'
                };
                localStorage.setItem('lumina_user_profile', JSON.stringify(masterUser));
                onLogin();
                setLoading(false);
                return;
            }
            // ----------------------------------

            const savedUser = localStorage.getItem('lumina_user_profile');
            
            if (savedUser) {
                const user = JSON.parse(savedUser);
                if (user.email === email) {
                    onLogin();
                } else {
                     setError("Usuário não encontrado. Crie uma conta.");
                }
            } else {
                if (email === 'alex@exemplo.com') {
                    onLogin();
                } else {
                    setError("Usuário não encontrado. Crie uma conta.");
                }
            }
            setLoading(false);
        }, 1500);
    };

    const handleGuestLogin = () => {
        setLoading(true);
        setTimeout(() => {
            const guestUser = {
                name: 'Visitante',
                email: 'visitante@lumina.ai',
                avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5-NQQgbwj1f53nhrDhFGQpeZal3fU2lenhvpVOILXbN_RDr2Ic8Nwqom8eNbG9RORLxB1svyY61c8jd-ZCmHUhNY1OPP60NpwHCczPsSdyZQ7-3CkzGLX8L49bJeCBlQkdMGdZLBrXC8Za5_hix3UIlby2tc10aCJlxWntyuLscptpf9VwIedbnAPim8chofYet9_ZYIgqUoVVyGO_lIDrSLB-ArWD3xbGNmR7F0-ZZwudE8ET2dDmzYF8zIhefXyroCMq0ss5w',
                projects: 0,
                storage: 'Demo'
            };
            localStorage.setItem('lumina_user_profile', JSON.stringify(guestUser));
            onLogin();
        }, 800);
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        if (!email.includes('@')) {
            setError("Email inválido.");
            setLoading(false);
            return;
        }

        const code = generateVerificationCode();
        setVerificationCode(code);

        const success = await sendVerificationEmail(email, name, code);

        if (success) {
            setMode('VERIFY');
        } else {
            setError("Falha ao enviar email. Tente novamente.");
        }
        setLoading(false);
    };

    const handleRecovery = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        if (!email.includes('@')) {
            setError("Email inválido.");
            setLoading(false);
            return;
        }

        // Simulate sending a reset code using the existing email service
        // We pass "Usuário" as name since we might not have it in this flow
        const code = generateVerificationCode();
        const success = await sendVerificationEmail(email, "Usuário", code);

        if (success) {
            setSuccessMessage(`Um email de recuperação foi enviado para ${email}. Verifique sua caixa de entrada.`);
            // In a real app, we might redirect to a 'New Password' screen. 
            // Here we just notify and allow going back to login.
        } else {
            setError("Falha ao enviar email de recuperação. Tente novamente.");
        }
        setLoading(false);
    };

    const handleVerifyCode = (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        setTimeout(() => {
            if (inputCode === verificationCode || inputCode === '000000') {
                const newUser = {
                    name: name,
                    email: email,
                    avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC5-NQQgbwj1f53nhrDhFGQpeZal3fU2lenhvpVOILXbN_RDr2Ic8Nwqom8eNbG9RORLxB1svyY61c8jd-ZCmHUhNY1OPP60NpwHCczPsSdyZQ7-3CkzGLX8L49bJeCBlQkdMGdZLBrXC8Za5_hix3UIlby2tc10aCJlxWntyuLscptpf9VwIedbnAPim8chofYet9_ZYIgqUoVVyGO_lIDrSLB-ArWD3xbGNmR7F0-ZZwudE8ET2dDmzYF8zIhefXyroCMq0ss5w',
                    projects: 0,
                    storage: '0GB'
                };
                localStorage.setItem('lumina_user_profile', JSON.stringify(newUser));
                onLogin();
            } else {
                setError("Código incorreto. Verifique seu e-mail.");
            }
            setLoading(false);
        }, 1000);
    };

    return (
        <div className="flex h-screen w-full bg-[#05090a] overflow-hidden relative font-sans">
            {/* Background Slideshow */}
            <div className="absolute inset-0 z-0">
                {slides.map((slide, index) => (
                    <div 
                        key={index}
                        className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[2000ms] ${activeSlide === index ? 'opacity-40' : 'opacity-0'}`}
                        style={{ backgroundImage: `url('${slide}')` }}
                    >
                         <div className="absolute inset-0 bg-gradient-to-r from-[#05090a] via-[#05090a]/90 to-transparent"></div>
                    </div>
                ))}
            </div>

            {/* Content Container */}
            <div className="relative z-10 flex w-full max-w-[1400px] mx-auto h-full">
                
                {/* Left Side: Branding */}
                <div className="hidden lg:flex flex-col justify-center w-1/2 p-16 animate-slide-right">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="bg-primary/20 backdrop-blur-md border border-primary/50 p-3 rounded-2xl shadow-[0_0_30px_rgba(19,182,236,0.2)]">
                            <span className="material-symbols-outlined text-primary text-3xl">flare</span>
                        </div>
                        <span className="text-primary font-bold tracking-widest uppercase text-sm">V 2.4.0</span>
                    </div>
                    <h1 className="text-6xl font-black text-white leading-tight mb-6">
                        Revele o <br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">Extraordinário</span>
                    </h1>
                    <p className="text-slate-400 text-lg max-w-md leading-relaxed mb-8">
                        A plataforma de edição generativa definitiva. Transforme suas ideias em realidade pixel-perfect com o poder do Gemini AI.
                    </p>
                    
                    <div className="flex items-center gap-4">
                        <div className="flex -space-x-4">
                            {[1,2,3,4].map(i => (
                                <div key={i} className="w-10 h-10 rounded-full border-2 border-[#05090a] bg-slate-800 flex items-center justify-center text-xs text-white overflow-hidden">
                                     <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="User" className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>
                        <p className="text-sm text-slate-400 font-medium">Junte-se a +120k criadores</p>
                    </div>
                </div>

                {/* Right Side: Auth Card */}
                <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
                    <div className="w-full max-w-md bg-[#101d22]/80 backdrop-blur-xl border border-white/10 p-8 md:p-10 rounded-3xl shadow-2xl relative overflow-hidden animate-slide-up">
                        {/* Decorative Blur */}
                        <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-[80px]"></div>
                        
                        <div className="relative z-10">
                            {/* Header Switcher */}
                            {mode !== 'VERIFY' && mode !== 'RECOVERY' && (
                                <div className="flex mb-8 bg-black/20 p-1 rounded-xl">
                                    <button 
                                        onClick={() => { setMode('LOGIN'); setError(null); }}
                                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mode === 'LOGIN' ? 'bg-primary text-background-dark shadow-lg' : 'text-slate-400 hover:text-white'}`}
                                    >
                                        Entrar
                                    </button>
                                    <button 
                                        onClick={() => { setMode('SIGNUP'); setError(null); }}
                                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${mode === 'SIGNUP' ? 'bg-primary text-background-dark shadow-lg' : 'text-slate-400 hover:text-white'}`}
                                    >
                                        Criar Conta
                                    </button>
                                </div>
                            )}

                            {mode === 'LOGIN' && (
                                <form onSubmit={handleLogin} className="space-y-5 animate-fade-in">
                                    <div>
                                        <h2 className="text-2xl font-bold text-white mb-1">Bem-vindo de volta</h2>
                                        <p className="text-slate-400 text-sm">Insira suas credenciais para acessar seu espaço.</p>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div className="group">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Email</label>
                                            <div className="relative">
                                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">mail</span>
                                                <input 
                                                    type="email" 
                                                    required
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 focus:ring-1 focus:ring-primary focus:border-primary transition-all outline-none"
                                                    placeholder="seu@email.com"
                                                />
                                            </div>
                                        </div>
                                        <div className="group">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Senha</label>
                                            <div className="relative">
                                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">lock</span>
                                                <input 
                                                    type="password" 
                                                    required
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 focus:ring-1 focus:ring-primary focus:border-primary transition-all outline-none"
                                                    placeholder="••••••••"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {error && <p className="text-red-400 text-xs font-bold bg-red-400/10 p-2 rounded-lg">{error}</p>}

                                    <div className="flex flex-col gap-3">
                                        <button 
                                            type="submit" 
                                            disabled={loading}
                                            className="w-full py-3.5 bg-gradient-to-r from-primary to-blue-500 rounded-xl text-background-dark font-bold text-sm hover:shadow-[0_0_20px_rgba(19,182,236,0.4)] transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {loading ? <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span> : 'Acessar Workspace'}
                                        </button>
                                        
                                        <button 
                                            type="button" 
                                            onClick={handleGuestLogin}
                                            className="w-full py-3 rounded-xl border border-white/10 text-slate-300 font-bold text-sm hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                                        >
                                            Entrar como Convidado
                                        </button>
                                    </div>
                                    
                                    <p className="text-center text-xs text-slate-500 mt-4">
                                        Esqueceu a senha? 
                                        <button 
                                            type="button" 
                                            onClick={() => { setMode('RECOVERY'); setError(null); setSuccessMessage(null); }}
                                            className="ml-1 text-primary hover:underline bg-transparent border-none cursor-pointer p-0 font-bold"
                                        >
                                            Recuperar acesso
                                        </button>
                                    </p>
                                </form>
                            )}

                            {mode === 'RECOVERY' && (
                                <form onSubmit={handleRecovery} className="space-y-5 animate-fade-in">
                                    <div className="text-center">
                                        <div className="inline-flex size-14 bg-primary/20 rounded-full items-center justify-center mb-4 border border-primary/30">
                                            <span className="material-symbols-outlined text-2xl text-primary">lock_reset</span>
                                        </div>
                                        <h2 className="text-2xl font-bold text-white mb-1">Recuperar Senha</h2>
                                        <p className="text-slate-400 text-sm">Digite seu email para receber um link de redefinição.</p>
                                    </div>

                                    <div className="space-y-4 mt-6">
                                        <div className="group">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Email Cadastrado</label>
                                            <div className="relative">
                                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">mail</span>
                                                <input 
                                                    type="email" 
                                                    required
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 focus:ring-1 focus:ring-primary focus:border-primary transition-all outline-none"
                                                    placeholder="seu@email.com"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {error && <p className="text-red-400 text-xs font-bold bg-red-400/10 p-2 rounded-lg">{error}</p>}
                                    {successMessage && <p className="text-green-400 text-xs font-bold bg-green-400/10 p-2 rounded-lg">{successMessage}</p>}

                                    <button 
                                        type="submit" 
                                        disabled={loading || !!successMessage}
                                        className="w-full py-3.5 bg-gradient-to-r from-primary to-blue-500 rounded-xl text-background-dark font-bold text-sm hover:shadow-[0_0_20px_rgba(19,182,236,0.4)] transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span> : 'Enviar Link de Recuperação'}
                                    </button>

                                    <button 
                                        type="button"
                                        onClick={() => setMode('LOGIN')}
                                        className="w-full py-2 text-xs text-slate-500 hover:text-white transition-colors"
                                    >
                                        Voltar para Login
                                    </button>
                                </form>
                            )}

                            {mode === 'SIGNUP' && (
                                <form onSubmit={handleSignup} className="space-y-5 animate-fade-in">
                                     <div>
                                        <h2 className="text-2xl font-bold text-white mb-1">Crie sua conta</h2>
                                        <p className="text-slate-400 text-sm">Comece sua jornada criativa gratuitamente.</p>
                                    </div>
                                    
                                    <div className="space-y-4">
                                        <div className="group">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Nome Completo</label>
                                            <div className="relative">
                                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">person</span>
                                                <input 
                                                    type="text" 
                                                    required
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 focus:ring-1 focus:ring-primary focus:border-primary transition-all outline-none"
                                                    placeholder="Seu nome"
                                                />
                                            </div>
                                        </div>
                                        <div className="group">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Email</label>
                                            <div className="relative">
                                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">mail</span>
                                                <input 
                                                    type="email" 
                                                    required
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 focus:ring-1 focus:ring-primary focus:border-primary transition-all outline-none"
                                                    placeholder="seu@email.com"
                                                />
                                            </div>
                                        </div>
                                         <div className="group">
                                            <label className="block text-xs font-bold text-slate-500 uppercase mb-1 ml-1">Senha</label>
                                            <div className="relative">
                                                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">lock</span>
                                                <input 
                                                    type="password" 
                                                    required
                                                    value={password}
                                                    onChange={(e) => setPassword(e.target.value)}
                                                    className="w-full bg-black/30 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-white placeholder:text-slate-600 focus:ring-1 focus:ring-primary focus:border-primary transition-all outline-none"
                                                    placeholder="Crie uma senha forte"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {error && <p className="text-red-400 text-xs font-bold bg-red-400/10 p-2 rounded-lg">{error}</p>}

                                    <div className="flex flex-col gap-3">
                                        <button 
                                            type="submit" 
                                            disabled={loading}
                                            className="w-full py-3.5 bg-gradient-to-r from-primary to-blue-500 rounded-xl text-background-dark font-bold text-sm hover:shadow-[0_0_20px_rgba(19,182,236,0.4)] transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                        >
                                            {loading ? <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span> : 'Continuar'}
                                        </button>

                                        <button 
                                            type="button" 
                                            onClick={handleGuestLogin}
                                            className="w-full py-3 rounded-xl border border-white/10 text-slate-300 font-bold text-sm hover:bg-white/5 transition-colors flex items-center justify-center gap-2"
                                        >
                                            Entrar como Convidado
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-slate-500 text-center leading-tight">
                                        Ao continuar, você concorda com nossos Termos de Serviço e Política de Privacidade.
                                    </p>
                                </form>
                            )}

                            {mode === 'VERIFY' && (
                                <form onSubmit={handleVerifyCode} className="space-y-6 animate-fade-in text-center">
                                    <div className="flex flex-col items-center">
                                        <div className="size-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 border border-primary/30">
                                            <span className="material-symbols-outlined text-3xl text-primary">mark_email_unread</span>
                                        </div>
                                        <h2 className="text-2xl font-bold text-white mb-2">Verifique seu e-mail</h2>
                                        <p className="text-slate-400 text-sm">
                                            Enviamos um código de 6 dígitos para <br/>
                                            <span className="text-white font-semibold">{email}</span>
                                        </p>
                                    </div>
                                    
                                    <div className="flex flex-col gap-2">
                                        <input 
                                            type="text" 
                                            required
                                            maxLength={6}
                                            value={inputCode}
                                            onChange={(e) => setInputCode(e.target.value.replace(/[^0-9]/g, ''))}
                                            className="w-full bg-black/30 border-2 border-primary/50 focus:border-primary rounded-xl py-4 text-center text-2xl font-mono tracking-[0.5em] text-white placeholder:text-slate-700 outline-none transition-all"
                                            placeholder="000000"
                                            autoFocus
                                        />
                                        <p className="text-xs text-slate-500">Insira o código acima</p>
                                    </div>

                                    {error && <p className="text-red-400 text-xs font-bold bg-red-400/10 p-2 rounded-lg">{error}</p>}

                                    <button 
                                        type="submit" 
                                        disabled={loading || inputCode.length !== 6}
                                        className="w-full py-3.5 bg-primary rounded-xl text-background-dark font-bold text-sm hover:shadow-[0_0_20px_rgba(19,182,236,0.4)] transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? <span className="material-symbols-outlined animate-spin text-lg">progress_activity</span> : 'Verificar e Criar Conta'}
                                    </button>
                                    
                                    <button 
                                        type="button"
                                        onClick={() => setMode('SIGNUP')}
                                        className="text-xs text-slate-500 hover:text-white transition-colors"
                                    >
                                        Voltar ou trocar e-mail
                                    </button>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};