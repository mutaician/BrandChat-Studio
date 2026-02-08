"use client";

import { z } from "zod";
import { SocialPostMockup } from "./social-post-mockup";

/* ───────────────────────── Schema (flat) ────────────────────────── */

export const postPreviewCardSchema = z.object({
  brandName: z.string().optional().describe("Brand or company name"),
  primaryColor: z
    .string()
    .optional()
    .describe("Primary brand color as hex, e.g. #111827"),
  secondaryColor: z
    .string()
    .optional()
    .describe("Secondary accent color as hex, e.g. #7FFFC3"),

  // ── Instagram ──
  instagramImageUrl: z
    .string()
    .optional()
    .describe("URL of AI-generated background image for Instagram"),
  instagramHeadline: z
    .string()
    .optional()
    .describe("Bold headline overlaid on the Instagram image, under 8 words"),
  instagramSubtitle: z
    .string()
    .optional()
    .describe("Supporting subtitle for Instagram, under 15 words"),
  instagramCtaText: z
    .string()
    .optional()
    .describe("Instagram CTA button text, 2-4 words"),
  instagramCaption: z
    .string()
    .optional()
    .describe("Instagram caption text, punchy and engaging, emojis OK"),
  instagramHashtags: z
    .array(z.string())
    .optional()
    .describe("Instagram hashtags without the # symbol"),

  // ── LinkedIn ──
  linkedinImageUrl: z
    .string()
    .optional()
    .describe("URL of AI-generated background image for LinkedIn"),
  linkedinHeadline: z
    .string()
    .optional()
    .describe("Bold headline overlaid on the LinkedIn image, under 8 words"),
  linkedinSubtitle: z
    .string()
    .optional()
    .describe("Supporting subtitle for LinkedIn, under 15 words"),
  linkedinCtaText: z
    .string()
    .optional()
    .describe("LinkedIn CTA button text, 2-4 words"),
  linkedinCaption: z
    .string()
    .optional()
    .describe(
      "LinkedIn caption, professional and detailed, no emojis",
    ),
  linkedinHashtags: z
    .array(z.string())
    .optional()
    .describe("LinkedIn hashtags without the # symbol"),

  // ── Scores ──
  brandFitScore: z
    .number()
    .optional()
    .describe("Brand consistency score from 0 to 10"),
  clarityScore: z
    .number()
    .optional()
    .describe("Message clarity score from 0 to 10"),
  ctaScore: z
    .number()
    .optional()
    .describe("CTA effectiveness score from 0 to 10"),
  readabilityScore: z
    .number()
    .optional()
    .describe("Mobile readability score from 0 to 10"),

  // ── Meta ──
  iterationNumber: z
    .number()
    .optional()
    .describe("Version number starting from 1"),
});

export type PostPreviewCardProps = z.infer<typeof postPreviewCardSchema>;

/* ───────────────────────── Score bar ───────────────────────────── */

function ScoreItem({ label, score }: { label: string; score?: number }) {
  if (score === undefined || score === null) return null;

  const color =
    score >= 8
      ? "text-emerald-600"
      : score >= 5
        ? "text-amber-500"
        : "text-red-500";

  const bgColor =
    score >= 8
      ? "bg-emerald-500"
      : score >= 5
        ? "bg-amber-400"
        : "bg-red-400";

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-[10px] font-medium uppercase tracking-wider text-gray-500">
        {label}
      </span>
      <span className={`text-lg font-bold ${color}`}>{score}</span>
      <div className="h-1 w-full max-w-[48px] rounded-full bg-gray-200">
        <div
          className={`h-full rounded-full transition-all duration-500 ${bgColor}`}
          style={{ width: `${Math.min(score, 10) * 10}%` }}
        />
      </div>
    </div>
  );
}

/* ───────────────────── PostPreviewCard ─────────────────────────── */

export function PostPreviewCard({
  brandName,
  primaryColor,
  secondaryColor,
  instagramImageUrl,
  instagramHeadline,
  instagramSubtitle,
  instagramCtaText,
  instagramCaption,
  instagramHashtags,
  linkedinImageUrl,
  linkedinHeadline,
  linkedinSubtitle,
  linkedinCtaText,
  linkedinCaption,
  linkedinHashtags,
  brandFitScore,
  clarityScore,
  ctaScore,
  readabilityScore,
  iterationNumber,
}: PostPreviewCardProps) {
  const scores = [brandFitScore, clarityScore, ctaScore, readabilityScore];
  const hasScores = scores.some((s) => s !== undefined && s !== null);

  const hasInstagram =
    instagramHeadline || instagramCaption || instagramImageUrl;
  const hasLinkedin =
    linkedinHeadline || linkedinCaption || linkedinImageUrl;
  const hasContent = hasInstagram || hasLinkedin;
  const platformCount = [hasInstagram, hasLinkedin].filter(Boolean).length;

  return (
    <div className="w-full space-y-4">
      {/* ── Header with iteration badge ── */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-500">Post Preview</h3>
        {iterationNumber !== undefined && iterationNumber !== null && (
          <span className="rounded-full bg-gray-900 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
            v{iterationNumber}
          </span>
        )}
      </div>

      {/* ── Platform mockups ── */}
      {hasContent ? (
        <div
          className={`grid gap-4 ${platformCount > 1 ? "md:grid-cols-2" : "mx-auto max-w-md"}`}
        >
          {hasInstagram && (
            <SocialPostMockup
              platform="instagram"
              backgroundImageUrl={instagramImageUrl}
              headline={instagramHeadline}
              subtitle={instagramSubtitle}
              ctaText={instagramCtaText}
              caption={instagramCaption}
              hashtags={instagramHashtags}
              brandName={brandName}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
            />
          )}
          {hasLinkedin && (
            <SocialPostMockup
              platform="linkedin"
              backgroundImageUrl={linkedinImageUrl}
              headline={linkedinHeadline}
              subtitle={linkedinSubtitle}
              ctaText={linkedinCtaText}
              caption={linkedinCaption}
              hashtags={linkedinHashtags}
              brandName={brandName}
              primaryColor={primaryColor}
              secondaryColor={secondaryColor}
            />
          )}
        </div>
      ) : (
        <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50">
          <div className="text-center">
            <div className="text-sm text-gray-400">
              Generating post previews&hellip;
            </div>
            <div className="mx-auto mt-2 h-1 w-32 overflow-hidden rounded-full bg-gray-200">
              <div className="h-full w-1/3 animate-pulse rounded-full bg-gray-400" />
            </div>
          </div>
        </div>
      )}

      {/* ── Score bar ── */}
      {hasScores && (
        <div className="rounded-lg border border-gray-100 bg-gray-50/50 px-4 py-3">
          <div className="grid grid-cols-4 gap-4">
            <ScoreItem label="Brand Fit" score={brandFitScore} />
            <ScoreItem label="Clarity" score={clarityScore} />
            <ScoreItem label="CTA" score={ctaScore} />
            <ScoreItem label="Readability" score={readabilityScore} />
          </div>
        </div>
      )}
    </div>
  );
}
