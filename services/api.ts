
import { ChatApiResponse, WebhookPayload } from '../types';

const API_URL = 'https://mylocalagencydev.app.n8n.cloud/webhook/chat';

export const sendMessageToWebhook = async (payload: WebhookPayload): Promise<string> => {
  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.statusText}`);
    }

    const data: ChatApiResponse[] = await response.json();
    
    // The API returns an array of objects, extract 'output' from the first one
    if (data && data.length > 0 && data[0].output) {
      return data[0].output;
    }
    
    return "I received an empty response. Please try again.";
  } catch (error) {
    console.error('Webhook Error:', error);
    throw error;
  }
};
