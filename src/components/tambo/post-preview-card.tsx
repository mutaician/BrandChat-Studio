"use client";

import { rescoreBrandedPost } from "../../services/post-rescore";
import { useTamboComponentState, withInteractable } from "@tambo-ai/react";
import { useEffect, useMemo, useRef, useState } from "react";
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

function ScoreItem({
  label,
  score,
  isPending,
}: {
  label: string;
  score?: number;
  isPending?: boolean;
}) {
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
    <div
      className={`flex flex-col items-center gap-1 ${isPending ? "animate-pulse opacity-70" : ""}`}
    >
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

type EditableTextProps = {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  onCommit: (value: string) => void;
  className?: string;
  placeholderClassName?: string;
  multiline?: boolean;
  isPending?: boolean;
  onFocusChange?: (isFocused: boolean) => void;
};

function EditableText({
  value,
  placeholder,
  onChange,
  onCommit,
  className,
  placeholderClassName,
  multiline = false,
  isPending = false,
  onFocusChange,
}: EditableTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!ref.current || isFocused) return;
    if (ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value, isFocused]);

  const commit = () => {
    const next = ref.current?.textContent ?? "";
    onCommit(next.trim());
  };

  return (
    <span className="relative inline-block w-full">
      {!value && !isFocused ? (
        <span
          className={`pointer-events-none absolute inset-0 ${
            placeholderClassName ?? "text-white/60"
          }`}
        >
          {placeholder}
        </span>
      ) : null}
      <span
        ref={ref}
        role="textbox"
        aria-label={placeholder}
        contentEditable
        suppressContentEditableWarning
        onInput={() => onChange(ref.current?.textContent ?? "")}
        onFocus={() => {
          setIsFocused(true);
          onFocusChange?.(true);
        }}
        onBlur={() => {
          setIsFocused(false);
          onFocusChange?.(false);
          commit();
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            if (!multiline || !event.shiftKey) {
              event.preventDefault();
              commit();
              ref.current?.blur();
            }
          }
        }}
        className={`outline-none ${multiline ? "whitespace-pre-wrap" : ""} ${
          isPending ? "animate-pulse opacity-80" : ""
        } ${className ?? ""}`}
      />
    </span>
  );
}

function formatHashtagLine(hashtags: string[]) {
  if (!hashtags || hashtags.length === 0) return "";
  return hashtags.map((tag) => `#${tag.replace(/^#/, "")}`).join(" ");
}

