"use client";

import { FileText, Sparkles } from "lucide-react";
import SmoothTab from "@/components/kokonutui/smooth-tab";
import { PostCard } from "@/components/post-card";
import { EmptyState } from "@/components/empty-state";
import type { Post } from "@/lib/api";

export function ArticleSections({
  myPosts,
  publishedPosts,
  authorName,
}: {
  myPosts: Post[];
  publishedPosts: Post[];
  authorName: string;
}) {
  return (
    <div className="space-y-4">
      <h2 className="flex items-center gap-4 font-display text-xl font-bold text-foreground">
        Articles
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-r from-indigo-200 to-transparent"
        />
      </h2>

      <SmoothTab
        className="max-w-none"
        label="Article lists"
        activeColor="bg-gradient-to-r from-indigo-500 to-violet-500"
        activeTextColor="text-white"
        items={[
          {
            id: "mine",
            title: "Yours",
            icon: FileText,
            content:
              myPosts.length === 0 ? (
                <EmptyState
                  icon={FileText}
                  title="No articles yet"
                  description="Your drafts and published posts will show up here. Start with a title and a rough idea — editing comes easy later."
                  actionLabel="Write your first post"
                  actionHref="/dashboard/posts/new"
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {myPosts.map((post) => (
                    <PostCard
                      key={post.id}
                      post={post}
                      authorName={authorName}
                      href={`/dashboard/posts/${post.id}/edit`}
                    />
                  ))}
                </div>
              ),
          },
          {
            id: "published",
            title: "Published",
            icon: Sparkles,
            content:
              publishedPosts.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="Nothing published yet"
                  description="The public feed shows the newest published posts from everyone on Bloggo. Publish one of your drafts to get it on the shelf."
                />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {publishedPosts.map((post) => (
                    <PostCard key={post.id} post={post} href={`/posts/${post.id}`} />
                  ))}
                </div>
              ),
          },
        ]}
      />
    </div>
  );
}
