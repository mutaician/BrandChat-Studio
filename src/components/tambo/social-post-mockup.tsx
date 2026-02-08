"use client";

import type { ReactNode } from "react";
import {
  Bookmark,
  Heart,
  MessageCircle,
  MessageSquare,
  Repeat2,
  Send,
  ThumbsUp,
} from "lucide-react";

type SocialPostMockupProps = {
  platform?: "instagram" | "linkedin";
  backgroundImageUrl?: string;
  headline?: string;
  subtitle?: string;
  ctaText?: string;
  caption?: string;
  hashtags?: string[];
  brandName?: string;
  primaryColor?: string;
  secondaryColor?: string;
  headlineSlot?: ReactNode;
  subtitleSlot?: ReactNode;
  ctaSlot?: ReactNode;
  captionSlot?: ReactNode;
  hashtagsSlot?: ReactNode;
};

/**
 * Returns true only when a URL looks fully streamed (ends with a known
 * image extension).  During Tambo streaming, prop values arrive character
 * by character, so partial URLs like "/generated/social-1ea3" would
 * otherwise trigger 404 fetches.
 */
function isUrlReady(url?: string): boolean {
  if (!url) return false;
  return /\.(png|jpe?g|webp|gif|svg)$/i.test(url);
}

export function SocialPostMockup(props: SocialPostMockupProps) {
  const { platform } = props;
  if (platform === "linkedin") return <LinkedInMockup {...props} />;
  return <InstagramMockup {...props} />;
}

/* ─────────────────────────── Instagram ─────────────────────────── */

