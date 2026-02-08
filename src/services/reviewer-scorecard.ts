type ScorecardItem = {
  variationId: string;
  platform: string;
  score: number;
  notes: string;
  criteria: string[];
};

export async function buildReviewerScorecard(params: {
  variations: {
    id?: string;
    platform?: string;
    caption?: string;
    overlayText?: string;
  }[];
  criteria?: string[];
}): Promise<{ title: string; items: ScorecardItem[] }> {
  const criteria = params.criteria ?? [
    "brand fit",
    "clarity",
    "CTA strength",
    "readability",
  ];

  const items = params.variations.map((variant, index) => {
    const caption = variant.caption ?? "";
    const overlay = variant.overlayText ?? "";
    const length = caption.length;
    const clarityScore = length < 240 ? 3 : length < 500 ? 2 : 1;
    const ctaScore = /(?:sign up|register|join|learn more|apply|get started|RSVP)/i.test(
      caption,
    )
      ? 3
      : 1;
    const readabilityScore = overlay.length < 50 ? 2 : 1;
    const brandScore = 2;
    const total = Math.min(10, clarityScore + ctaScore + readabilityScore + brandScore);

    return {
      variationId: variant.id ?? `variation-${index + 1}`,
      platform: variant.platform ?? "platform",
      score: total,
      notes: `Length ${length} · CTA ${ctaScore > 1 ? "present" : "missing"} · Overlay ${
        overlay.length < 50 ? "clean" : "long"
      }`,
      criteria,
    };
  });

  return {
    title: "Reviewer scorecard",
    items,
  };
}
