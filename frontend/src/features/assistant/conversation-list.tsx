"use client";

import { MessageSquarePlus, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/feedback/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { ConversationSummary } from "@/types/assistant";
import { cn } from "@/utils/cn";

type ConversationListProps = {
  conversations: ConversationSummary[];
  activeId: string | null;
  loading?: boolean;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  creating?: boolean;
};

export function ConversationList({
  conversations,
  activeId,
  loading = false,
  onSelect,
  onCreate,
  onDelete,
  creating = false,
}: ConversationListProps) {
  return (
    <div className="flex h-full flex-col border-r border-border bg-background">
      <div className="flex items-center justify-between gap-2 border-b border-border p-3">
        <p className="text-body-sm font-medium text-foreground">Conversations</p>
        <Button
          type="button"
          size="sm"
          onClick={onCreate}
          loading={creating}
          aria-label="New conversation"
        >
          <MessageSquarePlus className="size-4" />
          New
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {loading ? (
          <div className="space-y-2 p-1">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-md" />
            ))}
          </div>
        ) : conversations.length === 0 ? (
          <EmptyState
            icon="inbox"
            title="No conversations"
            description="Start a new chat to ask FlowAI about documents, data, or workflows."
            action={{ label: "New conversation", onClick: onCreate }}
            size="sm"
          />
        ) : (
          <ul className="space-y-1">
            <AnimatePresence initial={false}>
              {conversations.map((conversation) => {
                const active = conversation.id === activeId;
                return (
                  <motion.li
                    key={conversation.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.18 }}
                  >
                    <div
                      className={cn(
                        "group flex items-start gap-1 rounded-md border border-transparent",
                        active
                          ? "border-border bg-primary/10"
                          : "hover:bg-muted/60"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelect(conversation.id)}
                        className="min-w-0 flex-1 px-3 py-2.5 text-left"
                      >
                        <p className="truncate text-body-sm font-medium text-foreground">
                          {conversation.title}
                        </p>
                        <p className="mt-0.5 truncate text-caption text-muted-foreground">
                          {conversation.preview || "No messages yet"}
                        </p>
                      </button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="mr-1 mt-1 size-8 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                        aria-label={`Delete ${conversation.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(conversation.id);
                        }}
                      >
                        <Trash2 className="size-3.5 text-muted-foreground" />
                      </Button>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
