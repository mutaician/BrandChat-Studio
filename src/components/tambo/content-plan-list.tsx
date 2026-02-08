import { z } from "zod";

import { platformSchema } from "@/lib/social-platforms";

export const planItemSchema = z.object({
  id: z.string().optional(),
  intent: z.string().optional().describe("Post intent or goal"),
  platform: platformSchema.optional(),
  date: z.string().optional().describe("Planned date"),
  constraints: z.string().optional().describe("Tone or CTA constraints"),
  assets: z.string().optional().describe("Named assets to include"),
});

export const contentPlanSchema = z.object({
  title: z.string().optional().describe("Plan title"),
  items: z.array(planItemSchema).optional(),
});

export type ContentPlanProps = z.infer<typeof contentPlanSchema>;

export function ContentPlanList({ title, items }: ContentPlanProps) {
  const safeItems = items ?? [];
  const safeTitle = title ?? "Content plan";
  const grouped = safeItems.reduce<Record<string, typeof safeItems>>(
    (acc, item) => {
      const key = item.platform ?? "unknown";
      if (!acc[key]) {
        acc[key] = [];
      }
      acc[key].push(item);
      return acc;
    },
    {},
  );

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-gray-900">{safeTitle}</h3>
        <span className="text-xs text-gray-500">
          {safeItems.length} planned post{safeItems.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="mt-4">
        {safeItems.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-xs text-gray-500">
            No planned posts yet
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {Object.entries(grouped).map(([platform, platformItems]) => (
              <div
                key={platform}
                className="rounded-lg border border-gray-100 bg-gray-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-gray-900 px-2 py-1 text-xs uppercase tracking-wide text-white">
                    {platform}
                  </span>
                  <span className="text-xs text-gray-500">
                    {platformItems.length} item
                    {platformItems.length === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="mt-3 space-y-2">
                  {platformItems.map((item, index) => (
                    <li
                      key={item.id ?? `${platform}-${index}`}
                      className="rounded-md border border-gray-200 bg-white px-3 py-2"
                    >
                      <div className="text-sm font-medium text-gray-900">
                        {item.intent ?? "Untitled intent"}
                      </div>
                      {item.constraints ? (
                        <div className="mt-1 text-xs text-gray-600">
                          Constraints: {item.constraints}
                        </div>
                      ) : null}
                      {item.assets ? (
                        <div className="mt-1 text-xs text-gray-600">
                          Assets: {item.assets}
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
