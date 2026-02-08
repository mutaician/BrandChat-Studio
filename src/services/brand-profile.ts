type BrandProfile = {
  brandName: string;
  voice: string;
  tone: string;
  ctaStyle: string;
  emojiUsage: string;
  primaryColors: string[];
  secondaryColors?: string[];
  tagline?: string;
  sources?: string[];
};

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

async function fetchUrlText(url: string) {
  const response = await fetch(url);
  const contentType = response.headers.get("content-type") ?? "";
  const body = await response.text();
  return contentType.includes("text/html") ? stripHtml(body) : body;
}

export async function inferBrandProfile(params: {
  brandName?: string;
  brief?: string;
  urls?: string[];
}): Promise<BrandProfile> {
  const urls = params.urls?.filter(Boolean) ?? [];
  const fetched = await Promise.all(
    urls.map(async (url) => ({ url, text: await fetchUrlText(url) })),
  );

  const sourceText = [
    params.brief ? `Brief: ${params.brief}` : "",
    ...fetched.map((item) => `Source (${item.url}): ${item.text}`),
  ]
    .filter(Boolean)
    .join("\n\n");

  if (!sourceText) {
    throw new Error("Provide a brief or URLs to infer a brand profile.");
  }

  const brief = params.brief ?? sourceText;
  const lowerBrief = brief.toLowerCase();
  const tone =
    lowerBrief.includes("playful")
      ? "Playful"
      : lowerBrief.includes("formal")
        ? "Formal"
        : lowerBrief.includes("bold")
          ? "Bold"
          : "Professional";

  const voice =
    lowerBrief.includes("community") || lowerBrief.includes("friendly")
      ? "Friendly and community-driven"
      : "Clear and confident";

  const ctaStyle =
    lowerBrief.includes("urgent") || lowerBrief.includes("deadline")
      ? "Time-bound and action oriented"
      : "Direct and action oriented";

  const emojiUsage =
    lowerBrief.includes("emoji") || lowerBrief.includes("fun")
      ? "Light, sparing emojis"
      : "Minimal emoji usage";

  return {
    brandName: params.brandName ?? "Brand",
    voice,
    tone,
    ctaStyle,
    emojiUsage,
    primaryColors: ["#111827"],
    secondaryColors: ["#E5E7EB"],
    tagline: params.brief ? params.brief.slice(0, 120) : undefined,
    sources: urls,
  };
}

export async function saveBrandProfile(params: {
  brandName: string;
  profile: BrandProfile;
}): Promise<{ saved: boolean }> {
  const response = await fetch("/api/brand-profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      brandName: params.brandName,
      profile: params.profile,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Save brand profile failed: ${errorText}`);
  }

  const data = (await response.json()) as { saved: boolean };
  return data;
}

export async function loadBrandProfile(params: {
  brandName: string;
}): Promise<BrandProfile | null> {
  const response = await fetch(
    `/api/brand-profile?brandName=${encodeURIComponent(params.brandName)}`,
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Load brand profile failed: ${errorText}`);
  }

  const data = (await response.json()) as { profile: BrandProfile | null };
  return data.profile;
}
