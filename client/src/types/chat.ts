export interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: string;
  isSystem?: boolean;
}

export interface User {
  id: string;
  username: string;
  isTyping: boolean;
  joinTime: string;
}

export interface ChatState {
  messages: ChatMessage[];
  users: User[];
  currentUser: User | null;
  isConnected: boolean;
  isTyping: boolean;
  onlineCount: number;
}

export interface Emoji {
  emoji: string;
  name: string;
}

export interface Theme {
  name: 'light' | 'dark';
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
  };
}
