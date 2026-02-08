import { z } from "zod";

const scoreItemSchema = z.object({
  variationId: z.string().optional(),
  platform: z.string().optional(),
  score: z.number().optional(),
  notes: z.string().optional(),
  criteria: z.array(z.string()).optional(),
});

export const reviewerScorecardSchema = z.object({
  title: z.string().optional(),
  items: z.array(scoreItemSchema).optional(),
});

export type ReviewerScorecardProps = z.infer<typeof reviewerScorecardSchema>;

export function ReviewerScorecard({ title, items }: ReviewerScorecardProps) {
  const safeItems = items ?? [];
  const safeTitle = title ?? "Reviewer scorecard";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{safeTitle}</h3>
        <span className="text-xs text-gray-500">
          {safeItems.length} scored item
          {safeItems.length === 1 ? "" : "s"}
        </span>
      </div>

      {safeItems.length === 0 ? (
        <div className="mt-4 rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-xs text-gray-500">
          No scores yet
        </div>
      ) : (
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {safeItems.map((item, index) => (
            <div
              key={item.variationId ?? `score-${index}`}
              className="rounded-lg border border-gray-100 bg-gray-50 p-4"
            >
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>{item.platform ?? "platform"}</span>
                <span className="font-semibold text-gray-700">
                  {item.score ?? 0}/10
                </span>
              </div>
              <div className="mt-2 text-sm text-gray-900">
                {item.notes ?? "No notes provided."}
              </div>
              {item.criteria?.length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {item.criteria.map((criterion) => (
                    <span
                      key={criterion}
                      className="rounded-full border border-gray-200 px-2 py-1 text-[10px] text-gray-600"
                    >
                      {criterion}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
