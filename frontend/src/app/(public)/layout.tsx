import Link from "next/link";
import { BloggoWordmark } from "@/components/bloggo-logo";

export default function PublicLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <BloggoWordmark />
          <Link
            href="/dashboard"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Dashboard
          </Link>
        </div>
      </header>
      <main className="flex-1">
        <div className="mx-auto w-full max-w-5xl px-6 py-10">{children}</div>
      </main>
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Bloggo — a tiny Go + Next.js publishing demo
      </footer>
    </div>
  );
}
