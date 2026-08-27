export type MessageRole = "user" | "assistant" | "system";

export type ConversationSummary = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  message_count: number;
  preview: string | null;
};

export type TokenUsage = {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
};

export type ChatMessage = {
  id: string;
  role: MessageRole | string;
  content: string;
  created_at: string;
  model?: string | null;
  prompt_tokens?: number | null;
  completion_tokens?: number | null;
  total_tokens?: number | null;
};

export type ConversationDetail = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
  messages: ChatMessage[];
};

export type SendMessageResponse = {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
  conversation: ConversationSummary;
  usage?: TokenUsage | null;
};

export type ChatResponse = {
  response: string;
  conversation_id: string;
  user_message: ChatMessage;
  assistant_message: ChatMessage;
  usage?: TokenUsage | null;
  conversation: ConversationSummary;
  timestamp: string;
};
