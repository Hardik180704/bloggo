import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { PostStatusBadge } from "@/components/post-status-badge";
import { fetchPostById } from "@/lib/api-server";
import { timeAgo } from "@/lib/time";

export async function generateMetadata(
  props: PageProps<"/posts/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;

  try {
    const post = await fetchPostById(id);
    if (post) {
      return { title: post.title, description: post.body.slice(0, 150) };
    }
  } catch {
    // fall through to a generic title
  }

  return { title: "Post" };
}

export default async function PublicPostPage(
  props: PageProps<"/posts/[id]">,
) {
  const { id } = await props.params;

  let post = null;

  try {
    post = await fetchPostById(id);
  } catch {
    // surfaced as notFound below for simplicity
  }

  if (!post) {
    notFound();
  }

  return (
    <article className="animate-rise mx-auto max-w-2xl">
      <PostStatusBadge post={post} />
      <h1 className="mt-4 font-display text-4xl font-bold leading-tight tracking-tight">
        {post.title}
      </h1>
      <p className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
        <CalendarDays className="size-4" />
        Published {timeAgo(post.created_at)} · Updated{" "}
        {timeAgo(post.updated_at)}
      </p>
      <hr className="my-8 border-border" />
      <div className="text-lg leading-relaxed text-foreground/90 whitespace-pre-wrap">
        {post.body}
      </div>
    </article>
  );
}
