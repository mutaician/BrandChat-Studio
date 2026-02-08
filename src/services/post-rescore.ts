export type PostRescoreInput = {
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

export type PostRescoreOutput = {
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

export async function rescoreBrandedPost(
  params: PostRescoreInput,
): Promise<PostRescoreOutput> {
  const response = await fetch("/api/post-rescore", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Re-score failed (${response.status}): ${errorText}`);
  }

  return (await response.json()) as PostRescoreOutput;
}
