import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Files, Pencil, PenLine } from "lucide-react";
import { DeletePostButton } from "@/components/delete-post-button";
import { EmptyState } from "@/components/empty-state";
import { PostStatusBadge } from "@/components/post-status-badge";
import { fetchMyPosts, getSessionUser } from "@/lib/api-server";
import { Separator } from "@/components/ui/separator";
import { timeAgo } from "@/lib/time";

export const metadata: Metadata = {
  title: "My posts",
};

type MyPostRow = Awaited<ReturnType<typeof fetchMyPosts>>;

export default async function MyPostsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  let posts: NonNullable<MyPostRow> = [];
  let failed = false;

  try {
    const mine = await fetchMyPosts();
    if (mine === null) {
      redirect("/login");
    }
    posts = mine;
  } catch {
    failed = true;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight">
            My posts
          </h1>
          <p className="mt-1 text-muted-foreground">
            Everything you have written — drafts and published posts.
          </p>
        </div>
        <Link
          href="/dashboard/posts/new"
          className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <PenLine className="size-4" />
          New post
        </Link>
      </header>

      {failed ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          Could not reach the API — is the Go server running?
        </p>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Files}
          title="No posts yet"
          description="Your drafts and published posts will appear here, with quick actions to edit, publish, or delete them."
          actionLabel="Write your first post"
          actionHref="/dashboard/posts/new"
        />
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
          <ul className="divide-y">
            {posts.map((post) => (
              <li
                key={post.id}
                className="flex flex-wrap items-center gap-3 px-4 py-3.5 transition-colors hover:bg-accent/50"
              >
                <div className="min-w-0 flex-1 basis-56">
                  <Link
                    href={`/dashboard/posts/${post.id}/edit`}
                    className="line-clamp-1 font-medium hover:underline"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-muted-foreground">
                    Updated {timeAgo(post.updated_at)}
                  </p>
                </div>
                <PostStatusBadge post={post} />
                <Separator orientation="vertical" className="hidden h-6 sm:block" />
                <div className="flex items-center gap-1">
                  <Link
                    href={`/dashboard/posts/${post.id}/edit`}
                    className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    aria-label={`Edit “${post.title}”`}
                  >
                    <Pencil className="size-4" />
                  </Link>
                  <DeletePostButton
                    postId={post.id}
                    postTitle={post.title}
                    iconOnly
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
