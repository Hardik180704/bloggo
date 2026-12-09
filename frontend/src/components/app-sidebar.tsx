"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Files,
  HelpCircle,
  House,
  PenLine,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { BloggoWordmark } from "@/components/bloggo-logo";
import { UserMenu } from "@/components/user-menu";
import { BorderBeam } from "@/components/ui/border-beam";
import { RollingCount } from "@/components/rolling-count";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: House },
  { href: "/dashboard/my-posts", label: "My posts", icon: Files },
  { href: "/explore", label: "Explore", icon: Compass },
];

export function AppSidebar({
  user,
  stats,
}: {
  user: { name: string; email: string };
  stats?: { total: number; published: number } | null;
}) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-4 md:flex">
      <div className="px-1 py-1">
        <BloggoWordmark />
      </div>

      <nav className="mt-6 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "press group flex items-center gap-3 rounded-2xl px-2.5 py-2 text-sm transition-all duration-200",
                active
                  ? "bg-white/90 font-medium text-foreground shadow-[0_2px_10px_oklch(0.585_0.233_277.117/0.09)] ring-1 ring-indigo-100/80"
                  : "text-muted-foreground hover:bg-white/60 hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors duration-200",
                  active
                    ? "bg-gradient-to-br from-indigo-100 to-sky-100 text-primary ring-1 ring-indigo-100"
                    : "bg-foreground/[0.04] text-muted-foreground group-hover:text-primary",
                )}
              >
                <item.icon className="size-4.5" />
              </span>
              {item.label}
              <span
                aria-hidden="true"
                className={cn(
                  "ml-auto size-1.5 rounded-full bg-primary transition-opacity",
                  active ? "opacity-100" : "opacity-0",
                )}
              />
            </Link>
          );
        })}
      </nav>

      <p className="mt-8 px-2.5 text-[0.65rem] font-semibold tracking-[0.18em] text-muted-foreground/80 uppercase">
        Shortcuts
      </p>
      <Link
        href="/dashboard/posts/new"
        className="press mt-2 flex h-10 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-violet-200/90 via-indigo-200/80 to-sky-200/70 text-sm font-medium text-indigo-900 ring-1 ring-white/80 shadow-[0_2px_12px_oklch(0.68_0.14_285/0.3)] transition-all hover:-translate-y-0.5 hover:shadow-[0_6px_18px_oklch(0.68_0.14_285/0.42)]"
      >
        <PenLine className="size-4" />
        New post
      </Link>

      <div className="mt-auto space-y-2.5">
        {stats && stats.total > 0 ? (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-50/90 via-sky-50/70 to-white p-3.5 ring-1 ring-indigo-100/70">
            <BorderBeam
              className="rounded-2xl"
              colorFrom="#a5d8fa"
              colorTo="#ddd6fe"
              size={70}
              duration={11}
            />
            <p className="font-mono text-[0.6rem] font-medium tracking-[0.18em] text-indigo-400 uppercase">
              Writing stats
            </p>
            <div className="mt-1.5 flex items-baseline gap-1.5 font-display text-xl font-bold text-foreground">
              <RollingCount value={stats.total} className="font-display" />
              <span className="text-xs font-normal text-muted-foreground">
                post{stats.total === 1 ? "" : "s"} written
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {stats.published} published ·{" "}
              {stats.total - stats.published} in drafts
            </p>
          </div>
        ) : null}

        <a
          href="https://github.com/Hardik180704/go-server-basics"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 rounded-2xl px-2.5 py-2 text-sm text-muted-foreground transition-colors hover:bg-white/60 hover:text-foreground"
        >
          <HelpCircle className="size-4.5" />
          Help &amp; Support
        </a>

        <UserMenu user={user} />
      </div>
    </aside>
  );
}
