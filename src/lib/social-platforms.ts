import { z } from "zod";

export const platformSchema = z.enum([
  "linkedin",
  "instagram",
  "x",
  "facebook",
  "tiktok",
]);

export type SocialPlatform = z.infer<typeof platformSchema>;
