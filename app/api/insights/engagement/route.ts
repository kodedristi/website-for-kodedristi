import { NextResponse } from "next/server";
import { getArticle } from "@/lib/content/resolvers";
import {
  addComment,
  countRecentCommentsFrom,
  getEngagement,
  hasDuplicateComment,
  setLike,
} from "@/lib/db/engagement";
import { cleanId } from "@/lib/analytics";
import { allowRequest, clientIp, hashIp, isSameOrigin } from "@/lib/request-guard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 8_000;
const COMMENT_BURST = { limit: 3, minutes: 10 };
const COMMENT_DAILY = { limit: 15, minutes: 24 * 60 };

function fail(error: string, status: number) {
  return NextResponse.json({ error }, { status });
}

/** A slug is only accepted when it belongs to a live article. */
async function liveSlug(value: unknown): Promise<string | null> {
  if (typeof value !== "string" || !/^[a-z0-9-]{1,120}$/.test(value)) return null;
  return (await getArticle(value)) ? value : null;
}

/** Likes, the like state for this browser, and approved comments. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const slug = await liveSlug(url.searchParams.get("slug"));
  if (!slug) return fail("Unknown article.", 404);
  try {
    return NextResponse.json(await getEngagement(slug, cleanId(url.searchParams.get("visitorId"))), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[insights/engagement GET]", err);
    return fail("Could not load.", 500);
  }
}

export async function POST(req: Request) {
  if (!isSameOrigin(req)) return fail("Request not allowed.", 403);
  if (!req.headers.get("content-type")?.includes("application/json")) return fail("Unsupported request.", 415);

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return fail("Request too large.", 413);
  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("shape");
    body = parsed as Record<string, unknown>;
  } catch {
    return fail("Invalid request.", 400);
  }

  // Honeypot: bots that fill the hidden field get the same "ok" a person would.
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const slug = await liveSlug(body.slug);
  if (!slug) return fail("Unknown article.", 404);

  const ip = clientIp(req);
  const ipHash = ip ? hashIp(ip) : null;

  try {
    if (body.action === "like") {
      const visitorId = cleanId(body.visitorId);
      if (!visitorId) return fail("Invalid request.", 400);
      if (!allowRequest(`like:${ipHash ?? visitorId}`, 30, 60_000)) return fail("Too many requests.", 429);
      return NextResponse.json(await setLike(slug, visitorId, body.liked === true));
    }

    if (body.action === "comment") {
      const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
      const text = typeof body.body === "string" ? body.body.trim() : "";
      if (name.length < 2 || name.length > 60) return fail("Please enter your name (2–60 characters).", 422);
      if (text.length < 2 || text.length > 1000) return fail("Please write a comment (up to 1,000 characters).", 422);
      // Comments are plain text; links invite spam and are not rendered anyway.
      if (/https?:\/\/|www\./i.test(text) || /https?:\/\/|www\./i.test(name)) {
        return fail("Please leave links out of comments.", 422);
      }

      if (ipHash) {
        if (!allowRequest(`comment:${ipHash}`, COMMENT_BURST.limit, COMMENT_BURST.minutes * 60_000)) {
          return fail("Too many comments. Please try again in a few minutes.", 429);
        }
        const [burst, daily] = await Promise.all([
          countRecentCommentsFrom(ipHash, COMMENT_BURST.minutes),
          countRecentCommentsFrom(ipHash, COMMENT_DAILY.minutes),
        ]);
        if (burst >= COMMENT_BURST.limit || daily >= COMMENT_DAILY.limit) {
          return fail("Too many comments. Please try again later.", 429);
        }
      }

      // A double-click or retry: report success without a second row.
      if (!(await hasDuplicateComment(slug, name, text))) {
        await addComment({ slug, name, body: text, ipHash });
      }
      return NextResponse.json({ ok: true, pending: true });
    }

    return fail("Invalid request.", 400);
  } catch (err) {
    console.error("[insights/engagement POST]", err);
    return fail("Something went wrong. Please try again.", 500);
  }
}
