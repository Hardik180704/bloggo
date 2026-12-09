import Link from "next/link";
import { BookOpen, Eye, Files, ShieldCheck, MousePointerClick } from "lucide-react";
import { BloggoWordmark } from "@/components/bloggo-logo";

const FEATURES = [
  {
    icon: Files,
    title: "Drafts that stay drafts",
    description:
      "Every new post starts private. Iterate as much as you want before it goes live.",
  },
  {
    icon: MousePointerClick,
    title: "One-click publishing",
    description:
      "Flip a switch to publish — flip it again to pull a post back from the feed.",
  },
  {
    icon: BookOpen,
    title: "A public feed",
    description:
      "Readers browse the latest published posts from every author on one page.",
  },
  {
    icon: ShieldCheck,
    title: "Sessions done right",
    description:
      "Cookie sessions with hashed server-side tokens, bcrypt passwords, and CSRF origin checks.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <BloggoWordmark />
          <nav className="flex items-center gap-2">
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative isolate overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-mesh-soft"
          />
          <div className="mx-auto w-full max-w-5xl px-6 py-24 text-center">
            <span
              className="animate-rise inline-flex items-center gap-1.5 rounded-full border border-indigo-200/60 bg-white/70 px-3.5 py-1 text-xs font-medium text-indigo-600 shadow-xs backdrop-blur"
            >
              <Eye className="size-3.5 text-primary" />
              Built with Go + Next.js
            </span>
            <h1 className="animate-rise mx-auto mt-6 max-w-2xl font-display text-5xl font-bold leading-tight tracking-tight [animation-delay:80ms]">
              Write, publish, repeat —{" "}
              <span className="font-script font-normal text-primary">
                Bloggo
              </span>
            </h1>
            <p
              className="animate-rise mx-auto mt-5 max-w-xl text-lg text-muted-foreground [animation-delay:160ms]"
            >
              A tiny publishing platform where drafts stay private, publishing
              is one click away, and your writing workflow lives in a single
              clean dashboard.
            </p>
            <div className="animate-rise mt-8 flex justify-center gap-3 [animation-delay:240ms]">
              <Link
                href="/register"
                className="press inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 px-6 font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:shadow-indigo-500/40"
              >
                Create your account
              </Link>
              <Link
                href="/explore"
                className="press inline-flex h-11 items-center justify-center rounded-xl border border-indigo-200/70 bg-white/80 px-6 font-medium backdrop-blur transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                Explore the feed
              </Link>
            </div>
          </div>
        </section>

        <section className="relative">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-mesh-soft opacity-60"
          />
          <div className="mx-auto grid w-full max-w-5xl gap-5 px-6 py-16 sm:grid-cols-2">
            {FEATURES.map((feature, index) => (
              <div
                key={feature.title}
                className={`animate-rise rounded-2xl border border-border/70 bg-card/80 p-6 shadow-xs backdrop-blur transition-all hover:-translate-y-0.5 hover:shadow-md ${
                  ["[animation-delay:0ms]", "[animation-delay:70ms]", "[animation-delay:140ms]", "[animation-delay:210ms]"][index]
                }`}
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 text-primary ring-1 ring-primary/15">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-4 font-display text-lg font-bold">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Bloggo — powered by a framework-free Go API
      </footer>
    </div>
  );
}
