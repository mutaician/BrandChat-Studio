type TemplateBlock = {
  id: string;
  label: string;
  placement: "top" | "center" | "bottom";
};

type TemplateLayout = {
  id: string;
  name: string;
  description: string;
  blocks: TemplateBlock[];
  background: string;
};

export async function generateTemplateLayouts(params: {
  brandName?: string;
  primaryColors?: string[];
  useCases?: string[];
}): Promise<{ title: string; templates: TemplateLayout[] }> {
  const brandName = params.brandName ?? "Brand";
  const color = params.primaryColors?.[0] ?? "#111827";
  const useCases = params.useCases ?? [
    "Announcement",
    "Speaker highlight",
    "Winner reveal",
  ];

  const templates: TemplateLayout[] = [
    {
      id: "template-hero",
      name: "Hero announcement",
      description: `Bold headline with subtitle for ${brandName}.`,
      blocks: [
        { id: "t1", label: "Headline", placement: "top" },
        { id: "t2", label: "Subhead", placement: "center" },
        { id: "t3", label: "CTA", placement: "bottom" },
      ],
      background: color,
    },
    {
      id: "template-grid",
      name: "Speaker spotlight",
      description: "Name + role block with supporting caption.",
      blocks: [
        { id: "g1", label: "Speaker name", placement: "top" },
        { id: "g2", label: "Role", placement: "center" },
        { id: "g3", label: "Event tag", placement: "bottom" },
      ],
      background: color,
    },
    {
      id: "template-winner",
      name: "Winner reveal",
      description: "Badge style layout for winners.",
      blocks: [
        { id: "w1", label: "Winner", placement: "top" },
        { id: "w2", label: "Project", placement: "center" },
        { id: "w3", label: "CTA", placement: "bottom" },
      ],
      background: color,
    },
  ];

  return {
    title: `Template layouts for ${useCases.join(", ")}`,
    templates,
  };
}
