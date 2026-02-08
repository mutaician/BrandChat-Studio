import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "brand-profiles.json");
const FIRECRAWL_ENDPOINT = "https://api.firecrawl.dev/v2/scrape";

function normalizeBrandKey(brandName: string) {
  return brandName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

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
  platformGuidance?: {
    instagram?: string;
    linkedin?: string;
  };
};

type FirecrawlBranding = {
  colors?: {
    primary?: string;
    secondary?: string;
    accent?: string;
    background?: string;
    textPrimary?: string;
    textSecondary?: string;
  };
};

type FirecrawlPayload = {
  success?: boolean;
  data?: {
    branding?: FirecrawlBranding;
    json?: Partial<BrandProfile>;
    links?: unknown;
    metadata?: { title?: string };
  };
  error?: string;
};

const PROFILE_JSON_SCHEMA = {
  type: "object",
  properties: {
    brandName: { type: "string" },
    voice: { type: "string" },
    tone: { type: "string" },
    ctaStyle: { type: "string" },
    emojiUsage: { type: "string" },
    tagline: { type: "string" },
    platformGuidance: {
      type: "object",
      properties: {
        instagram: { type: "string" },
        linkedin: { type: "string" },
      },
    },
  },
};

const PROFILE_PROMPT =
  "Extract a concise brand profile for social posts. " +
  "Return voice, tone, CTA style, emoji usage, a short tagline, and " +
  "platform guidance for Instagram and LinkedIn. Keep each field brief.";

async function readProfiles(): Promise<Record<string, BrandProfile>> {
  try {
    const raw = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(raw) as Record<string, BrandProfile>;
  } catch {
    return {};
  }
}

async function writeProfiles(profiles: Record<string, BrandProfile>) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(profiles, null, 2));
}

function inferFromBrief(params: {
  brandName?: string;
  brief?: string;
  sources?: string[];
}): BrandProfile {
  const brief = params.brief ?? "";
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
    tagline: brief ? brief.slice(0, 120) : undefined,
    sources: params.sources,
  };
}

function normalizeLinks(links: unknown): string[] {
  if (!Array.isArray(links)) return [];
  return links
    .map((link) => {
      if (typeof link === "string") return link;
      if (link && typeof link === "object") {
        const record = link as { url?: string; href?: string };
        return record.url ?? record.href ?? "";
      }
      return "";
    })
    .filter(Boolean);
}

function pickExtraLinks(baseUrl: string, links: string[]): string[] {
  const keywords = /(about|company|team|careers|jobs|blog|news|press|story|values)/i;
  let baseHost: string | null = null;
  try {
    baseHost = new URL(baseUrl).host;
  } catch {
    baseHost = null;
  }
  return links
    .filter((link) => {
      if (!keywords.test(link)) return false;
      if (!baseHost) return true;
      try {
        return new URL(link).host === baseHost;
      } catch {
        return false;
      }
    })
    .slice(0, 3);
}

function mergeProfiles(
  base: BrandProfile,
  patch?: Partial<BrandProfile>,
): BrandProfile {
  if (!patch) return base;
  return {
    ...base,
    brandName: patch.brandName ?? base.brandName,
    voice: patch.voice ?? base.voice,
    tone: patch.tone ?? base.tone,
    ctaStyle: patch.ctaStyle ?? base.ctaStyle,
    emojiUsage: patch.emojiUsage ?? base.emojiUsage,
    tagline: patch.tagline ?? base.tagline,
    platformGuidance: {
      instagram:
        patch.platformGuidance?.instagram ?? base.platformGuidance?.instagram,
      linkedin:
        patch.platformGuidance?.linkedin ?? base.platformGuidance?.linkedin,
    },
  };
}

