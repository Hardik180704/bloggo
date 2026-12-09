import Link from "next/link";
import { BookOpen } from "lucide-react";
import { type Post } from "@/lib/api";
import { timeAgo } from "@/lib/time";
import { PostStatusBadge } from "@/components/post-status-badge";

const COVER_GRADIENTS = [
  "from-indigo-100 via-violet-100 to-purple-100",
  "from-sky-100 via-indigo-100 to-violet-100",
  "from-fuchsia-100 via-pink-100 to-rose-100",
  "from-violet-100 via-purple-100 to-fuchsia-100",
  "from-rose-100 via-pink-100 to-indigo-100",
  "from-cyan-100 via-sky-100 to-indigo-100",
];

const ACCENTS = [
  "text-indigo-500",
  "text-sky-500",
  "text-fuchsia-500",
  "text-violet-500",
  "text-rose-500",
  "text-cyan-500",
];

function coverGradient(id: number): string {
  return COVER_GRADIENTS[id % COVER_GRADIENTS.length];
}

function wordCount(body: string): number {
  return body.split(/\s+/).filter(Boolean).length;
}

function readingMinutes(body: string): number {
  return Math.max(1, Math.round(wordCount(body) / 200));
}

export function PostCard({
  post,
  authorName,
  href,
}: {
  post: Post;
  /** Optional display name shown next to "Last Edited". */
  authorName?: string;
  /** Where the card links to; defaults to the public post page. */
  href?: string;
}) {
  const target = href ?? `/posts/${post.id}`;
  const initial = post.title.trim().charAt(0).toUpperCase() || "B";
  const accent = ACCENTS[post.id % ACCENTS.length];

  return (
    <Link
      href={target}
      className="press group flex flex-col overflow-hidden rounded-2xl border border-white/80 bg-card shadow-[0_2px_12px_oklch(0.585_0.233_277.117/0.06)] ring-1 ring-indigo-100/40 transition-all hover:-translate-y-1 hover:shadow-[0_14px_36px_-12px_oklch(0.585_0.233_277.117/0.28)]"
    >
      <div
        className={`relative flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${coverGradient(post.id)}`}
      >
        <div
          aria-hidden="true"
          className="absolute -top-10 -right-8 size-28 rounded-full bg-white/50 blur-xl transition-transform duration-500 group-hover:scale-125"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-12 -left-6 size-32 rounded-full bg-white/40 blur-xl transition-transform duration-500 group-hover:scale-125 [animation-delay:0.1s]"
        />
        <div
          aria-hidden="true"
          className="absolute top-3 left-4 space-y-1.5 opacity-70"
        >
          <div className="h-1.5 w-16 rounded-full bg-white/70" />
          <div className="h-1.5 w-10 rounded-full bg-white/50" />
        </div>

        <span
          className={`relative flex size-14 items-center justify-center rounded-full bg-white/85 font-display text-2xl font-bold ${accent} shadow-sm ring-1 ring-white transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
        >
          {initial}
        </span>

        <div className="absolute inset-x-0 top-3 flex justify-center">
          <PostStatusBadge post={post} />
        </div>

        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/75 px-2.5 py-1 font-mono text-[11px] text-muted-foreground ring-1 ring-white/80 backdrop-blur">
          <BookOpen className="size-3 text-primary" />
          {readingMinutes(post.body)} min read
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-foreground group-hover:text-primary">
          {post.title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {post.body}
        </p>
        <p className="mt-auto flex items-center gap-2 pt-1.5 font-mono text-xs text-muted-foreground">
          {authorName ? (
            <span className="flex size-5 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 to-violet-400 text-[9px] font-semibold text-white">
              {authorName.charAt(0).toUpperCase()}
            </span>
          ) : null}
          Edited {timeAgo(post.updated_at)}
        </p>
      </div>
    </Link>
  );
}
