import { SocialPlatform } from "@/lib/social-platforms";

type BrandProfile = {
  brandName: string;
  voice: string;
  tone: string;
  ctaStyle: string;
  emojiUsage: string;
  primaryColors: string[];
  secondaryColors?: string[];
  tagline?: string;
};

type PlanItem = {
  id: string;
  intent: string;
  platform: SocialPlatform;
  date?: string;
  constraints?: string;
  assets?: string;
};

type PostVariation = {
  id: string;
  platform: SocialPlatform;
  caption: string;
  overlayText: string;
  imagePrompt: string;
  score?: number;
  reviewerNotes?: string;
};

function platformCaptionLimit(platform: SocialPlatform) {
  switch (platform) {
    case "x":
      return 260;
    case "tiktok":
      return 220;
    case "instagram":
      return 900;
    case "facebook":
      return 900;
    case "linkedin":
    default:
      return 1300;
  }
}

function clampText(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trim()}…`;
}

function buildBaseCaption(brand: BrandProfile, item: PlanItem) {
  const intro = `${brand.brandName}: ${item.intent}`;
  const tone = brand.tone ? `Tone: ${brand.tone}.` : "";
  const constraints = item.constraints ? `Constraints: ${item.constraints}.` : "";
  const cta = brand.ctaStyle ? `CTA: ${brand.ctaStyle}.` : "";
  const assets = item.assets ? `Include: ${item.assets}.` : "";
  return [intro, tone, constraints, assets, cta].filter(Boolean).join(" ");
}

function buildOverlayText(item: PlanItem) {
  const intent = item.intent.replace(/\.$/, "");
  return clampText(intent, 42);
}

function buildImagePrompt(brand: BrandProfile, item: PlanItem) {
  const colorHint = brand.primaryColors.join(", ");
  return `Social post background for ${brand.brandName}. ${item.intent}. Minimal, high contrast, with brand colors (${colorHint}).`;
}

export async function buildContentPlan(params: {
  title: string;
  intents: string[];
  platforms: SocialPlatform[];
  constraints?: string;
}): Promise<{ title: string; items: PlanItem[] }> {
  const items = params.intents.flatMap((intent, index) =>
    params.platforms.map((platform) => ({
      id: `${platform}-${index + 1}`,
      intent,
      platform,
      constraints: params.constraints,
    })),
  );

  return { title: params.title, items };
}

export async function generatePostVariations(params: {
  brandProfile: BrandProfile;
  planItem: PlanItem;
  count?: number;
}): Promise<{ title: string; variations: PostVariation[] }> {
  const count = Math.min(Math.max(params.count ?? 3, 2), 3);
  const baseCaption = buildBaseCaption(params.brandProfile, params.planItem);
  const limit = platformCaptionLimit(params.planItem.platform);

  const variations = Array.from({ length: count }).map((_, index) => {
    const variantPrefix =
      index === 0 ? "Core" : index === 1 ? "Bold" : "Community";
    const caption = clampText(
      `${variantPrefix}: ${baseCaption}`,
      limit,
    );

    return {
      id: `${params.planItem.platform}-${index + 1}`,
      platform: params.planItem.platform,
      caption,
      overlayText: buildOverlayText(params.planItem),
      imagePrompt: buildImagePrompt(params.brandProfile, params.planItem),
    };
  });

  return {
    title: `Post variations for ${params.planItem.platform}`,
    variations,
  };
}

export async function reviewAndImprovePost(params: {
  variations: PostVariation[];
  criteria?: string[];
}): Promise<{ variations: PostVariation[] }> {
  const criteria = params.criteria ?? [
    "brand fit",
    "clarity",
    "CTA strength",
    "readability",
  ];

  const variations = params.variations.map((variant) => {
    const length = variant.caption.length;
    const hasCta = /(?:sign up|register|join|learn more|apply|get started|RSVP)/i.test(
      variant.caption,
    );
    const clarityScore = length < 240 ? 3 : length < 500 ? 2 : 1;
    const ctaScore = hasCta ? 3 : 1;
    const readabilityScore = variant.overlayText.length < 50 ? 2 : 1;
    const brandScore = 2;
    const total = Math.min(10, clarityScore + ctaScore + readabilityScore + brandScore);

    const notes = [
      `Criteria: ${criteria.join(", ")}`,
      `Length: ${length} chars`,
      hasCta ? "CTA present" : "CTA missing",
      variant.overlayText.length < 50
        ? "Overlay text concise"
        : "Overlay text too long",
    ].join(" · ");

    return {
      ...variant,
      score: total,
      reviewerNotes: notes,
    };
  });

  return { variations };
}