function applyBrandingColors(params: {
  profile: BrandProfile;
  branding?: FirecrawlBranding;
  fallback?: Partial<BrandProfile>;
}): BrandProfile {
  const colors = params.branding?.colors;
  const primaryColors =
    colors?.primary || colors?.accent
      ? [colors?.primary, colors?.accent].filter(
          (color): color is string => Boolean(color),
        )
      : params.fallback?.primaryColors ?? params.profile.primaryColors;
  const secondaryColors =
    colors?.secondary || colors?.textPrimary
      ? [colors?.secondary, colors?.textPrimary].filter(
          (color): color is string => Boolean(color),
        )
      : params.fallback?.secondaryColors ?? params.profile.secondaryColors;

  return {
    ...params.profile,
    primaryColors,
    secondaryColors,
  };
}

async function firecrawlScrape(url: string, apiKey: string) {
  const response = await fetch(FIRECRAWL_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      formats: [
        "branding",
        "links",
        {
          type: "json",
          schema: PROFILE_JSON_SCHEMA,
          prompt: PROFILE_PROMPT,
        },
      ],
      onlyMainContent: true,
      maxAge: 0,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Firecrawl scrape failed (${response.status}): ${errorText}`);
  }

  const payload = (await response.json()) as FirecrawlPayload;
  return payload.data ?? {};
}

async function firecrawlJsonOnly(url: string, apiKey: string) {
  const response = await fetch(FIRECRAWL_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url,
      formats: [
        {
          type: "json",
          schema: PROFILE_JSON_SCHEMA,
          prompt: PROFILE_PROMPT,
        },
      ],
      onlyMainContent: true,
      maxAge: 0,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Firecrawl scrape failed (${response.status}): ${errorText}`);
  }

  const payload = (await response.json()) as FirecrawlPayload;
  return payload.data?.json ?? {};
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      brandName?: string;
      brief?: string;
      urls?: string[];
      refresh?: boolean;
    };

    const brandKey = body.brandName
      ? normalizeBrandKey(body.brandName)
      : undefined;
    const urls = body.urls?.filter(Boolean) ?? [];

    if (!brandKey && urls.length === 0 && !body.brief) {
      return NextResponse.json(
        { error: "Provide brandName, urls, or brief to infer a profile." },
        { status: 400 },
      );
    }

    if (brandKey && !body.refresh) {
      const profiles = await readProfiles();
      const cached = profiles[brandKey];
      if (cached) {
        return NextResponse.json({ profile: cached, cached: true });
      }
    }

    if (urls.length === 0 || !process.env.FIRECRAWL_API_KEY) {
      const fallback = inferFromBrief({
        brandName: body.brandName,
        brief: body.brief,
        sources: urls,
      });
    if (brandKey) {
      const profiles = await readProfiles();
      profiles[brandKey] = fallback;
      await writeProfiles(profiles);
    }
      return NextResponse.json({ profile: fallback, cached: false });
    }

    const apiKey = process.env.FIRECRAWL_API_KEY;
    const primaryUrl = urls[0];
    const primaryData = await firecrawlScrape(primaryUrl, apiKey);
    const links = normalizeLinks(primaryData.links);
    const extraUrls = pickExtraLinks(primaryUrl, links);

    let profile = inferFromBrief({
      brandName: body.brandName,
      brief: body.brief,
      sources: [primaryUrl, ...extraUrls],
    });
    profile = mergeProfiles(profile, primaryData.json);

    for (const extraUrl of extraUrls) {
      try {
        const jsonPatch = await firecrawlJsonOnly(extraUrl, apiKey);
        profile = mergeProfiles(profile, jsonPatch);
      } catch {
        continue;
      }
    }

    const branded = applyBrandingColors({
      profile,
      branding: primaryData.branding,
      fallback: primaryData.json,
    });

    const finalProfile: BrandProfile = {
      ...branded,
      brandName:
        branded.brandName ||
        body.brandName ||
        primaryData.json?.brandName ||
        primaryData.metadata?.title ||
        "Brand",
      sources: [primaryUrl, ...extraUrls],
    };

    const resolvedKey = brandKey
      ? brandKey
      : normalizeBrandKey(finalProfile.brandName);
    if (resolvedKey) {
      const profiles = await readProfiles();
      profiles[resolvedKey] = finalProfile;
      await writeProfiles(profiles);
    }

    return NextResponse.json({ profile: finalProfile, cached: false });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
