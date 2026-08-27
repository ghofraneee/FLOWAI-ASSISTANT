import { ApiClientError, apiClient } from "@/services/api";
import { env } from "@/utils/env";
import { useAuthStore } from "@/store/auth-store";
import type { ApiError } from "@/types/api";
import type {
  DocumentDetail,
  DocumentQuestionResponse,
  DocumentSummary,
} from "@/types/documents";

let refreshPromise: Promise<boolean> | null = null;

async function tryRefreshSession(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${env.apiUrl}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers: { Accept: "application/json" },
      });
      if (!response.ok) {
        useAuthStore.getState().clearSession();
        return false;
      }
      const data = await response.json();
      useAuthStore.getState().setSession(data.user, data.access_token);
      return true;
    } catch {
      useAuthStore.getState().clearSession();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

async function uploadRequest<T>(
  path: string,
  formData: FormData,
  skipRefresh = false
): Promise<T> {
  const token = useAuthStore.getState().accessToken;
  const response = await fetch(`${env.apiUrl}${path}`, {
    method: "POST",
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: formData,
  });

  if (response.status === 401 && !skipRefresh) {
    const refreshed = await tryRefreshSession();
    if (refreshed) {
      return uploadRequest<T>(path, formData, true);
    }
  }

  if (!response.ok) {
    let payload: ApiError;
    try {
      payload = (await response.json()) as ApiError;
    } catch {
      payload = {
        error: {
          code: "http_error",
          message: response.statusText || "Upload failed",
        },
      };
    }
    throw new ApiClientError(response.status, payload);
  }

  return (await response.json()) as T;
}

export const documentsService = {
  list: () => apiClient.get<DocumentSummary[]>("/documents", { auth: true }),

  get: (id: string) =>
    apiClient.get<DocumentDetail>(`/documents/${id}`, { auth: true }),

  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return uploadRequest<DocumentDetail>("/documents/upload", form);
  },

  askQuestion: (id: string, question: string) =>
    apiClient.post<DocumentQuestionResponse>(
      `/documents/${id}/questions`,
      { question },
      { auth: true }
    ),

  delete: (id: string) =>
    apiClient.delete<{ message: string }>(`/documents/${id}`, { auth: true }),
};
