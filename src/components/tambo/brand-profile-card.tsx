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
  platformGuidance: z
    .object({
      instagram: z
        .string()
        .optional()
        .describe("Instagram tone and structure guidance"),
      linkedin: z
        .string()
        .optional()
        .describe("LinkedIn tone and structure guidance"),
    })
    .optional(),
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
  platformGuidance,
}: BrandProfileProps) {
  const safePrimaryColors = primaryColors ?? [];
  const safeSecondaryColors = secondaryColors ?? [];
  const safeBrandName = brandName ?? "Brand profile";
  const safeVoice = voice ?? "—";
  const safeTone = tone ?? "—";
  const safeCtaStyle = ctaStyle ?? "—";
  const safeEmojiUsage = emojiUsage ?? "—";
  const hasPlatformGuidance =
    Boolean(platformGuidance?.instagram) || Boolean(platformGuidance?.linkedin);

  return (
    <div className="rounded-2xl border border-indigo-100/60 bg-gradient-to-br from-indigo-50/60 via-white to-white p-6 shadow-sm backdrop-blur">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900">
            {safeBrandName}
          </h3>
          {tagline ? (
            <p className="mt-1 max-w-2xl text-sm text-slate-600">
              {tagline}
            </p>
          ) : null}
        </div>
        <div className="rounded-full border border-indigo-100 bg-white/70 px-3 py-1 text-xs font-medium text-indigo-700">
          Brand Profile
        </div>
      </div>

      <div className="mt-5 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
        <div className="rounded-lg border border-slate-200/60 bg-white/70 p-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Voice
          </div>
          <div className="mt-1 text-sm text-slate-800">{safeVoice}</div>
        </div>
        <div className="rounded-lg border border-slate-200/60 bg-white/70 p-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Tone
          </div>
          <div className="mt-1 text-sm text-slate-800">{safeTone}</div>
        </div>
        <div className="rounded-lg border border-slate-200/60 bg-white/70 p-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            CTA Style
          </div>
          <div className="mt-1 text-sm text-slate-800">{safeCtaStyle}</div>
        </div>
        <div className="rounded-lg border border-slate-200/60 bg-white/70 p-3">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Emoji Usage
          </div>
          <div className="mt-1 text-sm text-slate-800">{safeEmojiUsage}</div>
        </div>
      </div>

      {hasPlatformGuidance ? (
        <div className="mt-4 grid gap-3 text-sm text-slate-700 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200/60 bg-white/70 p-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Instagram Guidance
            </div>
            <div className="mt-1 text-sm text-slate-800">
              {platformGuidance?.instagram ?? "—"}
            </div>
          </div>
          <div className="rounded-lg border border-slate-200/60 bg-white/70 p-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              LinkedIn Guidance
            </div>
            <div className="mt-1 text-sm text-slate-800">
              {platformGuidance?.linkedin ?? "—"}
            </div>
          </div>
        </div>
      ) : null}

      <div className="mt-4">
        <div className="text-sm font-semibold text-slate-900">Colors</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {safePrimaryColors.length === 0 ? (
            <span className="text-xs text-slate-500">No colors provided</span>
          ) : null}
          {safePrimaryColors.map((color) => (
            <span
              key={`primary-${color}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs text-slate-700"
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-slate-200"
                style={{ backgroundColor: color }}
              />
              {color}
            </span>
          ))}
          {safeSecondaryColors.map((color) => (
            <span
              key={`secondary-${color}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600"
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-slate-200"
                style={{ backgroundColor: color }}
              />
              {color}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
