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

export async function inferBrandProfile(params: {
  brandName?: string;
  brief?: string;
  urls?: string[];
  refresh?: boolean;
}): Promise<BrandProfile> {
  const response = await fetch("/api/brand-profile/infer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      brandName: params.brandName,
      brief: params.brief,
      urls: params.urls,
      refresh: params.refresh,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Infer brand profile failed: ${errorText}`);
  }

  const payload = (await response.json()) as { profile: BrandProfile };
  return payload.profile;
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
