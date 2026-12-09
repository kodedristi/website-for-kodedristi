import { listComments } from "@/lib/db/engagement";
import { CommentsPanel } from "@/components/admin/comments-panel";

export const dynamic = "force-dynamic";

export default async function AdminCommentsPage() {
  let comments: Awaited<ReturnType<typeof listComments>> = [];
  let failed = false;
  try {
    comments = await listComments();
  } catch {
    failed = true;
  }
  const pending = comments.filter((c) => c.status === "pending").length;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold text-text-primary">Blog comments</h1>
        <p className="mt-1 text-sm text-text-muted">
          New comments wait here until you approve them. {pending > 0 ? `${pending} waiting for review.` : "Nothing is waiting."}
        </p>
      </div>
      {failed ? (
        <p className="text-sm text-text-muted">Comments could not be loaded. Try again in a moment.</p>
      ) : (
        <CommentsPanel initial={comments} />
      )}
    </div>
  );
}
