"use client";

import {
  MessageInput,
  MessageInputError,
  MessageInputFileButton,
  MessageInputMcpConfigButton,
  MessageInputMcpPromptButton,
  MessageInputMcpResourceButton,
  MessageInputSubmitButton,
  MessageInputTextarea,
  MessageInputToolbar,
} from "@/components/tambo/message-input";
import {
  MessageSuggestions,
  MessageSuggestionsList,
  MessageSuggestionsStatus,
} from "@/components/tambo/message-suggestions";
import { ScrollableMessageContainer } from "@/components/tambo/scrollable-message-container";
import {
  ThreadContent,
  ThreadContentMessages,
} from "@/components/tambo/thread-content";
import {
  ThreadHistory,
  ThreadHistoryHeader,
  ThreadHistoryList,
  ThreadHistoryNewButton,
  ThreadHistorySearch,
} from "@/components/tambo/thread-history";
import { useMcpServers } from "@/components/tambo/mcp-config-modal";
import { components, tools } from "@/lib/tambo";
import type { Suggestion, TamboThreadMessage } from "@tambo-ai/react";
import { TamboProvider, useTambo } from "@tambo-ai/react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";

type CanvasSelection = {
  messageId?: string;
  component?: ReactNode;
};

function CanvasPanel() {
  const { thread, isIdle } = useTambo();
  const [selection, setSelection] = useState<CanvasSelection>({});

  const latestComponentMessage = useMemo(() => {
    const messages = thread?.messages ?? [];
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const message = messages[i];
      if (
        message.role === "assistant" &&
        message.renderedComponent &&
        !message.isCancelled
      ) {
        return message;
      }
    }
    return undefined;
  }, [thread?.messages]);

  const selectedMessage = useMemo(() => {
    if (!selection.messageId) return undefined;
    return (thread?.messages ?? []).find(
      (message: TamboThreadMessage) => message.id === selection.messageId,
    );
  }, [selection.messageId, thread?.messages]);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{
        messageId?: string;
        component?: ReactNode;
      }>).detail;
      if (detail?.component) {
        setSelection({ messageId: detail.messageId, component: detail.component });
      }
    };
    window.addEventListener("tambo:showComponent", handler);
    return () => {
      window.removeEventListener("tambo:showComponent", handler);
    };
  }, []);

  useEffect(() => {
    if (!latestComponentMessage) return;
    setSelection({
      messageId: latestComponentMessage.id,
      component: latestComponentMessage.renderedComponent,
    });
  }, [latestComponentMessage]);

  const renderedComponent =
    latestComponentMessage?.renderedComponent ?? selectedMessage?.renderedComponent;

  return (
    <div
      className="flex h-full flex-col border-l border-slate-200/70 bg-slate-50/40"
      data-canvas-space="true"
    >
      <div className="flex items-center justify-between border-b border-slate-200/70 px-5 py-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">Canvas</div>
          <div className="text-xs text-slate-500">
            {renderedComponent ? "Live preview" : "Waiting for a preview"}
          </div>
        </div>
        {!isIdle ? (
          <span className="text-xs font-medium text-indigo-600">
            Generating…
          </span>
        ) : null}
      </div>
      <div className="flex-1 overflow-y-auto p-6">
        {renderedComponent ? (
          <div className="mx-auto w-full max-w-3xl">
            {renderedComponent}
          </div>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-500">
            Ask the agent to generate a post preview to see it here.
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Chat page — the main AI Social Media Agent interface.
 *
 * The user describes what they want (e.g. "Announce Hack-Nation 2026 for
 * Instagram and LinkedIn with Super Bowl energy") and the AI generates
 * branded post mockups inside the chat via the PostPreviewCard component.
 */
export default function Home() {
  const mcpServers = useMcpServers();

  return (
    <TamboProvider
      apiKey={process.env.NEXT_PUBLIC_TAMBO_API_KEY!}
      components={components}
      tools={tools}
      tamboUrl={process.env.NEXT_PUBLIC_TAMBO_URL}
      mcpServers={mcpServers}
      contextHelpers={{
        brandProfileBehavior: () => ({
          key: "brandProfileBehavior",
          value:
            "For brand inference, call inferBrandProfile with brandName and URLs/brief. " +
            "Only use refresh=true when the user explicitly asks to update branding. " +
            "If loadBrandProfile returns null, infer and save a profile, then render BrandProfileCard.",
        }),
      }}
    >
      <div className="flex h-screen overflow-hidden bg-slate-50">
        <div className="flex w-[var(--sidebar-width,16rem)] shrink-0 border-r border-slate-200/70 bg-white transition-[width] duration-200">
          <ThreadHistory position="left">
            <ThreadHistoryHeader />
            <ThreadHistoryNewButton />
            <ThreadHistorySearch />
            <ThreadHistoryList />
          </ThreadHistory>
        </div>

        <div className="flex w-[420px] shrink-0 flex-col border-r border-slate-200/70 bg-white">
          <ScrollableMessageContainer className="flex-1 p-4">
            <ThreadContent variant="default">
              <ThreadContentMessages />
            </ThreadContent>
          </ScrollableMessageContainer>

          <MessageSuggestions>
            <MessageSuggestionsStatus />
          </MessageSuggestions>

          <div className="p-4 border-t border-gray-200">
            <MessageInput variant="bordered">
              <MessageInputTextarea placeholder="Type your message or paste images..." />
              <MessageInputToolbar>
                <MessageInputFileButton />
                <MessageInputMcpPromptButton />
                <MessageInputMcpResourceButton />
                <MessageInputMcpConfigButton />
                <MessageInputSubmitButton />
              </MessageInputToolbar>
              <MessageInputError />
            </MessageInput>
          </div>

          <MessageSuggestions
            initialSuggestions={[
              {
                id: "suggestion-1",
                title: "Get started",
                detailedSuggestion: "What can you help me with?",
                messageId: "welcome-query",
              },
              {
                id: "suggestion-2",
                title: "Learn more",
                detailedSuggestion: "Tell me about your capabilities.",
                messageId: "capabilities-query",
              },
              {
                id: "suggestion-3",
                title: "Examples",
                detailedSuggestion: "Show me some example queries I can try.",
                messageId: "examples-query",
              },
            ]}
          >
            <MessageSuggestionsList />
          </MessageSuggestions>
        </div>

        <div className="flex-1">
          <CanvasPanel />
        </div>
      </div>
    </TamboProvider>
  );
}
