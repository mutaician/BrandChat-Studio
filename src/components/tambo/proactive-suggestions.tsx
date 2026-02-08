import { z } from "zod";

import { platformSchema } from "@/lib/social-platforms";

const suggestionSchema = z.object({
  id: z.string().optional(),
  title: z.string().optional(),
  platform: platformSchema.optional(),
  rationale: z.string().optional(),
});

export const proactiveSuggestionsSchema = z.object({
  title: z.string().optional(),
  suggestions: z.array(suggestionSchema).optional(),
});

export type ProactiveSuggestionsProps = z.infer<typeof proactiveSuggestionsSchema>;

export function ProactiveSuggestions({
  title,
  suggestions,
}: ProactiveSuggestionsProps) {
  const safeTitle = title ?? "Proactive suggestions";
  const safeSuggestions = suggestions ?? [];

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{safeTitle}</h3>
        <span className="text-xs text-gray-500">
          {safeSuggestions.length} idea
          {safeSuggestions.length === 1 ? "" : "s"}
        </span>
      </div>

      {safeSuggestions.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-xs text-gray-500">
          No suggestions yet
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {safeSuggestions.map((item, index) => (
            <li
              key={item.id ?? `suggestion-${index}`}
              className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-3"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium text-gray-900">
                  {item.title ?? "Untitled idea"}
                </div>
                <span className="rounded-full bg-gray-900 px-2 py-1 text-xs uppercase tracking-wide text-white">
                  {item.platform ?? "platform"}
                </span>
              </div>
              {item.rationale ? (
                <div className="mt-2 text-xs text-gray-600">
                  {item.rationale}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
