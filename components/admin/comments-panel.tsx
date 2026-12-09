"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { AdminComment } from "@/lib/db/engagement";

/** Pending comments first; each can be approved (shown on the article) or deleted. */
export function CommentsPanel({ initial }: { initial: AdminComment[] }) {
  const [items, setItems] = useState(initial);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function act(id: number, method: "PATCH" | "DELETE") {
    if (method === "DELETE" && !window.confirm("Delete this comment permanently?")) return;
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/comments", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("failed");
      setItems((prev) =>
        method === "DELETE"
          ? prev.filter((c) => c.id !== id)
          : prev.map((c) => (c.id === id ? { ...c, status: "approved" } : c))
      );
    } catch {
      setError("That didn't work. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return <p className="text-sm text-text-muted">No comments yet.</p>;
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {error}
        </p>
      )}
      <ul className="flex flex-col gap-3">
        {items.map((c) => (
          <li key={c.id} className="card flex flex-col gap-3 p-5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-semibold text-text-primary">{c.name}</span>
              <span
                className={
                  c.status === "pending"
                    ? "rounded-full bg-brand-amber px-2 py-0.5 text-xs font-semibold text-surface-ink"
                    : "rounded-full bg-background-secondary px-2 py-0.5 text-xs font-semibold text-text-muted"
                }
              >
                {c.status === "pending" ? "Waiting for review" : "Published"}
              </span>
              <span className="text-text-muted">{new Date(c.createdAt).toLocaleString()}</span>
              <Link href={`/insights/${c.slug}`} target="_blank" className="font-medium text-link underline">
                {c.slug}
              </Link>
            </div>
            <p className="whitespace-pre-line text-[15px] leading-7 text-text-secondary">{c.body}</p>
            <div className="flex gap-2">
              {c.status === "pending" && (
                <Button size="sm" disabled={busyId === c.id} onClick={() => act(c.id, "PATCH")}>
                  Approve
                </Button>
              )}
              <Button size="sm" variant="outline" disabled={busyId === c.id} onClick={() => act(c.id, "DELETE")}>
                Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
