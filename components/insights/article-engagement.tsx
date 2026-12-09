"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Heart, MessageCircle } from "lucide-react";
import { visitorId } from "@/components/auth/analytics-tracker";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedinIcon,
  TiktokIcon,
} from "@/components/site-footer/social-icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Likes, comments and follow links for one article.
 *
 * The article page is statically cached, so the counts are fetched in the
 * browser rather than baked into the page. One provider feeds both the
 * right-hand bar (wide screens) and the inline bar (everything else), so the
 * two always agree.
 */

type Comment = { id: number; name: string; body: string; createdAt: string };

type Engagement = {
  ready: boolean;
  likes: number;
  liked: boolean;
  comments: Comment[];
  toggleLike: () => void;
  sendComment: (name: string, body: string, website: string) => Promise<string | null>;
};

const Ctx = createContext<Engagement | null>(null);

function useEngagement(): Engagement {
  const value = useContext(Ctx);
  if (!value) throw new Error("Engagement components must sit inside <EngagementProvider>.");
  return value;
}

export function EngagementProvider({ slug, children }: { slug: string; children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    let alive = true;
    fetch(`/api/insights/engagement?slug=${encodeURIComponent(slug)}&visitorId=${encodeURIComponent(visitorId())}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive || !data) return;
        setLikes(data.likes ?? 0);
        setLiked(Boolean(data.liked));
        setComments(Array.isArray(data.comments) ? data.comments : []);
        setReady(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [slug]);

  const toggleLike = useCallback(() => {
    const next = !liked;
    // Optimistic: the heart responds at once and is put back if the save fails.
    setLiked(next);
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)));
    fetch("/api/insights/engagement", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "like", slug, visitorId: visitorId(), liked: next }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("failed"))))
      .then((data) => {
        if (typeof data.likes === "number") setLikes(data.likes);
        if (typeof data.liked === "boolean") setLiked(data.liked);
      })
      .catch(() => {
        setLiked(!next);
        setLikes((n) => Math.max(0, n + (next ? -1 : 1)));
      });
  }, [liked, slug]);

  const sendComment = useCallback(
    async (name: string, body: string, website: string): Promise<string | null> => {
      try {
        const res = await fetch("/api/insights/engagement", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "comment", slug, name, body, website }),
        });
        if (res.ok) return null;
        const data = await res.json().catch(() => null);
        return data?.error ?? "We couldn't send your comment. Please try again.";
      } catch {
        return "We couldn't send your comment. Check your connection and try again.";
      }
    },
    [slug]
  );

  const value = useMemo(
    () => ({ ready, likes, liked, comments, toggleLike, sendComment }),
    [ready, likes, liked, comments, toggleLike, sendComment]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// ---- The bar ----

export type SocialLink = { href: string; label: string };

const SOCIAL_ICONS: Record<string, typeof FacebookIcon> = {
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
  TikTok: TiktokIcon,
  LinkedIn: LinkedinIcon,
};

const itemClass =
  "focus-ring flex flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-background-secondary hover:text-link";

function ActionButtons() {
  const { ready, likes, liked, comments, toggleLike } = useEngagement();
  return (
    <>
      <button
        type="button"
        onClick={toggleLike}
        aria-pressed={liked}
        aria-label={liked ? "Remove your like" : "Like this article"}
        className={cn(itemClass, liked && "text-brand-blue")}
      >
        <Heart className={cn("h-6 w-6", liked && "fill-current")} />
        <span className="min-h-4 tabular-nums">{ready ? likes : ""}</span>
      </button>
      <a href="#comments" aria-label="Go to comments" className={itemClass}>
        <MessageCircle className="h-6 w-6" />
        <span className="min-h-4 tabular-nums">{ready ? comments.length : ""}</span>
      </a>
    </>
  );
}

function FollowLinks({ socials, className }: { socials: SocialLink[]; className?: string }) {
  if (socials.length === 0) return null;
  return (
    <ul className={cn("flex items-center gap-1.5", className)}>
      {socials.map(({ href, label }) => {
        const Icon = SOCIAL_ICONS[label];
        if (!Icon) return null;
        return (
          <li key={label}>
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              aria-label={`Follow us on ${label}`}
              title={`Follow us on ${label}`}
              className="focus-ring inline-flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-secondary transition-colors hover:border-brand-blue/40 hover:text-link"
            >
              <Icon className="h-4.5 w-4.5" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

/** The vertical bar in the right-hand space of the article. Wide screens only. */
export function EngagementRail({ socials }: { socials: SocialLink[] }) {
  return (
    <aside
      aria-label="Like, comment and follow"
      className="hidden xl:sticky xl:top-28 xl:flex xl:flex-col xl:items-center xl:gap-3"
    >
      <ActionButtons />
      {socials.length > 0 && (
        <>
          <span className="h-px w-8 bg-border" aria-hidden />
          <p className="eyebrow">Follow</p>
          <FollowLinks socials={socials} className="flex-col" />
        </>
      )}
    </aside>
  );
}

/** The same actions in a row under the article, for screens too narrow for the rail. */
export function EngagementInline({ socials }: { socials: SocialLink[] }) {
  return (
    <div
      aria-label="Like, comment and follow"
      className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-border px-4 py-2 xl:hidden"
    >
      <div className="flex items-center gap-1">
        <ActionButtons />
      </div>
      {socials.length > 0 && (
        <div className="ml-auto flex items-center gap-3">
          <p className="eyebrow">Follow</p>
          <FollowLinks socials={socials} />
        </div>
      )}
    </div>
  );
}

// ---- Comments ----

const fieldClass =
  "focus-ring w-full rounded-xl border-[0.5px] border-border bg-background px-3.5 py-2.5 text-[15px] text-text-primary placeholder:text-text-muted focus-visible:border-brand-blue";

export function ArticleComments() {
  const { ready, comments, sendComment } = useEngagement();
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError(null);
    const problem = await sendComment(name, body, website);
    setBusy(false);
    if (problem) {
      setError(problem);
      return;
    }
    setSent(true);
    setBody("");
  }

  return (
    <section id="comments" aria-labelledby="comments-heading" className="flex scroll-mt-28 flex-col gap-6">
      <h2 id="comments-heading" className="text-2xl font-semibold tracking-tight text-text-primary">
        Comments{ready && comments.length > 0 ? ` (${comments.length})` : ""}
      </h2>

      {ready && comments.length === 0 && (
        <p className="text-sm text-text-muted">No comments yet. Be the first to share a thought.</p>
      )}
      {comments.length > 0 && (
        <ul className="flex flex-col gap-4">
          {comments.map((c) => (
            <li key={c.id} className="rounded-2xl border border-border p-5">
              <p className="text-sm font-semibold text-text-primary">
                {c.name}{" "}
                <span className="ml-1 font-normal text-text-muted">
                  {new Date(c.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </p>
              {/* Plain text only; whitespace-pre-line keeps the line breaks. */}
              <p className="mt-2 whitespace-pre-line text-[15px] leading-7 text-text-secondary">{c.body}</p>
            </li>
          ))}
        </ul>
      )}

      {sent ? (
        <p role="status" className="rounded-2xl bg-brand-blue-light p-5 text-sm font-medium text-link">
          Thank you! Your comment will appear here once we have reviewed it.
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex flex-col gap-3" noValidate>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-text-primary">
            Name
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              required
              autoComplete="name"
              className={fieldClass}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium text-text-primary">
            Comment
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              maxLength={1000}
              required
              rows={4}
              className={fieldClass}
            />
          </label>
          {/* Honeypot: hidden from people and from assistive tech. */}
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>
          {error && (
            <p role="alert" className="text-sm font-medium text-red-600">
              {error}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={busy}>
              {busy ? "Sending…" : "Post comment"}
            </Button>
            <p className="text-xs text-text-muted">
              Comments are reviewed before they appear. Plain text only, no links.
            </p>
          </div>
        </form>
      )}
    </section>
  );
}
