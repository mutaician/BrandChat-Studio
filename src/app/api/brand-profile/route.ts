import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "brand-profiles.json");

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

export async function GET(request: Request) {
  const url = new URL(request.url);
  const brandName = url.searchParams.get("brandName");
  if (!brandName) {
    return NextResponse.json(
      { error: "Missing brandName" },
      { status: 400 },
    );
  }

  const profiles = await readProfiles();
  const profile = profiles[normalizeBrandKey(brandName)] ?? null;
  return NextResponse.json({ profile });
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      brandName?: string;
      profile?: BrandProfile;
    };

    if (!body.brandName || !body.profile) {
      return NextResponse.json(
        { error: "Missing brandName or profile" },
        { status: 400 },
      );
    }

    const profiles = await readProfiles();
    profiles[normalizeBrandKey(body.brandName)] = body.profile;
    await writeProfiles(profiles);

    return NextResponse.json({ saved: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
