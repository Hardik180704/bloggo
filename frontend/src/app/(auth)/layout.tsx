import Link from "next/link";
import { PenLine, Rocket, ShieldCheck, Sparkles } from "lucide-react";
import { BloggoWordmark } from "@/components/bloggo-logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-16">
        <header className="animate-rise">
          <BloggoWordmark />
        </header>
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm animate-rise [animation-delay:90ms]">
            {children}
          </div>
        </div>
        <footer className="text-center text-xs text-muted-foreground">
          Powered by a tiny Go API ·{" "}
          <Link
            href="https://github.com/Hardik180704/go-server-basics"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            view the backend
          </Link>
        </footer>
      </div>

      <div className="relative hidden overflow-hidden bg-gradient-to-br from-indigo-100 via-sky-50 to-white lg:block">
        <div
          aria-hidden="true"
          className="animate-drift absolute -left-28 -top-32 size-[30rem] rounded-full bg-gradient-to-br from-blue-200/70 to-indigo-200/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-drift absolute -bottom-36 -right-24 size-[26rem] rounded-full bg-gradient-to-tr from-indigo-200/80 to-sky-100/50 blur-3xl [animation-delay:-7s]"
        />
        <div
          aria-hidden="true"
          className="animate-float-slow absolute left-[38%] top-[30%] size-72 rounded-full bg-white/90 blur-2xl [animation-delay:-3s]"
        />

        <div className="relative flex h-full flex-col justify-center gap-9 px-14 text-indigo-950">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3.5 py-1.5 text-xs font-medium text-indigo-600 ring-1 ring-indigo-200/70 backdrop-blur">
              <Sparkles className="size-3.5" />
              Publishing, distilled to the essentials
            </span>
            <h2 className="max-w-md font-display text-[2.6rem] font-bold leading-[1.15] tracking-tight">
              Where your words
              <br />
              find their{" "}
              <span className="font-script font-normal text-indigo-600">
                readers.
              </span>
            </h2>
          </div>

          <ul className="max-w-md space-y-3">
            {[
              {
                icon: PenLine,
                text: "Draft and edit posts with a clean, focused form",
                delay: "[animation-delay:240ms]",
              },
              {
                icon: Rocket,
                text: "Publish with one click — unpublish just as fast",
                delay: "[animation-delay:330ms]",
              },
              {
                icon: ShieldCheck,
                text: "Sessions protected with hashed tokens and secure cookies",
                delay: "[animation-delay:420ms]",
              },
            ].map((item) => (
              <li
                key={item.text}
                className={`animate-rise flex items-center gap-3.5 rounded-2xl bg-white/75 py-3.5 pl-3.5 pr-5 shadow-[0_2px_12px_oklch(0.585_0.233_277.117/0.08)] ring-1 ring-white/80 backdrop-blur ${item.delay}`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-100 to-sky-100 text-indigo-600 ring-1 ring-indigo-100">
                  <item.icon className="size-4.5" />
                </span>
                <span className="text-sm font-medium text-indigo-950/90">
                  {item.text}
                </span>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3 pl-1">
            <span className="font-script text-2xl text-indigo-600">
              Bloggo
            </span>
            <span className="text-[0.65rem] font-medium tracking-[0.22em] text-indigo-400 uppercase">
              write · publish · repeat
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