function InstagramMockup({
  backgroundImageUrl,
  headline,
  subtitle,
  ctaText,
  caption,
  hashtags,
  brandName,
  primaryColor = "#111827",
  secondaryColor = "#7FFFC3",
  headlineSlot,
  subtitleSlot,
  ctaSlot,
  captionSlot,
  hashtagsSlot,
}: SocialPostMockupProps) {
  const initial = (brandName ?? "B").charAt(0).toUpperCase();
  const handle = (brandName ?? "brand").toLowerCase().replace(/\s+/g, "_");

  return (
    <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-3 py-2.5">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: primaryColor }}
        >
          {initial}
        </div>
        <span className="text-sm font-semibold text-gray-900">{handle}</span>
        <span className="ml-auto text-[10px] font-medium uppercase tracking-wider text-gray-400">
          Instagram
        </span>
      </div>

      {/* ── Image area — square ── */}
      <div
        className="relative aspect-square overflow-hidden"
        style={{ backgroundColor: primaryColor }}
      >
        {isUrlReady(backgroundImageUrl) ? (
          <img
            src={backgroundImageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 animate-pulse"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 50%, ${secondaryColor}44 100%)`,
            }}
          />
        )}

        {/* gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

        {/* content at bottom */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-6 pt-16 text-center">
          {headlineSlot ??
            (headline ? (
              <h2
                className="text-xl font-extrabold uppercase leading-tight tracking-wide text-white sm:text-2xl"
                style={{ textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}
              >
                {headline}
              </h2>
            ) : null)}

          {headlineSlot || headline ? (
            <div
              className="mt-3 h-0.5 w-12 rounded-full"
              style={{ backgroundColor: secondaryColor }}
            />
          ) : null}

          {subtitleSlot ??
            (subtitle ? (
              <p className="mt-2 text-sm font-medium text-white/90">
                {subtitle}
              </p>
            ) : null)}

          {ctaSlot ??
            (ctaText ? (
              <span
                className="mt-4 inline-block rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wide"
                style={{ backgroundColor: secondaryColor, color: primaryColor }}
              >
                {ctaText}
              </span>
            ) : null)}
        </div>
      </div>

      {/* ── Action icons ── */}
      <div className="flex items-center gap-4 px-3 py-2.5">
        <Heart className="h-5 w-5 text-gray-900" />
        <MessageCircle className="h-5 w-5 text-gray-900" />
        <Send className="h-5 w-5 text-gray-900" />
        <Bookmark className="ml-auto h-5 w-5 text-gray-900" />
      </div>

      {/* ── Caption area ── */}
      <div className="px-3 pb-3">
        {captionSlot ??
          (caption ? (
            <p className="text-sm text-gray-800">
              <span className="font-semibold">{handle}</span> {caption}
            </p>
          ) : null)}
        {hashtagsSlot ??
          (hashtags && hashtags.length > 0 ? (
            <p className="mt-1 text-sm text-blue-500">
              {hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}
            </p>
          ) : null)}
      </div>
    </div>
  );
}

/* ─────────────────────────── LinkedIn ──────────────────────────── */

function LinkedInMockup({
  backgroundImageUrl,
  headline,
  subtitle,
  ctaText,
  caption,
  hashtags,
  brandName,
  primaryColor = "#111827",
  secondaryColor = "#7FFFC3",
  headlineSlot,
  subtitleSlot,
  ctaSlot,
  captionSlot,
  hashtagsSlot,
}: SocialPostMockupProps) {
  const initial = (brandName ?? "B").charAt(0).toUpperCase();
  const safeBrandName = brandName ?? "Brand";

  return (
    <div className="w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-bold text-white"
          style={{ backgroundColor: primaryColor }}
        >
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold text-gray-900">
            {safeBrandName}
          </div>
          <div className="text-xs text-gray-500">Company &middot; 1d</div>
        </div>
        <span className="shrink-0 text-[10px] font-medium uppercase tracking-wider text-gray-400">
          LinkedIn
        </span>
      </div>

      {/* ── Caption (LinkedIn shows text above image) ── */}
      <div className="px-4 pb-3">
        {captionSlot ??
          (caption ? (
            <p className="text-sm leading-relaxed text-gray-800">{caption}</p>
          ) : null)}
        {hashtagsSlot ??
          (hashtags && hashtags.length > 0 ? (
            <p className="mt-1.5 text-sm text-blue-600">
              {hashtags.map((h) => `#${h.replace(/^#/, "")}`).join(" ")}
            </p>
          ) : null)}
      </div>

      {/* ── Image area — landscape ~1.91:1 ── */}
      <div
        className="relative aspect-[1.91/1] overflow-hidden"
        style={{ backgroundColor: primaryColor }}
      >
        {isUrlReady(backgroundImageUrl) ? (
          <img
            src={backgroundImageUrl}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 animate-pulse"
            style={{
              background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 50%, ${secondaryColor}44 100%)`,
            }}
          />
        )}

        {/* gradient overlay from left */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />

        {/* content on the left */}
        <div className="absolute inset-y-0 left-0 flex w-3/5 flex-col justify-center px-6 sm:w-2/3">
          {headlineSlot ??
            (headline ? (
              <h2
                className="text-lg font-extrabold uppercase leading-tight tracking-wide text-white sm:text-xl"
                style={{ textShadow: "0 2px 12px rgba(0,0,0,0.6)" }}
              >
                {headline}
              </h2>
            ) : null)}

          {headlineSlot || headline ? (
            <div
              className="mt-2.5 h-0.5 w-10 rounded-full"
              style={{ backgroundColor: secondaryColor }}
            />
          ) : null}

          {subtitleSlot ??
            (subtitle ? (
              <p className="mt-2 text-xs font-medium text-white/90 sm:text-sm">
                {subtitle}
              </p>
            ) : null)}

          {ctaSlot ??
            (ctaText ? (
              <span
                className="mt-3 inline-block w-fit rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide"
                style={{ backgroundColor: secondaryColor, color: primaryColor }}
              >
                {ctaText}
              </span>
            ) : null)}
        </div>
      </div>

      {/* ── Action bar ── */}
      <div className="flex items-center gap-1 border-t border-gray-100 px-2 py-1.5">
        {(
          [
            { icon: ThumbsUp, label: "Like" },
            { icon: MessageSquare, label: "Comment" },
            { icon: Repeat2, label: "Repost" },
            { icon: Send, label: "Send" },
          ] as const
        ).map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-gray-500"
          >
            <Icon className="h-4 w-4" />
            <span className="hidden sm:inline">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
