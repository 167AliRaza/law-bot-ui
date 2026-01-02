
export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: number;
}

export interface ChatApiResponse {
  output: string;
}

export interface WebhookPayload {
  message: string;
  sessionId: string;
}
