"use client";

import { useMemo, useState } from "react";
import { z } from "zod";
import { useTamboComponentState, withInteractable } from "@tambo-ai/react";

import { platformSchema } from "@/lib/social-platforms";

export const postEditorSchema = z.object({
  platform: platformSchema.optional(),
  caption: z.string().optional(),
  overlayText: z.string().optional(),
  cta: z.string().optional(),
  imageUrl: z.string().url().optional(),
});

export type PostEditorProps = z.infer<typeof postEditorSchema>;

function buildShareLink(platform: PostEditorProps["platform"], text: string) {
  const encoded = encodeURIComponent(text);
  switch (platform) {
    case "x":
      return `https://x.com/intent/post?text=${encoded}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?quote=${encoded}`;
    case "linkedin":
      return `https://www.linkedin.com/shareArticle?mini=true&summary=${encoded}`;
    default:
      return null;
  }
}

function PostEditorBase({
  platform,
  caption,
  overlayText,
  cta,
  imageUrl,
}: PostEditorProps) {
  const safePlatform = platform ?? "linkedin";
  const [draftCaption, setDraftCaption] = useTamboComponentState(
    "draftCaption",
    caption ?? "",
    caption ?? "",
  );
  const [draftOverlay, setDraftOverlay] = useTamboComponentState(
    "draftOverlay",
    overlayText ?? "",
    overlayText ?? "",
  );
  const [draftCta, setDraftCta] = useTamboComponentState(
    "draftCta",
    cta ?? "",
    cta ?? "",
  );
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  const safeCaption = draftCaption ?? "";
  const shareLink = useMemo(
    () => buildShareLink(safePlatform, safeCaption),
    [safePlatform, safeCaption],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeCaption);
      setCopyStatus("Copied!");
      setTimeout(() => setCopyStatus(null), 1500);
    } catch {
      setCopyStatus("Copy failed");
      setTimeout(() => setCopyStatus(null), 1500);
    }
  };

  const shareNote =
    safePlatform === "instagram" || safePlatform === "tiktok"
      ? "No web prefill link. Copy caption + download image, then upload."
      : "Share link pre-fills text only. Upload the image manually.";

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-gray-900">Post Editor</h3>
        <span className="rounded-full bg-gray-900 px-2 py-1 text-xs uppercase tracking-wide text-white">
          {safePlatform}
        </span>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-gray-600">
            Caption
          </label>
          <textarea
            className="min-h-[120px] w-full rounded-md border border-gray-200 p-3 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
            value={draftCaption}
            onChange={(event) => setDraftCaption(event.currentTarget.value)}
          />

          <label className="block text-xs font-semibold text-gray-600">
            CTA
          </label>
          <input
            className="w-full rounded-md border border-gray-200 p-2 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
            value={draftCta}
            onChange={(event) => setDraftCta(event.currentTarget.value)}
            placeholder="Optional CTA"
          />
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-semibold text-gray-600">
            Overlay Text
          </label>
          <input
            className="w-full rounded-md border border-gray-200 p-2 text-sm text-gray-900 focus:border-gray-400 focus:outline-none"
            value={draftOverlay}
            onChange={(event) => setDraftOverlay(event.currentTarget.value)}
          />

          <div>
            <div className="text-xs font-semibold text-gray-600">
              Preview Image
            </div>
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Generated social post"
                className="mt-2 h-40 w-full rounded-md object-cover"
              />
            ) : (
              <div className="mt-2 flex h-40 items-center justify-center rounded-md border border-dashed border-gray-300 text-xs text-gray-500">
                No image yet
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          Copy caption
        </button>
        {imageUrl ? (
          <a
            href={imageUrl}
            download
            className="rounded-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            Download image
          </a>
        ) : null}
        {shareLink ? (
          <a
            href={shareLink}
            target="_blank"
            rel="noreferrer"
            className="rounded-md border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            Open share link
          </a>
        ) : (
          <span className="text-xs text-gray-500">
            Share link not available for this platform
          </span>
        )}
        <span className="text-xs text-gray-500">{shareNote}</span>
        {copyStatus ? (
          <span className="text-xs text-gray-500">{copyStatus}</span>
        ) : null}
      </div>
    </section>
  );
}

export const PostEditor = withInteractable(PostEditorBase, {
  componentName: "PostEditor",
  description:
    "Editable social post draft with caption, overlay text, CTA, and image preview.",
  propsSchema: postEditorSchema,
});
