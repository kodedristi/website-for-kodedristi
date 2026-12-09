import { db } from "@/lib/db";
import { ensureSchema } from "@/lib/db/schema";

export type PublicComment = { id: number; name: string; body: string; createdAt: string };

export type AdminComment = PublicComment & {
  slug: string;
  status: "pending" | "approved";
};

type CommentRow = {
  id: string;
  slug: string;
  name: string;
  body: string;
  status: string;
  created_at: Date;
};

function toComment(r: CommentRow): AdminComment {
  return {
    id: Number(r.id),
    slug: r.slug,
    name: r.name,
    body: r.body,
    status: r.status === "approved" ? "approved" : "pending",
    createdAt: r.created_at.toISOString(),
  };
}

/** Like count, whether this browser has liked, and the approved comments. */
export async function getEngagement(slug: string, visitorId: string | null) {
  await ensureSchema();
  const [likes, mine, comments] = await Promise.all([
    db.query<{ n: string }>("SELECT count(*) AS n FROM article_likes WHERE slug = $1", [slug]),
    visitorId
      ? db.query("SELECT 1 FROM article_likes WHERE slug = $1 AND visitor_id = $2", [slug, visitorId])
      : Promise.resolve({ rowCount: 0 }),
    db.query<CommentRow>(
      `SELECT id, slug, name, body, status, created_at FROM article_comments
       WHERE slug = $1 AND status = 'approved' ORDER BY created_at ASC LIMIT 200`,
      [slug]
    ),
  ]);
  return {
    likes: Number(likes.rows[0]?.n ?? 0),
    liked: (mine.rowCount ?? 0) > 0,
    comments: comments.rows.map(({ id, name, body, created_at }) => ({
      id: Number(id),
      name,
      body,
      createdAt: created_at.toISOString(),
    })),
  };
}

/** Adds or removes this browser's like. Returns the new state and total. */
export async function setLike(slug: string, visitorId: string, liked: boolean) {
  await ensureSchema();
  if (liked) {
    await db.query(
      "INSERT INTO article_likes (slug, visitor_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [slug, visitorId]
    );
  } else {
    await db.query("DELETE FROM article_likes WHERE slug = $1 AND visitor_id = $2", [slug, visitorId]);
  }
  const res = await db.query<{ n: string }>("SELECT count(*) AS n FROM article_likes WHERE slug = $1", [slug]);
  return { liked, likes: Number(res.rows[0]?.n ?? 0) };
}

export async function countRecentCommentsFrom(ipHash: string, minutes: number): Promise<number> {
  await ensureSchema();
  const res = await db.query<{ n: string }>(
    `SELECT count(*) AS n FROM article_comments
     WHERE ip_hash = $1 AND created_at > now() - ($2 || ' minutes')::interval`,
    [ipHash, String(minutes)]
  );
  return Number(res.rows[0]?.n ?? 0);
}

/** True when the same text was already sent for this article in the last hour. */
export async function hasDuplicateComment(slug: string, name: string, body: string): Promise<boolean> {
  await ensureSchema();
  const res = await db.query(
    `SELECT 1 FROM article_comments
     WHERE slug = $1 AND name = $2 AND body = $3 AND created_at > now() - interval '1 hour' LIMIT 1`,
    [slug, name, body]
  );
  return (res.rowCount ?? 0) > 0;
}

export async function addComment(input: { slug: string; name: string; body: string; ipHash: string | null }) {
  await ensureSchema();
  await db.query(
    "INSERT INTO article_comments (slug, name, body, status, ip_hash) VALUES ($1, $2, $3, 'pending', $4)",
    [input.slug, input.name, input.body, input.ipHash]
  );
}

// ---- Admin ----

export async function listComments(): Promise<AdminComment[]> {
  await ensureSchema();
  const res = await db.query<CommentRow>(
    `SELECT id, slug, name, body, status, created_at FROM article_comments
     ORDER BY (status = 'pending') DESC, created_at DESC LIMIT 500`
  );
  return res.rows.map(toComment);
}

export async function countPendingComments(): Promise<number> {
  await ensureSchema();
  const res = await db.query<{ n: string }>("SELECT count(*) AS n FROM article_comments WHERE status = 'pending'");
  return Number(res.rows[0]?.n ?? 0);
}

export async function approveComment(id: number): Promise<void> {
  await ensureSchema();
  await db.query("UPDATE article_comments SET status = 'approved' WHERE id = $1", [id]);
}

export async function deleteComment(id: number): Promise<void> {
  await ensureSchema();
  await db.query("DELETE FROM article_comments WHERE id = $1", [id]);
}
