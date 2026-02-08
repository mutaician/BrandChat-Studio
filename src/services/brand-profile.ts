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

const CACHE_KEY = "brandProfileCache:v1";

function readCache(): Record<string, BrandProfile> {
  if (typeof window === "undefined") {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, BrandProfile>;
  } catch {
    return {};
  }
}

function writeCache(cache: Record<string, BrandProfile>) {
  if (typeof window === "undefined") {
    return;
  }
  window.localStorage.setItem(CACHE_KEY, JSON.stringify(cache, null, 2));
}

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
  seedExample?: boolean;
}): Promise<BrandProfile> {
  const urls = params.urls?.filter(Boolean) ?? [];
  const fetched = await Promise.all(
    urls.map(async (url) => ({ url, text: await fetchUrlText(url) })),
  );

  if (!params.brief && urls.length === 0 && params.seedExample) {
    return {
      brandName: params.brandName ?? "Hack-Nation",
      voice: "Bold, optimistic, founder-friendly",
      tone: "Energetic and community-driven",
      ctaStyle: "Short, action-oriented, with clear deadlines",
      emojiUsage: "Light, celebratory highlights only",
      primaryColors: ["#111827", "#7FFFC3"],
      secondaryColors: ["#FFE17F", "#F3F4F6"],
      tagline: "Build fast. Ship together.",
      sources: ["seed-example"],
    };
  }

  const sourceText = [
    params.brief ? `Brief: ${params.brief}` : "",
    ...fetched.map((item) => `Source (${item.url}): ${item.text}`),
  ]
    .filter(Boolean)
    .join("\n\n");

  return {
    brandName: params.brandName ?? "Unnamed brand",
    voice: "Clear, professional, brand-aligned",
    tone: "Confident and helpful",
    ctaStyle: "Direct with a single next step",
    emojiUsage: "Minimal, only for emphasis",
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
  const cache = readCache();
  cache[params.brandName.toLowerCase()] = params.profile;
  writeCache(cache);
  return { saved: true };
}

export async function loadBrandProfile(params: {
  brandName: string;
}): Promise<BrandProfile | null> {
  const cache = readCache();
  return cache[params.brandName.toLowerCase()] ?? null;
}
