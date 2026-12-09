import type { Metadata } from "next";
import { ArrowUpRight, BookOpen, Files, PenLine } from "lucide-react";
import Link from "next/link";
import { ArticleSections } from "@/components/article-sections";
import { OnboardingCard } from "@/components/onboarding-card";
import { RollingCount } from "@/components/rolling-count";
import {
  fetchMyPosts,
  fetchPublishedPosts,
  getSessionUser,
} from "@/lib/api-server";
import type { Post, User } from "@/lib/api";

export const metadata: Metadata = {
  title: "Home",
};

export default async function DashboardPage() {
  const user: User | null = await getSessionUser();

  if (!user) {
    // The dashboard layout performs the same check; this keeps types honest.
    return null;
  }

  const [myPosts, publishedPosts] = await Promise.all([
    fetchMyPosts()
      .then((posts) => posts ?? [])
      .catch(() => [] as Post[]),
    fetchPublishedPosts().catch(() => [] as Post[]),
  ]);

  const publishedCount = myPosts.filter(
    (post) => post.published === "true",
  ).length;
  const hoursSaved = Math.max(1, myPosts.length) * 3;

  const quickActions = [
    {
      title: "New post",
      description: "Start a fresh draft in seconds",
      href: "/dashboard/posts/new",
      icon: PenLine,
    },
    {
      title: "My posts",
      description: "Drafts and published posts side by side",
      href: "/dashboard/my-posts",
      icon: Files,
    },
    {
      title: "Explore",
      description: "Read the latest from the public feed",
      href: "/explore",
      icon: BookOpen,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="animate-rise sticky top-0 z-30 -mx-6 -mt-10 border-b border-border/60 bg-background/80 px-6 py-4 backdrop-blur-xl [mask-image:linear-gradient(to_bottom,black_82%,transparent)] md:-mx-10 md:px-10">
        <p className="font-mono text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {new Date().toLocaleDateString("en-US", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}{" "}
          · your writing desk
        </p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-foreground">
          Hi {user.name},{" "}
          <span className="font-script text-3xl font-normal text-primary">
            welcome back
          </span>
          <span aria-hidden="true"> 👋</span>
        </h1>
        <div className="mt-3 text-muted-foreground">
          Congratulations — you&apos;ve saved{" "}
          <RollingCount
            value={hoursSaved}
            className="inline-flex align-baseline font-semibold text-primary"
          />{" "}
          <span className="font-semibold text-primary underline-offset-4">
            hours
          </span>{" "}
          worth of writing time by using Bloggo!
        </div>
      </header>

      <div className="animate-rise [animation-delay:80ms]">
        <OnboardingCard
          hasPosts={myPosts.length > 0}
          hasPublished={publishedCount > 0}
        />
      </div>

      <section className="animate-rise grid gap-4 sm:grid-cols-3 [animation-delay:160ms]">
        {quickActions.map((action) => (
          <Link
            key={action.title}
            href={action.href}
            className="press group flex items-center gap-4 rounded-2xl border border-white/80 bg-white/70 p-4 shadow-[0_2px_12px_oklch(0.585_0.233_277.117/0.06)] ring-1 ring-indigo-100/60 backdrop-blur transition-all hover:-translate-y-1 hover:bg-white hover:shadow-[0_10px_28px_-10px_oklch(0.585_0.233_277.117/0.28)]"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-sky-100 text-primary ring-1 ring-indigo-100 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <action.icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block font-medium text-foreground">
                {action.title}
              </span>
              <span className="block text-sm text-muted-foreground">
                {action.description}
              </span>
            </span>
            <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted-foreground opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-80" />
          </Link>
        ))}
      </section>

      <div className="animate-rise [animation-delay:240ms]">
        <ArticleSections
          myPosts={myPosts}
          publishedPosts={publishedPosts}
          authorName={user.name}
        />
      </div>
    </div>
  );
}
