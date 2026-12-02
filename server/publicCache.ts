import { dangerouslyDeleteByTag } from "@vercel/functions";
import type { Response } from "express";

export const INTRODUCTION_CACHE_TAG = "portfolio-introduction";
export const PROMPTS_CACHE_TAG = "portfolio-prompts";
export const COLLEAGUE_FEEDBACK_CACHE_TAG = "portfolio-colleague-feedback";

export function cachePublicResponse(res: Response, tag: string): void {
  if (process.env.VERCEL !== "1") return;
  res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
  res.setHeader("Vercel-CDN-Cache-Control", "public, max-age=3600");
  res.setHeader("Vercel-Cache-Tag", tag);
}

export async function refreshPublicCache(res: Response, tag: string): Promise<boolean> {
  if (process.env.VERCEL !== "1") return true;
  try {
    await dangerouslyDeleteByTag(tag);
    return true;
  } catch (error) {
    console.error("Failed to refresh public cache:", error);
    res.status(503).json({
      error: "Changes were saved, but the public cache could not be refreshed. The previous content may remain visible until the cache expires.",
      saved: true,
    });
    return false;
  }
}
