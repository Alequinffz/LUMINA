import React, { useState, useRef } from 'react';
import { View } from '../types';
import { blobToBase64 } from '../services/geminiService';

interface DashboardProps {
    setCurrentView: (view: View) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ setCurrentView }) => {
  const [showNewProjectMenu, setShowNewProjectMenu] = useState(false);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const previousProjectImage = 'https://lh3.googleusercontent.com/aida-public/AB6AXuCy7ugv2k5ywly3IGwaVvwvyunq-yAOPi5Wu3rQwM6MZOLLrBXPQksL_o-lFJDdzyn9z_nVzd233MiKp8ewVZ83uVKStBCNi3dM1Z7I_VDxG_D9m1R2W2TnSvpR2KwTmevVL7B-R4fFpN9chfyeZfsTuPfj2C1p9zzxgDd1jwQtaST5zBfI9YC0AQ4h112oYwT7XmVDelnDn5tS9BZcpENaZSM9IMhq8a6pPMwOKzkkchYFMJDORvnJAdcjanhJUtGJNTaxh5OeRg';

  const handleContinueEditing = () => {
    localStorage.setItem('lumina_new_project_image', previousProjectImage);
    setCurrentView(View.EDITOR);
  };

  const handleOpenProject = (imageUrl: string) => {
    localStorage.setItem('lumina_new_project_image', imageUrl);
    setCurrentView(View.EDITOR);
  };

  const handleGalleryClick = () => {
    setShowNewProjectMenu(false);
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await blobToBase64(file);
        localStorage.setItem('lumina_new_project_image', base64);
        setCurrentView(View.EDITOR);
      } catch (error) {
        console.error("Error reading file", error);
      }
    }
  };

  const startCamera = async () => {
    setShowNewProjectMenu(false);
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
        // Remove prefix to match raw base64 expectations if needed, 
        // but Editor handles data urls too. Let's pass raw base64 to be consistent.
        const base64 = dataUrl.split(',')[1];
        
        localStorage.setItem('lumina_new_project_image', base64);
        stopCamera();
        setCurrentView(View.EDITOR);
      }
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full animate-fade-in relative">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        accept="image/*" 
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Camera Modal */}
      {showCameraModal && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-fade-in">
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
                    <button className="p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors backdrop-blur-sm opacity-50 cursor-not-allowed">
                        <span className="material-symbols-outlined text-2xl">cameraswitch</span>
                    </button>
                </div>
            </div>
             <p className="text-white/50 mt-6 font-medium text-sm animate-pulse">Toque no botão central para capturar</p>
        </div>
      )}

      {/* Welcome & CTA */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-4xl font-black tracking-tight dark:text-white">Bem-vindo(a), Criador(a)</h2>
          <p className="text-slate-500 dark:text-text-muted text-lg">Continue de onde parou ou inicie algo novo.</p>
        </div>
        
        {/* New Project Dropdown - z-index managed to not overlap Header z-50 */}
        <div className="relative z-10">
            <button 
                onClick={() => setShowNewProjectMenu(!showNewProjectMenu)}
                className="group relative flex items-center justify-center gap-2 bg-primary px-8 py-4 rounded-xl text-background-dark font-bold text-lg hover:shadow-[0_0_20px_rgba(19,182,236,0.3)] transition-all"
            >
                <span className="material-symbols-outlined">add_photo_alternate</span>
                Novo Projeto
                <span className={`material-symbols-outlined text-sm transition-transform duration-300 ${showNewProjectMenu ? 'rotate-180' : ''}`}>expand_more</span>
            </button>

            {showNewProjectMenu && (
                 <>
                    <div className="fixed inset-0 z-0" onClick={() => setShowNewProjectMenu(false)}></div>
                    <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-panel-dark rounded-xl shadow-2xl border border-slate-200 dark:border-border-dark overflow-hidden z-20 animate-fade-in origin-top-right">
                        <button onClick={handleGalleryClick} className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-border-dark flex items-center gap-4 transition-colors border-b border-slate-100 dark:border-border-dark/50 group">
                            <div className="size-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">image</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-sm dark:text-white">Galeria</span>
                                <span className="text-[10px] text-slate-500 dark:text-text-muted">Importar arquivos</span>
                            </div>
                        </button>
                        <button onClick={startCamera} className="w-full text-left px-5 py-4 hover:bg-slate-50 dark:hover:bg-border-dark flex items-center gap-4 transition-colors group">
                             <div className="size-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                                <span className="material-symbols-outlined">photo_camera</span>
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-sm dark:text-white">Câmera</span>
                                <span className="text-[10px] text-slate-500 dark:text-text-muted">Tirar foto agora</span>
                            </div>
                        </button>
                    </div>
                </>
            )}
        </div>
      </div>

      {/* Continue Editing Section */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold flex items-center gap-2 dark:text-white">
            <span className="material-symbols-outlined text-primary">play_circle</span>
            Continuar Editando
          </h3>
        </div>
        
        <div className="bg-white dark:bg-panel-dark rounded-2xl overflow-hidden shadow-xl flex flex-col lg:flex-row border border-slate-100 dark:border-border-dark">
          <div 
            className="lg:w-2/3 h-64 lg:h-80 bg-center bg-cover relative group cursor-pointer"
            onClick={handleContinueEditing}
            style={{ backgroundImage: `url('${previousProjectImage}')` }}
          >
            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors"></div>
            <div className="absolute bottom-4 left-4 flex gap-2">
              <span className="bg-black/50 backdrop-blur-md text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">RAW</span>
              <span className="bg-primary text-background-dark text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest">IA Otimizado</span>
            </div>
          </div>
          
          <div className="flex-1 p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-2xl font-bold dark:text-white">Editorial Urbano - Set A</h4>
                <span className="material-symbols-outlined text-slate-400 cursor-pointer hover:text-white">more_horiz</span>
              </div>
              <p className="text-slate-500 dark:text-text-muted text-sm mb-6 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">schedule</span>
                Última edição: 14 min atrás
              </p>
              <div className="flex flex-wrap gap-2 mb-8">
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-border-dark text-[10px] font-bold text-slate-600 dark:text-text-muted">COLOR_GRADE_V2</span>
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-border-dark text-[10px] font-bold text-slate-600 dark:text-text-muted">DODGE_BURN</span>
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-border-dark text-[10px] font-bold text-slate-600 dark:text-text-muted">RETOUCH_ULTRA</span>
              </div>
            </div>
            <button 
                onClick={handleContinueEditing}
                className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-background-dark font-bold rounded-xl hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined">edit</span>
              Retomar Edição
            </button>
          </div>
        </div>
      </section>

      {/* Recent Projects Grid */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold dark:text-white">Projetos Recentes</h3>
          <div className="flex items-center gap-2">
             <select className="bg-transparent border-none text-sm font-semibold focus:ring-0 cursor-pointer dark:text-text-muted">
              <option>Mais recentes</option>
              <option>Mais antigos</option>
            </select>
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Project 1 */}
          <div 
             onClick={() => handleOpenProject('https://lh3.googleusercontent.com/aida-public/AB6AXuA9Y3p1ncJRbYZvl1uJA0UdF-ga5rlPSQKB6szNgysG1Ixf8kRIpvSiKBf-0vl-VaC6C8Y1JnwuFFiRRC9-esqlM1b-oAJMS5uQWaC0mTccHQ4avCSdsZvDl0kCelZ4mq4MnMkrvjdF4w3-Sjqa9vXsm-lLz-7_UTzub-nRg2t05e0Vtjty0HYwaO2CSZS95NosxTFo3CgR632D1nQukywvG1HGurrvKzLIEC2Uhqxgp4xC_1FIl5I_P2xXzB99ZJN9ZPjKUeuqNQ')}
             className="group bg-white dark:bg-panel-dark rounded-xl overflow-hidden border border-slate-100 dark:border-border-dark hover:border-primary/50 transition-all cursor-pointer"
          >
            <div className="aspect-[4/3] bg-center bg-cover relative" style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuA9Y3p1ncJRbYZvl1uJA0UdF-ga5rlPSQKB6szNgysG1Ixf8kRIpvSiKBf-0vl-VaC6C8Y1JnwuFFiRRC9-esqlM1b-oAJMS5uQWaC0mTccHQ4avCSdsZvDl0kCelZ4mq4MnMkrvjdF4w3-Sjqa9vXsm-lLz-7_UTzub-nRg2t05e0Vtjty0HYwaO2CSZS95NosxTFo3CgR632D1nQukywvG1HGurrvKzLIEC2Uhqxgp4xC_1FIl5I_P2xXzB99ZJN9ZPjKUeuqNQ')` }}>
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                 <span className="material-symbols-outlined text-white text-3xl">edit</span>
              </div>
            </div>
            <div className="p-4">
              <h5 className="font-bold text-sm mb-1 truncate dark:text-white">Pico da Montanha - Amanhecer</h5>
              <p className="text-xs text-slate-500 dark:text-text-muted">Editado há 2 horas</p>
            </div>
          </div>

          {/* Project 2 */}
          <div 
             onClick={() => handleOpenProject('https://lh3.googleusercontent.com/aida-public/AB6AXuBVPmFJi4UHANIjLUJzuwTaeILz1VOXR_3l-Y4S-cT0mY4lA_Ij4Ihg3K8UMnBbbpziqO8LhbBue5663fIC51fxIgsYvnNEmbqKZWk-HCDnSS8B8CVWthHs07DAlPAMZVQeZLdFbsx6WFcf7x7o_xg4SMgdTp_2lApmwoMnzG3Dzt2KAlCu30akl1peqO9c4QQo2TWS7jTzqrkqc7jWV_7jS7TuXvtz2drLIf4WdR00cZVhqu_tubRqFOFmfkGugEwSX7aMWZqfzw')}
             className="group bg-white dark:bg-panel-dark rounded-xl overflow-hidden border border-slate-100 dark:border-border-dark hover:border-primary/50 transition-all cursor-pointer"
          >
            <div className="aspect-[4/3] bg-center bg-cover relative" style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuBVPmFJi4UHANIjLUJzuwTaeILz1VOXR_3l-Y4S-cT0mY4lA_Ij4Ihg3K8UMnBbbpziqO8LhbBue5663fIC51fxIgsYvnNEmbqKZWk-HCDnSS8B8CVWthHs07DAlPAMZVQeZLdFbsx6WFcf7x7o_xg4SMgdTp_2lApmwoMnzG3Dzt2KAlCu30akl1peqO9c4QQo2TWS7jTzqrkqc7jWV_7jS7TuXvtz2drLIf4WdR00cZVhqu_tubRqFOFmfkGugEwSX7aMWZqfzw')` }}>
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                 <span className="material-symbols-outlined text-white text-3xl">edit</span>
              </div>
            </div>
            <div className="p-4">
              <h5 className="font-bold text-sm mb-1 truncate dark:text-white">Ensaio Produto - Tech</h5>
              <p className="text-xs text-slate-500 dark:text-text-muted">Editado ontem</p>
            </div>
          </div>

           {/* Project 3 */}
           <div 
             onClick={() => handleOpenProject('https://lh3.googleusercontent.com/aida-public/AB6AXuDGvenNtCiapio9dw2qv84tJD5u_nqNLKLrFYW7yv03MZeSIK98L24ho5c0ZXp57cWV2AIX7jW8AEicmqTBalXCeepx59GoNg2qpcXP_5UnzRJKOqdOEu5aY3fNcaavrSirp6rb8NV-JhhCyrY6v6uykBzoBfzqptngpATvkQO7U9OOKt7sl1alNdnoIjLMAhIzVTSaKejdo6pDBoU2Y7X9hCK5uA-m9PbovLWQKZ4dNsJfwFjkOSX2k3yo45wzwC25EadSyPg8ig')}
             className="group bg-white dark:bg-panel-dark rounded-xl overflow-hidden border border-slate-100 dark:border-border-dark hover:border-primary/50 transition-all cursor-pointer"
          >
            <div className="aspect-[4/3] bg-center bg-cover relative" style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuDGvenNtCiapio9dw2qv84tJD5u_nqNLKLrFYW7yv03MZeSIK98L24ho5c0ZXp57cWV2AIX7jW8AEicmqTBalXCeepx59GoNg2qpcXP_5UnzRJKOqdOEu5aY3fNcaavrSirp6rb8NV-JhhCyrY6v6uykBzoBfzqptngpATvkQO7U9OOKt7sl1alNdnoIjLMAhIzVTSaKejdo6pDBoU2Y7X9hCK5uA-m9PbovLWQKZ4dNsJfwFjkOSX2k3yo45wzwC25EadSyPg8ig')` }}>
               <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                 <span className="material-symbols-outlined text-white text-3xl">edit</span>
              </div>
            </div>
            <div className="p-4">
              <h5 className="font-bold text-sm mb-1 truncate dark:text-white">Noites Neon - Tokyo</h5>
              <p className="text-xs text-slate-500 dark:text-text-muted">Editado há 3 dias</p>
            </div>
          </div>

          {/* Add New */}
          <div 
            onClick={() => setShowNewProjectMenu(true)}
            className="group cursor-pointer rounded-xl border-2 border-dashed border-slate-200 dark:border-border-dark hover:border-primary/50 hover:bg-primary/5 transition-all flex flex-col items-center justify-center gap-4 min-h-[220px]"
        >
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-border-dark flex items-center justify-center group-hover:bg-primary group-hover:text-background-dark transition-colors">
              <span className="material-symbols-outlined">add</span>
            </div>
            <p className="text-sm font-bold text-slate-400 group-hover:text-primary transition-colors">Criar Novo Projeto</p>
          </div>
        </div>
      </section>
    </div>
  );
};