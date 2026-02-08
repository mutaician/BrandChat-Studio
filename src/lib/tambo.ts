/**
 * @file tambo.ts
 * @description Central configuration — registers Tambo components and tools.
 *
 * Components:
 *   - BrandProfileCard  — brand voice / design summary
 *   - PostPreviewCard   — side-by-side Instagram + LinkedIn post mockups
 *
 * Tools:
 *   - inferBrandProfile    — extract brand info from a brief / URLs
 *   - saveBrandProfile     — persist a profile to the demo cache
 *   - loadBrandProfile     — load a cached profile
 *   - generateBrandedPost  — generate background images + return brand data
 */

import {
  BrandProfileCard,
  brandProfileSchema,
} from "@/components/tambo/brand-profile-card";
import {
  InteractablePostPreviewCard,
  postPreviewCardSchema,
} from "@/components/tambo/post-preview-card";
import {
  inferBrandProfile,
  loadBrandProfile,
  saveBrandProfile,
} from "@/services/brand-profile";
import { generateBrandedPost } from "@/services/branded-post-generator";
import { rescoreBrandedPost } from "../services/post-rescore";
import type { TamboComponent } from "@tambo-ai/react";
import { TamboTool } from "@tambo-ai/react";
import { z } from "zod";

/* ─────────────────────────── Tools ─────────────────────────────── */

export const tools: TamboTool[] = [
  {
    name: "inferBrandProfile",
    description:
      "Infer a brand profile from a brief and/or URLs. " +
      "Returns voice, tone, CTA style, colors, platform guidance, and tagline. " +
      "Set refresh=true only when the user asks to re-run branding.",
    tool: inferBrandProfile,
    inputSchema: z.object({
      brandName: z.string().optional(),
      brief: z.string().optional(),
      urls: z.array(z.string().url()).optional(),
      refresh: z.boolean().optional(),
    }),
    outputSchema: brandProfileSchema,
  },
  {
    name: "saveBrandProfile",
    description:
      "Save a brand profile to the local demo cache for later reuse.",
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
      "Load a saved brand profile by name from the demo cache. " +
      "If it returns null, call inferBrandProfile with a brandName and URLs/brief.",
    tool: loadBrandProfile,
    inputSchema: z.object({
      brandName: z.string(),
    }),
    outputSchema: z.union([brandProfileSchema, z.null()]),
  },
  {
    name: "generateBrandedPost",
    description:
      "Generate branded background images for social media posts. " +
      "Loads the brand profile, builds image prompts, and calls gpt-image-1.5 " +
      "for the requested platforms. Returns image URLs and brand styling data. " +
      "Always call this tool before rendering a PostPreviewCard component.",
    tool: generateBrandedPost,
    inputSchema: z.object({
      intent: z
        .string()
        .describe(
          "What the post is about, e.g. 'Announce Hack-Nation 2026 hackathon with Super Bowl energy'",
        ),
      brandName: z
        .string()
        .describe(
          "Brand name to load profile for, e.g. 'hack-nation'",
        ),
      platforms: z
        .array(z.enum(["instagram", "linkedin"]))
        .describe("Target platforms to generate images for"),
    }),
    outputSchema: z.object({
      instagramImageUrl: z
        .string()
        .optional()
        .describe("Generated background image URL for Instagram"),
      linkedinImageUrl: z
        .string()
        .optional()
        .describe("Generated background image URL for LinkedIn"),
      brandName: z.string().describe("The brand name"),
      primaryColor: z
        .string()
        .describe("Primary brand color hex"),
      secondaryColor: z
        .string()
        .describe("Secondary brand color hex"),
      voice: z
        .string()
        .describe("Brand voice description to match in content"),
      tone: z
        .string()
        .describe("Brand tone to match in content"),
      tagline: z
        .string()
        .optional()
        .describe("Brand tagline if available"),
    }),
  },
  {
    name: "rescoreBrandedPost",
    description:
      "Re-score and adjust social post copy for Instagram and LinkedIn. " +
      "Use after a user edits text inline to keep scores and related fields aligned.",
    tool: rescoreBrandedPost,
    inputSchema: z.object({
      brandName: z.string().optional(),
      primaryColor: z.string().optional(),
      secondaryColor: z.string().optional(),
      instagram: z
        .object({
          headline: z.string().optional(),
          subtitle: z.string().optional(),
          ctaText: z.string().optional(),
          caption: z.string().optional(),
          hashtags: z.array(z.string()).optional(),
        })
        .optional(),
      linkedin: z
        .object({
          headline: z.string().optional(),
          subtitle: z.string().optional(),
          ctaText: z.string().optional(),
          caption: z.string().optional(),
          hashtags: z.array(z.string()).optional(),
        })
        .optional(),
    }),
    outputSchema: z.object({
      instagramHeadline: z.string().optional(),
      instagramSubtitle: z.string().optional(),
      instagramCtaText: z.string().optional(),
      instagramCaption: z.string().optional(),
      instagramHashtags: z.array(z.string()).optional(),
      linkedinHeadline: z.string().optional(),
      linkedinSubtitle: z.string().optional(),
      linkedinCtaText: z.string().optional(),
      linkedinCaption: z.string().optional(),
      linkedinHashtags: z.array(z.string()).optional(),
      brandFitScore: z.number().optional(),
      clarityScore: z.number().optional(),
      ctaScore: z.number().optional(),
      readabilityScore: z.number().optional(),
    }),
  },
];

/* ────────────────────────── Components ─────────────────────────── */

export const components: TamboComponent[] = [
  {
    name: "BrandProfileCard",
    description:
      "Summarizes a brand voice and design profile. " +
      "Use when the user asks about or views brand information.",
    component: BrandProfileCard,
    propsSchema: brandProfileSchema,
  },
  {
    name: "PostPreviewCard",
    description:
      "Displays side-by-side Instagram and LinkedIn branded post mockups " +
      "with text overlays, captions, hashtags, and quality scores. " +
      "Use when generating or displaying social media post previews. " +
      "Always call the generateBrandedPost tool first to get background " +
      "images and brand data, then render this component with creative " +
      "content you write based on the brand voice, tone, and user intent. " +
      "Adapt content per platform: Instagram should be punchy and engaging, " +
      "LinkedIn should be professional and detailed. " +
      "For iterations, use the same image URLs but update the text and scores.",
    component: InteractablePostPreviewCard,
    propsSchema: postPreviewCardSchema,
  },
];
