"use client";

import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ErrorBanner } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { Button } from "@/components/ui/button";
import { ChatComposer } from "@/features/assistant/chat-composer";
import { ConversationList } from "@/features/assistant/conversation-list";
import {
  AssistantTypingIndicator,
  MessageBubble,
} from "@/features/assistant/message-bubble";
import { ApiClientError, assistantService } from "@/services";
import type {
  ChatMessage,
  ConversationDetail,
  ConversationSummary,
} from "@/types/assistant";
import { cn } from "@/utils/cn";

export function AssistantWorkspace() {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [active, setActive] = useState<ConversationDetail | null>(null);
  const [listLoading, setListLoading] = useState(true);
  const [threadLoading, setThreadLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [active?.messages, sending, scrollToBottom]);

  const loadConversations = useCallback(async (selectId?: string | null) => {
    setListLoading(true);
    setError(null);
    try {
      const items = await assistantService.listConversations();
      setConversations(items);
      const nextId =
        selectId === undefined
          ? items[0]?.id ?? null
          : selectId;
      setActiveId(nextId);
      return items;
    } catch (err) {
      setError(toErrorMessage(err, "Failed to load conversations"));
      return [];
    } finally {
      setListLoading(false);
    }
  }, []);

  const loadConversation = useCallback(async (id: string) => {
    setThreadLoading(true);
    setError(null);
    try {
      const detail = await assistantService.getConversation(id);
      setActive(detail);
      setActiveId(detail.id);
    } catch (err) {
      setError(toErrorMessage(err, "Failed to open conversation"));
      setActive(null);
    } finally {
      setThreadLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      const items = await loadConversations();
      if (items[0]) {
        await loadConversation(items[0].id);
      }
    })();
  }, [loadConversations, loadConversation]);

  async function handleCreate() {
    setCreating(true);
    setError(null);
    try {
      const created = await assistantService.createConversation();
      setConversations((prev) => [created, ...prev]);
      setActiveId(created.id);
      setActive({
        id: created.id,
        title: created.title,
        created_at: created.created_at,
        updated_at: created.updated_at,
        messages: [],
      });
      setMobileSidebar(false);
    } catch (err) {
      setError(toErrorMessage(err, "Could not create conversation"));
    } finally {
      setCreating(false);
    }
  }

  async function handleSelect(id: string) {
    if (id === activeId) {
      setMobileSidebar(false);
      return;
    }
    setActiveId(id);
    setMobileSidebar(false);
    await loadConversation(id);
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm("Delete this conversation?");
    if (!confirmed) return;
    setError(null);
    try {
      await assistantService.deleteConversation(id);
      const remaining = conversations.filter((c) => c.id !== id);
      setConversations(remaining);
      if (activeId === id) {
        const next = remaining[0] ?? null;
        setActiveId(next?.id ?? null);
        if (next) {
          await loadConversation(next.id);
        } else {
          setActive(null);
        }
      }
    } catch (err) {
      setError(toErrorMessage(err, "Could not delete conversation"));
    }
  }

  async function handleSend() {
    const content = draft.trim();
    if (!content || sending) return;

    setSending(true);
    setError(null);

    try {
      let conversationId = activeId;
      if (!conversationId) {
        const created = await assistantService.createConversation();
        conversationId = created.id;
        setConversations((prev) => [created, ...prev]);
        setActiveId(created.id);
        setActive({
          id: created.id,
          title: created.title,
          created_at: created.created_at,
          updated_at: created.updated_at,
          messages: [],
        });
      }

      // Optimistic user message
      const tempUser: ChatMessage = {
        id: `temp-${Date.now()}`,
        role: "user",
        content,
        created_at: new Date().toISOString(),
      };
      setActive((prev) =>
        prev
          ? { ...prev, messages: [...prev.messages, tempUser] }
          : prev
      );
      setDraft("");

      const result = await assistantService.sendMessage(conversationId, content);
      setActive((prev) => {
        if (!prev) return prev;
        const withoutTemp = prev.messages.filter((m) => m.id !== tempUser.id);
        return {
          ...prev,
          title: result.conversation.title,
          updated_at: result.conversation.updated_at,
          messages: [
            ...withoutTemp,
            result.user_message,
            result.assistant_message,
          ],
        };
      });
      setConversations((prev) => {
        const others = prev.filter((c) => c.id !== result.conversation.id);
        return [result.conversation, ...others];
      });
    } catch (err) {
      setError(toErrorMessage(err, "Failed to send message"));
      // reload active thread to drop optimistic message
      if (activeId) {
        await loadConversation(activeId);
      }
    } finally {
      setSending(false);
    }
  }

  const messages = active?.messages ?? [];

  return (
    <div className="-mx-4 -my-6 flex h-[calc(100vh-3.5rem)] min-h-[28rem] overflow-hidden border-t border-border bg-[hsl(var(--surface-sunken))] sm:-mx-6 sm:-my-8">
      {/* Desktop sidebar */}
      <div
        className={cn(
          "hidden h-full shrink-0 transition-[width] duration-200 md:block",
          sidebarOpen ? "w-72" : "w-0 overflow-hidden"
        )}
      >
        <ConversationList
          conversations={conversations}
          activeId={activeId}
          loading={listLoading}
          creating={creating}
          onCreate={() => void handleCreate()}
          onSelect={(id) => void handleSelect(id)}
          onDelete={(id) => void handleDelete(id)}
        />
      </div>

      {/* Mobile drawer */}
      {mobileSidebar ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-[hsl(var(--overlay))]"
            aria-label="Close conversations"
            onClick={() => setMobileSidebar(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(100%,20rem)] shadow-ds-md">
            <ConversationList
              conversations={conversations}
              activeId={activeId}
              loading={listLoading}
              creating={creating}
              onCreate={() => void handleCreate()}
              onSelect={(id) => void handleSelect(id)}
              onDelete={(id) => void handleDelete(id)}
            />
          </div>
        </div>
      ) : null}

      <section className="flex min-w-0 flex-1 flex-col bg-background">
        <header className="flex h-12 items-center gap-2 border-b border-border px-3 sm:px-4">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Open conversations"
            onClick={() => setMobileSidebar(true)}
          >
            <Menu className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="hidden md:inline-flex"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            onClick={() => setSidebarOpen((v) => !v)}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="size-4" />
            ) : (
              <PanelLeftOpen className="size-4" />
            )}
          </Button>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-body-sm font-semibold text-foreground">
              {active?.title ?? "AI Assistant"}
            </h2>
          </div>
        </header>

        {error ? (
          <div className="px-4 pt-3">
            <ErrorBanner message={error} onDismiss={() => setError(null)} />
          </div>
        ) : null}

        <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-4">
            {threadLoading ? (
              <LoadingState label="Loading conversation…" size="sm" />
            ) : !activeId || messages.length === 0 ? (
              <EmptyState
                icon="default"
                title="How can FlowAI help today?"
                description="Ask about documents, data, reports, or workflows. Powered by OpenAI."
                size="md"
                className="py-16"
              />
            ) : (
              messages.map((message) => (
                <MessageBubble key={message.id} message={message} />
              ))
            )}
            {sending ? <AssistantTypingIndicator /> : null}
            <div ref={bottomRef} />
          </div>
        </div>

        <ChatComposer
          value={draft}
          onChange={setDraft}
          onSubmit={() => void handleSend()}
          loading={sending}
          disabled={listLoading}
        />
      </section>
    </div>
  );
}

function toErrorMessage(err: unknown, fallback: string) {
  if (err instanceof ApiClientError) return err.message;
  return fallback;
}
