import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { approveComment, deleteComment } from "@/lib/db/engagement";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function requireAdmin() {
  const session = await getSession();
  return session && session.role === "admin" ? session : null;
}

function idOf(value: unknown): number | null {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Approve a pending comment. */
export async function PATCH(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const id = idOf(body?.id);
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  try {
    await approveComment(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

/** Delete a comment (pending or approved). */
export async function DELETE(req: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const id = idOf(body?.id);
  if (!id) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  try {
    await deleteComment(id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
