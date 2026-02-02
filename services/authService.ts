// Initialize EmailJS
// Documentation: https://www.emailjs.com/docs/browser-sdk/
// Para funcionar no Vercel/Vite, adicione essas variáveis no seu arquivo .env ou no painel da Vercel:
// VITE_EMAILJS_PUBLIC_KEY, VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID

const getEnv = (key: string) => {
    // @ts-ignore
    if (import.meta && import.meta.env && import.meta.env[key]) {
        // @ts-ignore
        return import.meta.env[key];
    }
    return null;
}

// Configuração: Tenta pegar do ENV, se não tiver, usa string vazia (que cairá na validação depois)
const EMAIL_CONFIG = {
    PUBLIC_KEY: getEnv('VITE_EMAILJS_PUBLIC_KEY') || "YOUR_PUBLIC_KEY_HERE",
    SERVICE_ID: getEnv('VITE_EMAILJS_SERVICE_ID') || "YOUR_SERVICE_ID_HERE",
    TEMPLATE_ID: getEnv('VITE_EMAILJS_TEMPLATE_ID') || "YOUR_TEMPLATE_ID_HERE"
};

let isInitialized = false;

const initEmailJS = () => {
    if (!isInitialized && (window as any).emailjs) {
        // Só inicializa se tiver uma chave válida diferente do placeholder
        if (EMAIL_CONFIG.PUBLIC_KEY && EMAIL_CONFIG.PUBLIC_KEY !== "YOUR_PUBLIC_KEY_HERE") {
            (window as any).emailjs.init(EMAIL_CONFIG.PUBLIC_KEY);
            isInitialized = true;
            console.log("EmailJS Initialized with Key");
        }
    }
};

export const generateVerificationCode = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendVerificationEmail = async (email: string, name: string, code: string): Promise<boolean> => {
    initEmailJS();

    // Parâmetros que devem combinar com o seu Template no site do EmailJS
    // Crie um template com: "Olá {{to_name}}, seu código é {{verification_code}}"
    const templateParams = {
        to_name: name,
        to_email: email, // O EmailJS usa isso para saber pra quem mandar (se configurado no template)
        reply_to: email,
        verification_code: code,
        message: `Seu código de verificação para o Lumina AI é: ${code}`
    };

    // VERIFICAÇÃO: Se o usuário ainda não configurou as chaves, usa o modo SIMULAÇÃO
    if (EMAIL_CONFIG.PUBLIC_KEY === "YOUR_PUBLIC_KEY_HERE" || EMAIL_CONFIG.SERVICE_ID === "YOUR_SERVICE_ID_HERE") {
        console.group("%c[Lumina Auth Simulation]", "color: #13b6ec; font-weight: bold; font-size: 14px;");
        console.warn("⚠️ EmailJS não configurado. Usando modo simulação.");
        console.log(`Para: ${name} (${email})`);
        console.log(`Código: ${code}`);
        console.log("Configure VITE_EMAILJS_PUBLIC_KEY no seu .env para envio real.");
        console.groupEnd();
        
        // Alerta visual para o desenvolvedor saber o código
        alert(`[MODO DEV] Código de Verificação: ${code}\n\n(Configure o EmailJS para envio real)`);
        return true;
    }

    try {
        const response = await (window as any).emailjs.send(
            EMAIL_CONFIG.SERVICE_ID, 
            EMAIL_CONFIG.TEMPLATE_ID, 
            templateParams
        );
        console.log('Email enviado com sucesso!', response.status, response.text);
        return true;
    } catch (error) {
        console.error("ERRO CRÍTICO AO ENVIAR EMAIL:", error);
        alert("Erro ao enviar email. Verifique o console para detalhes.");
        return false;
    }
};