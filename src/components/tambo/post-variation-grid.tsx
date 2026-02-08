import { z } from "zod";

import { platformSchema } from "@/lib/social-platforms";

export const variationSchema = z.object({
  id: z.string().optional(),
  platform: platformSchema.optional(),
  caption: z.string().optional(),
  overlayText: z.string().optional(),
  imagePrompt: z.string().optional(),
  imageUrl: z.string().url().optional(),
  score: z.number().min(0).max(10).optional(),
  reviewerNotes: z.string().optional(),
});

export const postVariationsSchema = z.object({
  title: z.string().optional(),
  variations: z.array(variationSchema).optional(),
});

export type PostVariationsProps = z.infer<typeof postVariationsSchema>;

export function PostVariationGrid({ title, variations }: PostVariationsProps) {
  const safeVariations = variations ?? [];
  const safeTitle = title ?? "Post variations";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-gray-900">{safeTitle}</h3>
        <span className="text-xs text-gray-500">
          {safeVariations.length} variation
          {safeVariations.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {safeVariations.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-200 bg-gray-50 px-4 py-6 text-center text-xs text-gray-500 md:col-span-2">
            No variations yet
          </div>
        ) : null}
        {safeVariations.map((variant, index) => (
          <div
            key={variant.id ?? `variation-${index}`}
            className="flex h-full flex-col gap-3 rounded-lg border border-gray-100 bg-gray-50 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-gray-900 px-2 py-1 text-xs uppercase tracking-wide text-white">
                {variant.platform ?? "platform"}
              </span>
              {typeof variant.score === "number" ? (
                <span className="text-xs font-medium text-gray-600">
                  Score: {variant.score}/10
                </span>
              ) : null}
            </div>

            {variant.imageUrl ? (
              <img
                src={variant.imageUrl}
                alt="Generated social post"
                className="h-40 w-full rounded-md object-cover"
              />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-md border border-dashed border-gray-300 text-xs text-gray-500">
                Image preview pending
              </div>
            )}

            <div>
              <div className="text-xs font-semibold text-gray-500">Caption</div>
              <p className="mt-1 text-sm text-gray-900">
                {variant.caption ?? "No caption yet."}
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-gray-500">
                Overlay Text
              </div>
              <p className="mt-1 text-sm text-gray-900">
                {variant.overlayText ?? "No overlay text yet."}
              </p>
            </div>

            <div>
              <div className="text-xs font-semibold text-gray-500">
                Image Prompt
              </div>
              <p className="mt-1 text-xs text-gray-600">
                {variant.imagePrompt ?? "No prompt yet."}
              </p>
            </div>

            {variant.reviewerNotes ? (
              <div className="rounded-md border border-gray-200 bg-white p-3 text-xs text-gray-600">
                <div className="font-semibold text-gray-700">Reviewer Notes</div>
                <p className="mt-1">{variant.reviewerNotes}</p>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
