import { SocialPlatform } from "@/lib/social-platforms";

type Suggestion = {
  id: string;
  title: string;
  platform: SocialPlatform;
  rationale: string;
};

export async function suggestPostIdeas(params: {
  brandName?: string;
  events?: string[];
  platforms?: SocialPlatform[];
}): Promise<{ title: string; suggestions: Suggestion[] }> {
  const brandName = params.brandName ?? "Brand";
  const platforms = params.platforms ?? ["linkedin", "instagram"];
  const events = params.events ?? ["Hackathon week", "Demo day"];

  const suggestions = platforms.flatMap((platform, index) =>
    events.slice(0, 3).map((event, offset) => ({
      id: `${platform}-${index}-${offset}`,
      title: `${brandName} × ${event} spotlight`,
      platform,
      rationale: `Timely tie-in for ${event} with platform-specific tone.`,
    })),
  );

  return {
    title: "Proactive post ideas",
    suggestions,
  };
}
