import { generateSocialImage } from "./image-generator";
import { loadBrandProfile } from "./brand-profile";

/**
 * generateBrandedPost
 *
 * Tambo tool that loads a saved brand profile, builds image prompts,
 * and generates background images for each requested platform via
 * gpt-image-1.5.  Returns the image URLs + brand styling data so the
 * AI can compose creative text and render a PostPreviewCard.
 */
export async function generateBrandedPost(params: {
  intent: string;
  brandName: string;
  platforms: ("instagram" | "linkedin")[];
}): Promise<{
  instagramImageUrl?: string;
  linkedinImageUrl?: string;
  brandName: string;
  primaryColor: string;
  secondaryColor: string;
  voice: string;
  tone: string;
  tagline?: string;
}> {
  /* ── 1. Load brand profile ───────────────────────────────────── */
  const profile = await loadBrandProfile({ brandName: params.brandName });

  const brandName = profile?.brandName ?? params.brandName;
  const primaryColor = profile?.primaryColors?.[0] ?? "#111827";
  const secondaryColor =
    profile?.secondaryColors?.[0] ??
    profile?.primaryColors?.[1] ??
    "#7FFFC3";
  const voice = profile?.voice ?? "Bold and confident";
  const tone = profile?.tone ?? "Energetic, professional";
  const tagline = profile?.tagline;

  /* ── 2. Generate background images in parallel ───────────────── */
  const imagePromises = params.platforms.map(async (platform) => {
    const size: "1024x1024" | "1536x1024" =
      platform === "instagram" ? "1024x1024" : "1536x1024";

    const prompt = [
      `Abstract, atmospheric background for a ${platform} social media post.`,
      `Theme: ${params.intent}.`,
      `Style: modern, bold, visually striking, high-end marketing aesthetic.`,
      `Color palette: dominant use of ${primaryColor} (dark base) with ${secondaryColor} (vibrant accent) highlights and gradients.`,
      `Mood: ${tone.toLowerCase()}.`,
      `CRITICAL: Do NOT include any text, words, letters, numbers, or logos in the image.`,
      `Pure visual atmosphere only.`,
    ].join(" ");

    try {
      const result = await generateSocialImage({ prompt, size });
      return { platform, imageUrl: result.imageUrl };
    } catch (error) {
      console.error(`Image generation failed for ${platform}:`, error);
      return { platform, imageUrl: undefined };
    }
  });

  const images = await Promise.all(imagePromises);

  const instagramImage = images.find((i) => i.platform === "instagram");
  const linkedinImage = images.find((i) => i.platform === "linkedin");

  /* ── 3. Return structured data for the AI ────────────────────── */
  return {
    instagramImageUrl: instagramImage?.imageUrl,
    linkedinImageUrl: linkedinImage?.imageUrl,
    brandName,
    primaryColor,
    secondaryColor,
    voice,
    tone,
    tagline,
  };
}
