import { NextResponse } from "next/server";

type PostRescoreInput = {
  brandName?: string;
  primaryColor?: string;
  secondaryColor?: string;
  instagram?: {
    headline?: string;
    subtitle?: string;
    ctaText?: string;
    caption?: string;
    hashtags?: string[];
  };
  linkedin?: {
    headline?: string;
    subtitle?: string;
    ctaText?: string;
    caption?: string;
    hashtags?: string[];
  };
};

type PostRescoreOutput = {
  instagramHeadline?: string;
  instagramSubtitle?: string;
  instagramCtaText?: string;
  instagramCaption?: string;
  instagramHashtags?: string[];
  linkedinHeadline?: string;
  linkedinSubtitle?: string;
  linkedinCtaText?: string;
  linkedinCaption?: string;
  linkedinHashtags?: string[];
  brandFitScore?: number;
  clarityScore?: number;
  ctaScore?: number;
  readabilityScore?: number;
};

const MODEL = "gpt-5.2";

function clampScore(value: unknown): number | undefined {
  if (typeof value !== "number" || Number.isNaN(value)) return undefined;
  return Math.max(0, Math.min(10, Math.round(value * 10) / 10));
}

function normalizeText(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeHashtags(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const cleaned = value
    .filter((tag) => typeof tag === "string")
    .map((tag) => tag.trim().replace(/^#/, ""))
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : [];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PostRescoreInput;

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not set" },
        { status: 500 },
      );
    }

    const instructions = [
      "You are a brand strategist and social copy editor.",
      "Re-score the post and adjust related fields to improve brand fit, clarity, CTA strength, and readability.",
      "Preserve user edits where possible. Make small, targeted adjustments.",
      "Return ONLY valid JSON with the fields listed in the output format.",
    ].join(" ");

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        reasoning: { effort: "none" },
        text: { verbosity: "low" },
        input: [
          {
            role: "developer",
            content: instructions,
          },
          {
            role: "user",
            content: JSON.stringify({
              brandName: body.brandName,
              primaryColor: body.primaryColor,
              secondaryColor: body.secondaryColor,
              instagram: body.instagram ?? {},
              linkedin: body.linkedin ?? {},
              outputFormat: {
                instagramHeadline: "string",
                instagramSubtitle: "string",
                instagramCtaText: "string",
                instagramCaption: "string",
                instagramHashtags: ["string"],
                linkedinHeadline: "string",
                linkedinSubtitle: "string",
                linkedinCtaText: "string",
                linkedinCaption: "string",
                linkedinHashtags: ["string"],
                brandFitScore: "number 0-10",
                clarityScore: "number 0-10",
                ctaScore: "number 0-10",
                readabilityScore: "number 0-10",
              },
            }),
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: errorText },
        { status: response.status },
      );
    }

    const data = (await response.json()) as {
      output?: {
        type?: string;
        content?: { type?: string; text?: string }[];
      }[];
    };
    const outputText = data.output
      ?.flatMap((item) => item.content ?? [])
      .filter((item) => item.type === "output_text")
      .map((item) => item.text ?? "")
      .join("")
      .trim();

    if (!outputText) {
      return NextResponse.json(
        { error: "No content returned from model" },
        { status: 502 },
      );
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(outputText) as Record<string, unknown>;
    } catch (error) {
      return NextResponse.json(
        { error: "Invalid JSON returned from model" },
        { status: 502 },
      );
    }

    const payload: PostRescoreOutput = {
      instagramHeadline: normalizeText(parsed.instagramHeadline),
      instagramSubtitle: normalizeText(parsed.instagramSubtitle),
      instagramCtaText: normalizeText(parsed.instagramCtaText),
      instagramCaption: normalizeText(parsed.instagramCaption),
      instagramHashtags: normalizeHashtags(parsed.instagramHashtags),
      linkedinHeadline: normalizeText(parsed.linkedinHeadline),
      linkedinSubtitle: normalizeText(parsed.linkedinSubtitle),
      linkedinCtaText: normalizeText(parsed.linkedinCtaText),
      linkedinCaption: normalizeText(parsed.linkedinCaption),
      linkedinHashtags: normalizeHashtags(parsed.linkedinHashtags),
      brandFitScore: clampScore(parsed.brandFitScore),
      clarityScore: clampScore(parsed.clarityScore),
      ctaScore: clampScore(parsed.ctaScore),
      readabilityScore: clampScore(parsed.readabilityScore),
    };

    return NextResponse.json(payload);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