function parseHashtagLine(raw: string): string[] {
  if (!raw) return [];
  return raw
    .split(/\s+/)
    .map((tag) => tag.trim())
    .filter(Boolean)
    .map((tag) => tag.replace(/^#/, ""))
    .filter(Boolean);
}

/* ───────────────────── PostPreviewCard ─────────────────────────── */

export function PostPreviewCard(props: PostPreviewCardProps) {
  const {
    brandName,
    primaryColor,
    secondaryColor,
    instagramImageUrl,
    linkedinImageUrl,
    iterationNumber,
  } = props;

  const instagramHashtagsProp = useMemo(
    () => props.instagramHashtags ?? [],
    [props.instagramHashtags],
  );
  const linkedinHashtagsProp = useMemo(
    () => props.linkedinHashtags ?? [],
    [props.linkedinHashtags],
  );

  const [instagramHeadline, setInstagramHeadline] =
    useTamboComponentState<string>(
    "instagramHeadline",
    props.instagramHeadline ?? "",
    props.instagramHeadline ?? "",
  );
  const [instagramSubtitle, setInstagramSubtitle] =
    useTamboComponentState<string>(
    "instagramSubtitle",
    props.instagramSubtitle ?? "",
    props.instagramSubtitle ?? "",
  );
  const [instagramCtaText, setInstagramCtaText] =
    useTamboComponentState<string>(
    "instagramCtaText",
    props.instagramCtaText ?? "",
    props.instagramCtaText ?? "",
  );
  const [instagramCaption, setInstagramCaption] =
    useTamboComponentState<string>(
    "instagramCaption",
    props.instagramCaption ?? "",
    props.instagramCaption ?? "",
  );
  const [instagramHashtags, setInstagramHashtags] =
    useTamboComponentState<string[]>(
    "instagramHashtags",
      instagramHashtagsProp,
      instagramHashtagsProp,
  );

  const [linkedinHeadline, setLinkedinHeadline] =
    useTamboComponentState<string>(
    "linkedinHeadline",
    props.linkedinHeadline ?? "",
    props.linkedinHeadline ?? "",
  );
  const [linkedinSubtitle, setLinkedinSubtitle] =
    useTamboComponentState<string>(
    "linkedinSubtitle",
    props.linkedinSubtitle ?? "",
    props.linkedinSubtitle ?? "",
  );
  const [linkedinCtaText, setLinkedinCtaText] =
    useTamboComponentState<string>(
    "linkedinCtaText",
    props.linkedinCtaText ?? "",
    props.linkedinCtaText ?? "",
  );
  const [linkedinCaption, setLinkedinCaption] =
    useTamboComponentState<string>(
    "linkedinCaption",
    props.linkedinCaption ?? "",
    props.linkedinCaption ?? "",
  );
  const [linkedinHashtags, setLinkedinHashtags] =
    useTamboComponentState<string[]>(
    "linkedinHashtags",
      linkedinHashtagsProp,
      linkedinHashtagsProp,
  );

  const [brandFitScore, setBrandFitScore] = useTamboComponentState(
    "brandFitScore",
    props.brandFitScore,
    props.brandFitScore,
  );
  const [clarityScore, setClarityScore] = useTamboComponentState(
    "clarityScore",
    props.clarityScore,
    props.clarityScore,
  );
  const [ctaScore, setCtaScore] = useTamboComponentState(
    "ctaScore",
    props.ctaScore,
    props.ctaScore,
  );
  const [readabilityScore, setReadabilityScore] = useTamboComponentState(
    "readabilityScore",
    props.readabilityScore,
    props.readabilityScore,
  );

  const [isRescoring, setIsRescoring] = useState(false);
  const [rescoreError, setRescoreError] = useState<string | null>(null);
  const rescoreTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [instagramHashtagsDraft, setInstagramHashtagsDraft] = useState(
    formatHashtagLine(instagramHashtags ?? []),
  );
  const [linkedinHashtagsDraft, setLinkedinHashtagsDraft] = useState(
    formatHashtagLine(linkedinHashtags ?? []),
  );
  const [isEditingInstagramHashtags, setIsEditingInstagramHashtags] =
    useState(false);
  const [isEditingLinkedinHashtags, setIsEditingLinkedinHashtags] =
    useState(false);

  useEffect(() => {
    if (!isEditingInstagramHashtags) {
      setInstagramHashtagsDraft(formatHashtagLine(instagramHashtags ?? []));
    }
  }, [instagramHashtags, isEditingInstagramHashtags]);

  useEffect(() => {
    if (!isEditingLinkedinHashtags) {
      setLinkedinHashtagsDraft(formatHashtagLine(linkedinHashtags ?? []));
    }
  }, [linkedinHashtags, isEditingLinkedinHashtags]);

  useEffect(() => {
    return () => {
      if (rescoreTimeoutRef.current) {
        clearTimeout(rescoreTimeoutRef.current);
      }
    };
  }, []);

  const triggerRescore = async (_nextValue?: string) => {
    if (isRescoring) return;
    setIsRescoring(true);
    setRescoreError(null);

    if (rescoreTimeoutRef.current) {
      clearTimeout(rescoreTimeoutRef.current);
    }

    rescoreTimeoutRef.current = setTimeout(() => {
      setIsRescoring(false);
      setRescoreError("Re-score failed. Try again by blurring a field.");
    }, 12000);

    try {
      const result = await rescoreBrandedPost({
        brandName: brandName ?? "",
        primaryColor,
        secondaryColor,
        instagram: {
          headline: instagramHeadline,
          subtitle: instagramSubtitle,
          ctaText: instagramCtaText,
          caption: instagramCaption,
          hashtags: instagramHashtags ?? [],
        },
        linkedin: {
          headline: linkedinHeadline,
          subtitle: linkedinSubtitle,
          ctaText: linkedinCtaText,
          caption: linkedinCaption,
          hashtags: linkedinHashtags ?? [],
        },
      });

      if (result.instagramHeadline !== undefined) {
        setInstagramHeadline(result.instagramHeadline);
      }
      if (result.instagramSubtitle !== undefined) {
        setInstagramSubtitle(result.instagramSubtitle);
      }
      if (result.instagramCtaText !== undefined) {
        setInstagramCtaText(result.instagramCtaText);
      }
      if (result.instagramCaption !== undefined) {
        setInstagramCaption(result.instagramCaption);
      }
      if (result.instagramHashtags !== undefined) {
        setInstagramHashtags(result.instagramHashtags);
      }
      if (result.linkedinHeadline !== undefined) {
        setLinkedinHeadline(result.linkedinHeadline);
      }
      if (result.linkedinSubtitle !== undefined) {
        setLinkedinSubtitle(result.linkedinSubtitle);
      }
      if (result.linkedinCtaText !== undefined) {
        setLinkedinCtaText(result.linkedinCtaText);
      }
      if (result.linkedinCaption !== undefined) {
        setLinkedinCaption(result.linkedinCaption);
      }
      if (result.linkedinHashtags !== undefined) {
        setLinkedinHashtags(result.linkedinHashtags);
      }
      if (result.brandFitScore !== undefined) {
        setBrandFitScore(result.brandFitScore);
      }
      if (result.clarityScore !== undefined) {
        setClarityScore(result.clarityScore);
      }
      if (result.ctaScore !== undefined) {
        setCtaScore(result.ctaScore);
      }
      if (result.readabilityScore !== undefined) {
        setReadabilityScore(result.readabilityScore);
      }

      setIsRescoring(false);
      if (rescoreTimeoutRef.current) {
        clearTimeout(rescoreTimeoutRef.current);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      setRescoreError(message);
      setIsRescoring(false);
      if (rescoreTimeoutRef.current) {
        clearTimeout(rescoreTimeoutRef.current);
      }
    }
  };

  const scores = [brandFitScore, clarityScore, ctaScore, readabilityScore];
  const hasScores = scores.some((s) => s !== undefined && s !== null);

  const hasInstagram =
    Boolean(instagramHeadline) ||
    Boolean(instagramCaption) ||
    Boolean(instagramImageUrl);
  const hasLinkedin =
    Boolean(linkedinHeadline) ||
    Boolean(linkedinCaption) ||
    Boolean(linkedinImageUrl);
  const hasContent = hasInstagram || hasLinkedin;
  const platformCount = [hasInstagram, hasLinkedin].filter(Boolean).length;

  const instagramCaptionSlot = useMemo(() => {
    const handle = (brandName ?? "brand").toLowerCase().replace(/\s+/g, "_");
    return (
      <p className="text-sm text-gray-800">
        <span className="font-semibold">{handle}</span>{" "}
        <EditableText
          value={instagramCaption ?? ""}
          placeholder="Edit caption..."
          onChange={setInstagramCaption}
          onCommit={() => undefined}
          className="text-gray-800"
          placeholderClassName="text-gray-500"
          multiline
          isPending={isRescoring}
        />
      </p>
    );
  }, [
    brandName,
    instagramCaption,
    isRescoring,
    setInstagramCaption,
    triggerRescore,
  ]);

  const linkedinCaptionSlot = useMemo(() => {
    return (
      <EditableText
        value={linkedinCaption ?? ""}
        placeholder="Edit caption..."
        onChange={setLinkedinCaption}
        onCommit={() => undefined}
        className="text-sm leading-relaxed text-gray-800"
        placeholderClassName="text-gray-400"
        multiline
        isPending={isRescoring}
      />
    );
  }, [linkedinCaption, isRescoring, setLinkedinCaption, triggerRescore]);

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
              headlineSlot={
                <EditableText
                  value={instagramHeadline ?? ""}
                  placeholder="Edit headline..."
                  onChange={setInstagramHeadline}
                  onCommit={() => undefined}
                  className="text-xl font-extrabold uppercase leading-tight tracking-wide text-white sm:text-2xl"
                  placeholderClassName="text-white/60"
                  isPending={isRescoring}
                />
              }
              subtitleSlot={
                <EditableText
                  value={instagramSubtitle ?? ""}
                  placeholder="Edit subtitle..."
                  onChange={setInstagramSubtitle}
                  onCommit={() => undefined}
                  className="mt-2 text-sm font-medium text-white/90"
                  placeholderClassName="text-white/60"
                  isPending={isRescoring}
                />
              }
              ctaSlot={
                <span
                  className={`mt-4 inline-block rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wide ${isRescoring ? "animate-pulse opacity-80" : ""}`}
                  style={{
                    backgroundColor: secondaryColor ?? "#7FFFC3",
                    color: primaryColor ?? "#111827",
                  }}
                >
                  <EditableText
                    value={instagramCtaText ?? ""}
                    placeholder="Edit CTA..."
                    onChange={setInstagramCtaText}
                    onCommit={() => undefined}
                    className="text-xs font-bold uppercase tracking-wide"
                    placeholderClassName="text-gray-700"
                    isPending={isRescoring}
                  />
                </span>
              }
              captionSlot={instagramCaptionSlot}
              hashtagsSlot={
                <EditableText
                  value={instagramHashtagsDraft}
                  placeholder="Edit hashtags..."
                  onChange={setInstagramHashtagsDraft}
                  onCommit={(value) => {
                    setInstagramHashtags(parseHashtagLine(value));
                  }}
                  onFocusChange={setIsEditingInstagramHashtags}
                  className="mt-1 text-sm text-blue-500"
                  placeholderClassName="text-blue-300"
                  isPending={isRescoring}
                />
              }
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
              headlineSlot={
                <EditableText
                  value={linkedinHeadline ?? ""}
                  placeholder="Edit headline..."
                  onChange={setLinkedinHeadline}
                  onCommit={() => undefined}
                  className="text-lg font-extrabold uppercase leading-tight tracking-wide text-white sm:text-xl"
                  placeholderClassName="text-white/60"
                  isPending={isRescoring}
                />
              }
              subtitleSlot={
                <EditableText
                  value={linkedinSubtitle ?? ""}
                  placeholder="Edit subtitle..."
                  onChange={setLinkedinSubtitle}
                  onCommit={() => undefined}
                  className="mt-2 text-xs font-medium text-white/90 sm:text-sm"
                  placeholderClassName="text-white/60"
                  isPending={isRescoring}
                />
              }
              ctaSlot={
                <span
                  className={`mt-3 inline-block w-fit rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide ${isRescoring ? "animate-pulse opacity-80" : ""}`}
                  style={{
                    backgroundColor: secondaryColor ?? "#7FFFC3",
                    color: primaryColor ?? "#111827",
                  }}
                >
                  <EditableText
                    value={linkedinCtaText ?? ""}
                    placeholder="Edit CTA..."
                    onChange={setLinkedinCtaText}
                    onCommit={() => undefined}
                    className="text-xs font-bold uppercase tracking-wide"
                    placeholderClassName="text-gray-700"
                    isPending={isRescoring}
                  />
                </span>
              }
              captionSlot={linkedinCaptionSlot}
              hashtagsSlot={
                <EditableText
                  value={linkedinHashtagsDraft}
                  placeholder="Edit hashtags..."
                  onChange={setLinkedinHashtagsDraft}
                  onCommit={(value) => {
                    setLinkedinHashtags(parseHashtagLine(value));
                  }}
                  onFocusChange={setIsEditingLinkedinHashtags}
                  className="mt-1.5 text-sm text-blue-600"
                  placeholderClassName="text-blue-400"
                  isPending={isRescoring}
                />
              }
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
            <ScoreItem
              label="Brand Fit"
              score={brandFitScore}
              isPending={isRescoring}
            />
            <ScoreItem
              label="Clarity"
              score={clarityScore}
              isPending={isRescoring}
            />
            <ScoreItem label="CTA" score={ctaScore} isPending={isRescoring} />
            <ScoreItem
              label="Readability"
              score={readabilityScore}
              isPending={isRescoring}
            />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              Edit text inline, then re-score when ready.
            </p>
            <button
              type="button"
              onClick={() => void triggerRescore()}
              disabled={isRescoring}
              className="rounded-full bg-gray-900 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white transition-opacity disabled:opacity-50"
            >
              Re-score
            </button>
          </div>
          {rescoreError ? (
            <p className="mt-2 text-xs text-red-500">{rescoreError}</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

export const InteractablePostPreviewCard = withInteractable(PostPreviewCard, {
  componentName: "PostPreviewCard",
  description:
    "Editable social post preview with Instagram and LinkedIn mockups, scores, and inline editing.",
  propsSchema: postPreviewCardSchema,
});
