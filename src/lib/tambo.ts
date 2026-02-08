/**
 * @file tambo.ts
 * @description Central configuration file for Tambo components and tools
 *
 * This file serves as the central place to register your Tambo components and tools.
 * It exports arrays that will be used by the TamboProvider.
 *
 * Read more about Tambo at https://tambo.co/docs
 */

import { Graph, graphSchema } from "@/components/tambo/graph";
import {
  BrandProfileCard,
  brandProfileSchema,
} from "@/components/tambo/brand-profile-card";
import {
  ContentPlanList,
  contentPlanSchema,
  planItemSchema,
} from "@/components/tambo/content-plan-list";
import {
  PostVariationGrid,
  postVariationsSchema,
  variationSchema,
} from "@/components/tambo/post-variation-grid";
import {
  inferBrandProfile,
  loadBrandProfile,
  saveBrandProfile,
} from "@/services/brand-profile";
import {
  buildContentPlan,
  generatePostVariations,
  reviewAndImprovePost,
} from "@/services/social-planner";
import { platformSchema } from "@/lib/social-platforms";
import { generateSocialImage } from "@/services/image-generator";
import { DataCard, dataCardSchema } from "@/components/ui/card-data";
import {
  getCountryPopulations,
  getGlobalPopulationTrend,
} from "@/services/population-stats";
import type { TamboComponent } from "@tambo-ai/react";
import { TamboTool } from "@tambo-ai/react";
import { z } from "zod";

/**
 * tools
 *
 * This array contains all the Tambo tools that are registered for use within the application.
 * Each tool is defined with its name, description, and expected props. The tools
 * can be controlled by AI to dynamically fetch data based on user interactions.
 */

export const tools: TamboTool[] = [
  {
    name: "inferBrandProfile",
    description:
      "Infer a brand profile from a manual brief and optional URLs. Returns a structured brand profile.",
    tool: inferBrandProfile,
    inputSchema: z.object({
      brandName: z.string().optional(),
      brief: z.string().optional(),
      urls: z.array(z.string().url()).optional(),
      seedExample: z.boolean().optional(),
    }),
    outputSchema: brandProfileSchema,
  },
  {
    name: "saveBrandProfile",
    description:
      "Save a brand profile to a local demo cache for reuse in later requests.",
    tool: saveBrandProfile,
    inputSchema: z.object({
      brandName: z.string(),
      profile: brandProfileSchema,
    }),
    outputSchema: z.object({ saved: z.boolean() }),
  },
  {
    name: "loadBrandProfile",
    description:
      "Load a cached brand profile by name, if it exists in the demo cache.",
    tool: loadBrandProfile,
    inputSchema: z.object({
      brandName: z.string(),
    }),
    outputSchema: z.union([brandProfileSchema, z.null()]),
  },
  {
    name: "buildContentPlan",
    description:
      "Build a structured multi-platform content plan from intents and constraints.",
    tool: buildContentPlan,
    inputSchema: z.object({
      title: z.string(),
      intents: z.array(z.string()).min(1),
      platforms: z.array(platformSchema).min(1),
      constraints: z.string().optional(),
    }),
    outputSchema: contentPlanSchema,
  },
  {
    name: "generatePostVariations",
    description:
      "Generate multiple post variations for a plan item using a brand profile.",
    tool: generatePostVariations,
    inputSchema: z.object({
      brandProfile: brandProfileSchema,
      planItem: planItemSchema,
      count: z.number().min(2).max(3).optional(),
    }),
    outputSchema: postVariationsSchema,
  },
  {
    name: "reviewAndImprovePost",
    description:
      "Review post variations against explicit criteria and add improvement notes.",
    tool: reviewAndImprovePost,
    inputSchema: z.object({
      variations: z.array(variationSchema).min(1),
      criteria: z.array(z.string()).optional(),
    }),
    outputSchema: z.object({
      variations: z.array(variationSchema),
    }),
  },
  {
    name: "generateSocialImage",
    description:
      "Generate a social post background image from a prompt using OpenAI.",
    tool: generateSocialImage,
    inputSchema: z.object({
      prompt: z.string(),
      size: z
        .enum(["1024x1024", "1024x1536", "1536x1024"])
        .optional(),
    }),
    outputSchema: z.object({
      imageUrl: z.string().url(),
    }),
  },
  {
    name: "countryPopulation",
    description:
      "A tool to get population statistics by country with advanced filtering options",
    tool: getCountryPopulations,
    inputSchema: z.object({
      continent: z.string().optional(),
      sortBy: z.enum(["population", "growthRate"]).optional(),
      limit: z.number().optional(),
      order: z.enum(["asc", "desc"]).optional(),
    }),
    outputSchema: z.array(
      z.object({
        countryCode: z.string(),
        countryName: z.string(),
        continent: z.enum([
          "Asia",
          "Africa",
          "Europe",
          "North America",
          "South America",
          "Oceania",
        ]),
        population: z.number(),
        year: z.number(),
        growthRate: z.number(),
      }),
    ),
  },
  {
    name: "globalPopulation",
    description:
      "A tool to get global population trends with optional year range filtering",
    tool: getGlobalPopulationTrend,
    inputSchema: z.object({
      startYear: z.number().optional(),
      endYear: z.number().optional(),
    }),
    outputSchema: z.array(
      z.object({
        year: z.number(),
        population: z.number(),
        growthRate: z.number(),
      }),
    ),
  },
  // Add more tools here
];

/**
 * components
 *
 * This array contains all the Tambo components that are registered for use within the application.
 * Each component is defined with its name, description, and expected props. The components
 * can be controlled by AI to dynamically render UI elements based on user interactions.
 */
export const components: TamboComponent[] = [
  {
    name: "BrandProfileCard",
    description:
      "Summarizes a brand voice and design profile for social content generation.",
    component: BrandProfileCard,
    propsSchema: brandProfileSchema,
  },
  {
    name: "ContentPlanList",
    description:
      "Lists planned social posts across platforms with intents and constraints.",
    component: ContentPlanList,
    propsSchema: contentPlanSchema,
  },
  {
    name: "PostVariationGrid",
    description:
      "Shows multiple post variations including captions, overlay text, and prompts.",
    component: PostVariationGrid,
    propsSchema: postVariationsSchema,
  },
  {
    name: "Graph",
    description:
      "A component that renders various types of charts (bar, line, pie) using Recharts. Supports customizable data visualization with labels, datasets, and styling options.",
    component: Graph,
    propsSchema: graphSchema,
  },
  {
    name: "DataCard",
    description:
      "A component that displays options as clickable cards with links and summaries with the ability to select multiple items.",
    component: DataCard,
    propsSchema: dataCardSchema,
  },
  // Add more components here
];
