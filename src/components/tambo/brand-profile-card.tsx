import { z } from "zod";

export const brandProfileSchema = z.object({
  brandName: z.string().optional().describe("Brand or organization name"),
  voice: z.string().optional().describe("Brand voice, e.g. bold, friendly, formal"),
  tone: z.string().optional().describe("Tone, e.g. energetic, professional, playful"),
  ctaStyle: z.string().optional().describe("Call-to-action style"),
  emojiUsage: z.string().optional().describe("Emoji usage guidance"),
  primaryColors: z.array(z.string()).optional().describe("Primary brand colors"),
  secondaryColors: z.array(z.string()).optional(),
  tagline: z.string().optional(),
});

export type BrandProfileProps = z.infer<typeof brandProfileSchema>;

export function BrandProfileCard({
  brandName,
  voice,
  tone,
  ctaStyle,
  emojiUsage,
  primaryColors,
  secondaryColors,
  tagline,
}: BrandProfileProps) {
  const safePrimaryColors = primaryColors ?? [];
  const safeSecondaryColors = secondaryColors ?? [];
  const safeBrandName = brandName ?? "Brand profile";
  const safeVoice = voice ?? "—";
  const safeTone = tone ?? "—";
  const safeCtaStyle = ctaStyle ?? "—";
  const safeEmojiUsage = emojiUsage ?? "—";

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            {safeBrandName}
          </h3>
          {tagline ? (
            <p className="mt-1 text-sm text-gray-600">{tagline}</p>
          ) : null}
        </div>
        <div className="text-xs text-gray-500">Brand Profile</div>
      </div>

      <div className="mt-4 grid gap-3 text-sm text-gray-700 md:grid-cols-2">
        <div>
          <div className="font-medium text-gray-900">Voice</div>
          <div>{safeVoice}</div>
        </div>
        <div>
          <div className="font-medium text-gray-900">Tone</div>
          <div>{safeTone}</div>
        </div>
        <div>
          <div className="font-medium text-gray-900">CTA Style</div>
          <div>{safeCtaStyle}</div>
        </div>
        <div>
          <div className="font-medium text-gray-900">Emoji Usage</div>
          <div>{safeEmojiUsage}</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="text-sm font-medium text-gray-900">Colors</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {safePrimaryColors.length === 0 ? (
            <span className="text-xs text-gray-500">No colors provided</span>
          ) : null}
          {safePrimaryColors.map((color) => (
            <span
              key={`primary-${color}`}
              className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-700"
            >
              {color}
            </span>
          ))}
          {safeSecondaryColors.map((color) => (
            <span
              key={`secondary-${color}`}
              className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-600"
            >
              {color}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
