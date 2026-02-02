export enum View {
  DASHBOARD = 'DASHBOARD',
  EDITOR = 'EDITOR',
  TOOLS = 'TOOLS',
  PRICING = 'PRICING',
  ACCOUNT = 'ACCOUNT',
  SETTINGS = 'SETTINGS'
}

export interface Project {
  id: string;
  title: string;
  thumbnail: string;
  lastEdited: string;
  tags?: string[];
  type: 'image' | 'video' | 'design';
}

export interface Tool {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  isPremium: boolean;
  category: 'Retouching' | 'Object Magic' | 'Enhancement' | 'Generative';
}

export interface AiResponse {
  text?: string;
  image?: string; // base64
  error?: string;
}