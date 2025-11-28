export enum Sender {
  USER = 'user',
  BOT = 'bot',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  text: string;
  sender: Sender;
  timestamp: Date;
}

export interface Appointment {
  name: string;
  phone: string;
  date: string;
  time: string;
  type: string;
}

export interface ServiceItem {
  title: string;
  description: string;
  image: string;
}

// Custom type for the window object to include the AudioContext
declare global {
  interface Window {
    webkitAudioContext: typeof AudioContext;
  }
}