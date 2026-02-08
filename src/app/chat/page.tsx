"use client";

import { MessageThreadFull } from "@/components/tambo/message-thread-full";
import { useMcpServers } from "@/components/tambo/mcp-config-modal";
import { components, tools } from "@/lib/tambo";
import { TamboProvider } from "@tambo-ai/react";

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
      <div className="h-screen overflow-y-auto">
        <MessageThreadFull className="mx-auto max-w-5xl" />
      </div>
    </TamboProvider>
  );
}
