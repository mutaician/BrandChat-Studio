# AI Social Media Agent -- Visual Post Output Design

**Date:** 2026-02-08
**Status:** Approved

## Summary

Reengineer the AI Social Media Agent to produce visually impressive, branded post mockups for Instagram and LinkedIn, rendered as hybrid React components (AI-generated backgrounds + React/Tailwind text overlays). The demo follows a clear story: generate a branded hackathon announcement, then iterate via chat.

## Decisions

| Decision | Choice |
|---|---|
| Hero feature | Visual output -- realistic branded post mockups |
| Image approach | Hybrid: `gpt-image-1` backgrounds + React text overlays |
| Platforms | Both Instagram (1080x1080) + LinkedIn (1200x627) side-by-side |
| Demo story | Announce Hack-Nation 2026 hackathon → iterate via chat |
| Layout | Card-in-chat + canvas (Tambo handles both) |
| Iteration style | Chat-driven natural language |

## Architecture

### New Components

#### `SocialPostMockup`
Per-platform visual mockup React component.

**Props:**
- `platform` -- "instagram" | "linkedin"
- `backgroundImageUrl` -- gpt-image-1 generated image
- `headline` -- Bold text overlay (e.g., "HACK-NATION 2026")
- `subtitle` -- Supporting text (e.g., "The Biggest Play of the Year")
- `ctaText` -- Call to action (e.g., "Register Now")
- `caption` -- Post caption text (below the visual)
- `hashtags` -- Array of hashtags
- `brandColors` -- { primary: string, secondary: string }
- `score` -- Quality score object

**Visual layout:**
- **Instagram (square):** Full-bleed background image, headline centered in large bold text with brand-colored overlay band, subtitle below, CTA button at bottom. Caption + hashtags shown below the image in a mock Instagram UI frame.
- **LinkedIn (landscape):** Background image with semi-transparent gradient overlay on left, headline and subtitle left-aligned over gradient, CTA as pill button. Caption shown below in mock LinkedIn post frame.

#### `PostPreviewCard` (registered with Tambo)
Wrapper that renders both platform mockups side-by-side.

**Props:**
- `instagram` -- SocialPostMockup props for Instagram
- `linkedin` -- SocialPostMockup props for LinkedIn
- `scores` -- { brandFit, clarity, cta, readability } (0-10 each)
- `iterationNumber` -- Version badge (v1, v2, etc.)

**Behavior:**
- Two-column grid: Instagram left, LinkedIn right
- Platform icon + label above each mockup
- Score bar at bottom
- Pure display component -- no internal state, no API calls
- Renders in chat (compact) and canvas (full-size) via Tambo

### New Tool

#### `generateBrandedPost`
Unified tool replacing scattered existing tools.

**Inputs:**
- `intent` -- What the post is about
- `brandName` -- Which brand profile to load
- `platforms` -- Array: ["instagram", "linkedin"]
- `feedback` -- Optional iteration request from user
- `previousVersion` -- Optional previous post data for iteration

**Internal pipeline (3 steps):**
1. **Load brand profile** -- Fetch saved brand data (colors, voice, tone, CTA style)
2. **Generate content** -- Produce headline, subtitle, CTA, caption, hashtags per platform. If `feedback` provided, iterate on previous version. Includes internal self-critique loop (generate → score → improve weak areas → return best).
3. **Generate background images** -- Call `gpt-image-1` via `/api/generate-image` for each platform. Prompt built from brand profile + intent. No text in image -- just atmosphere, mood, brand colors.

**Output:** Structured object matching `PostPreviewCard` props schema.

### Updated API Route

#### `/api/generate-image`
Update to use `gpt-image-1` model. Support platform-specific sizes:
- Instagram: 1024x1024 (square)
- LinkedIn: 1536x1024 (landscape, closest supported ratio)

## Codebase Changes

### Keep
- Chat infrastructure (message-thread-full, message, message-input, etc.)
- `BrandProfileCard` component + brand profile tools (inferBrandProfile, saveBrandProfile, loadBrandProfile)
- `/api/generate-image` route (updated for gpt-image-1)
- `data/brand-profiles.json` with Hack-Nation seed
- Thread/canvas hooks and utilities

### Remove/Replace
- `PostVariationGrid` → replaced by `PostPreviewCard`
- `TemplateLayoutGrid` → not needed
- `ReviewerScorecard` → scores embedded in `PostPreviewCard`
- `ProactiveSuggestions` → cut from core demo
- `ContentPlanList` → cut from core demo
- `PostEditor` → replaced by chat-driven iteration
- Tools: `generatePostVariations`, `reviewAndImprovePost`, `buildReviewerScorecard`, `suggestPostIdeas`, `generateTemplateLayouts` → all consolidated into `generateBrandedPost`
- Services: `template-engine.ts`, `reviewer-scorecard.ts`, `proactive-suggestions.ts`

### Build New
- `SocialPostMockup` component
- `PostPreviewCard` component (Tambo-registered)
- `generateBrandedPost` tool + service
- Updated `/api/generate-image` for gpt-image-1

## Demo Flow

1. **User:** "Generate a post announcing Hack-Nation 2026 hackathon for both Instagram and LinkedIn. Tie it into the Super Bowl hype."
2. **AI:** Loads brand profile → generates content with self-critique → generates background images → returns `PostPreviewCard`
3. **Visual:** Instagram square mockup + LinkedIn landscape mockup appear side-by-side in chat/canvas, with scores
4. **User:** "Make the CTA more urgent and add a deadline date -- Feb 28th"
5. **AI:** Calls `generateBrandedPost` with feedback + previous version → new `PostPreviewCard` appears as v2 with improved CTA score
