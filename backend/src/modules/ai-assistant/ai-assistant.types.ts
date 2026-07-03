export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AskAssistantRequest {
  message: string;
  chatHistory?: ChatMessage[];
}

export interface AskAssistantResponse {
  response: string;
  chatHistory: ChatMessage[];
}
