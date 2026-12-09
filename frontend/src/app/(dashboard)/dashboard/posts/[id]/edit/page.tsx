import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Files } from "lucide-react";
import { DeletePostButton } from "@/components/delete-post-button";
import { PostForm } from "@/components/post-form";
import { PostStatusBadge } from "@/components/post-status-badge";
import { PublishToggle } from "@/components/publish-toggle";
import { isPublished, type Post } from "@/lib/api";
import { fetchMyPosts, getSessionUser } from "@/lib/api-server";

export const metadata: Metadata = {
  title: "Edit post",
};

export default async function EditPostPage(
  props: PageProps<"/dashboard/posts/[id]/edit">,
) {
  const { id } = await props.params;
  const postId = Number(id);

  if (!Number.isInteger(postId) || postId < 1) {
    notFound();
  }

  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }

  let post: Post | undefined;

  try {
    const mine = await fetchMyPosts();
    if (mine === null) {
      redirect("/login");
    }
    post = mine.find((candidate) => candidate.id === postId);
  } catch {
    post = undefined;
  }

  if (!post) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/dashboard/my-posts"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          My posts
        </Link>
        <PostStatusBadge post={post} />
      </div>

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="line-clamp-1 font-display text-2xl font-bold tracking-tight">
            {post.title}
          </h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <Files className="size-4" />
            Editing post #{post.id}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <PublishToggle
            postId={post.id}
            published={isPublished(post)}
          />
          <DeletePostButton
            postId={post.id}
            postTitle={post.title}
            redirectTo="/dashboard/my-posts"
          />
        </div>
      </header>

      <PostForm mode="edit" post={post} />
    </div>
  );
}
