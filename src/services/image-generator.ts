export async function generateSocialImage(params: {
  prompt: string;
  size?: "1024x1024" | "1024x1536" | "1536x1024";
}): Promise<{ imageUrl: string }> {
  const response = await fetch("/api/generate-image", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      prompt: params.prompt,
      size: params.size ?? "1024x1024",
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Image generation failed (${response.status}): ${errorText}`,
    );
  }

  const payload = (await response.json()) as { imageUrl: string };
  return payload;
}
