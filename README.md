# BrandChat Studio

An interactive chat interface that generates brand‑aware social posts
for LinkedIn + Instagram with live, AI‑driven previews.

## Project Summary (150–300 words)

BrandChat Studio helps teams create on‑brand social posts faster without losing
voice or visual consistency. Social teams often struggle to keep a steady
posting cadence, adapt content for different platforms, and preserve brand
tone across campaigns. BrandChat Studio turns a simple intent and brand signal
(company URL or brief) into ready‑to‑post drafts and visuals inside a chat‑first
workflow. It infers brand voice and design cues once, caches the profile to
control costs, then generates platform‑specific copy and preview mockups.
Users can iterate by describing edits in plain language. The result is a
junior‑manager‑like assistant that scales post creation while keeping humans
in the loop.

## Demo Links

- **Demo Video (≤ 60s):** TBD
- **Tech Video (≤ 60s):** TBD
- **1‑Page Report (PDF):** TBD

## Core Features

- **Brand inference:** Extracts voice, tone, CTA style, and colors from a URL
  or brief, then caches the profile for reuse.
- **Platform‑aware drafts:** Generates LinkedIn vs Instagram copy tailored to
  each platform’s norms.
- **Visual previews:** Renders branded mockups with AI‑generated backgrounds.
- **Chat‑first iteration:** Refine posts with natural language updates.

## Tech Stack

- Next.js 15 (App Router)
- React 19 + TypeScript
- Tambo AI SDK (generative UI + tools)
- Firecrawl (brand inference via structured scraping)
- OpenAI Images (background generation)
- Tailwind CSS v4

## Setup

1. Install dependencies: `npm install`
2. Copy `example.env.local` → `.env.local`, then set:
   - `NEXT_PUBLIC_TAMBO_API_KEY`
   - `OPENAI_API_KEY`
   - `FIRECRAWL_API_KEY`
3. Run: `npm run dev` → `http://localhost:3000`

## How To Use (Demo Flow)

1. Ask the assistant to infer a brand from a URL or brief.
2. Request a post for LinkedIn + Instagram.
3. Iterate in chat (e.g., “make it more energetic”).
4. You can edit any part of the post to your liking 

## Repository Notes

- `/data/brand-profiles.json` stores cached brand profiles.
- `/public/generated/` contains generated background images.
- AI components + tools are registered in `src/lib/tambo.ts`.

## Project Architecture

### Core Flow

1. **Brand inference tool** (`inferBrandProfile`) pulls brand voice + colors from
   a URL/brief (Firecrawl) and caches it.
2. **Post generation tool** (`generateBrandedPost`) loads the cached profile,
   builds prompts, and generates branded image backgrounds.
3. **Generative UI** renders a `BrandProfileCard` or `PostPreviewCard` inside the
   chat thread via Tambo components.

### Key Files

- `src/lib/tambo.ts` — registers components + tools for the agent.
- `src/services/brand-profile.ts` — inference, save/load helpers.
- `src/app/api/brand-profile/*` — cached profile API + Firecrawl inference route.
- `src/services/branded-post-generator.ts` — image prompt + background generation.
- `src/components/tambo/*` — generative UI components for chat.

### Data + Assets

- `data/brand-profiles.json` — cached brand profiles.
- `public/generated/` — generated background images.
