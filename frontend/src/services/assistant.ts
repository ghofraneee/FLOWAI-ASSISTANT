import { apiClient } from "@/services/api";
import type {
  ChatResponse,
  ConversationDetail,
  ConversationSummary,
} from "@/types/assistant";

export const assistantService = {
  listConversations: () =>
    apiClient.get<ConversationSummary[]>("/assistant/conversations", {
      auth: true,
    }),

  createConversation: (title?: string) =>
    apiClient.post<ConversationSummary>(
      "/assistant/conversations",
      title ? { title } : {},
      { auth: true }
    ),

  getConversation: (id: string) =>
    apiClient.get<ConversationDetail>(`/assistant/conversations/${id}`, {
      auth: true,
    }),

  renameConversation: (id: string, title: string) =>
    apiClient.patch<ConversationSummary>(
      `/assistant/conversations/${id}`,
      { title },
      { auth: true }
    ),

  deleteConversation: (id: string) =>
    apiClient.delete<{ message: string }>(`/assistant/conversations/${id}`, {
      auth: true,
    }),

  /** POST /api/v1/chat (also available as POST /api/chat on the backend). */
  sendMessage: (conversationId: string, content: string) =>
    apiClient.post<ChatResponse>(
      "/chat",
      { conversation_id: conversationId, message: content },
      { auth: true }
    ),
};
