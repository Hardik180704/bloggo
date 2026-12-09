import type { Metadata } from "next";
import { Compass } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { PostCard } from "@/components/post-card";
import { fetchPublishedPosts } from "@/lib/api-server";
import type { Post } from "@/lib/api";

export const metadata: Metadata = {
  title: "Explore",
};

export default async function ExplorePage() {
  let posts: Post[] = [];
  let failed = false;

  try {
    posts = await fetchPublishedPosts();
  } catch {
    failed = true;
  }

  return (
    <div className="space-y-8">
      <header className="space-y-1">
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Explore
        </h1>
        <p className="text-muted-foreground">
          The latest 50 published posts from every Bloggo author.
        </p>
      </header>

      {failed ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          Could not reach the API — is the Go server running?
        </p>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="Nothing published yet"
          description="When someone publishes a post it lands here instantly for the whole world to read."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, index) => (
            <div
              key={post.id}
              className={`animate-rise ${
                ["[animation-delay:0ms]", "[animation-delay:60ms]", "[animation-delay:120ms]"][index % 3]
              }`}
            >
              <PostCard post={post} href={`/posts/${post.id}`} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
