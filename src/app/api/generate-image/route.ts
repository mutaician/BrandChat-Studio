import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import path from "node:path";

const GENERATED_DIR = path.join(process.cwd(), "public", "generated");

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      prompt?: string;
      size?: "1024x1024" | "1024x1536" | "1536x1024";
    };

    if (!body.prompt) {
      return NextResponse.json(
        { error: "Missing prompt" },
        { status: 400 },
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not set" },
        { status: 500 },
      );
    }

    const response = await fetch(
      "https://api.openai.com/v1/images/generations",
      {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
        body: JSON.stringify({
          model: "gpt-image-1.5",
          prompt: body.prompt,
          size: body.size ?? "1024x1024",
          quality: "medium",
          output_format: "png",
          n: 1,
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: errorText },
        { status: response.status },
      );
    }

    const data = (await response.json()) as {
      data?: { url?: string; b64_json?: string }[];
    };
    const first = data.data?.[0];
    const imageB64 = first?.b64_json;

    if (!imageB64) {
      return NextResponse.json(
        { error: "No image data returned" },
        { status: 502 },
      );
    }

    await fs.mkdir(GENERATED_DIR, { recursive: true });
    const filename = `social-${crypto.randomUUID()}.png`;
    const filePath = path.join(GENERATED_DIR, filename);
    const buffer = Buffer.from(imageB64, "base64");
    await fs.writeFile(filePath, buffer);

    return NextResponse.json({
      imageUrl: `/generated/${filename}`,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
