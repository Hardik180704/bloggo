"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  Check,
  PencilLine,
  Rocket,
  Share2,
  CircleCheck,
  type LucideIcon,
} from "lucide-react";
import { BorderBeam } from "@/components/ui/border-beam";

const DISMISSED_KEY = "bloggo-onboarding-dismissed";

const DISMISSED_EVENT = "bloggo:onboarding-dismissed";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(DISMISSED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(DISMISSED_EVENT, onChange);
  };
}

type Step = {
  label: string;
  done: boolean;
  icon: LucideIcon;
};

export function OnboardingCard({
  hasPosts,
  hasPublished,
}: {
  hasPosts: boolean;
  hasPublished: boolean;
}) {
  const dismissed = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(DISMISSED_KEY) === "1",
    () => false,
  );

  function hide() {
    localStorage.setItem(DISMISSED_KEY, "1");
    window.dispatchEvent(new Event(DISMISSED_EVENT));
  }

  if (dismissed) {
    return null;
  }

  const steps: Step[] = [
    { label: "Create your account", done: true, icon: Check },
    { label: "Write your first post", done: hasPosts, icon: PencilLine },
    { label: "Publish an article", done: hasPublished, icon: Rocket },
    { label: "Share it with the world", done: false, icon: Share2 },
  ];

  const nextStepIndex = steps.findIndex((step) => !step.done);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/80 bg-white/70 shadow-[0_2px_16px_oklch(0.585_0.233_277.117/0.06)] ring-1 ring-indigo-100/60 backdrop-blur">
      <BorderBeam
        className="rounded-2xl"
        colorFrom="#c7d2fe"
        colorTo="#a5d8fa"
        size={90}
        duration={9}
      />
      <div className="relative flex flex-col gap-6 md:flex-row">
        <button
          onClick={hide}
          className="animate-rise absolute right-4 top-4 text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
        >
          Hide
        </button>

        <ol className="flex-1 space-y-1 p-5">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = index === nextStepIndex;

            return (
              <li
                key={step.label}
                className={`flex items-center gap-3 rounded-2xl px-3 py-3 transition-colors ${
                  isActive
                    ? "bg-white/85 ring-1 ring-indigo-100"
                    : ""
                }`}
              >
                {step.done ? (
                  <CircleCheck className="size-5 shrink-0 text-emerald-500" />
                ) : (
                  <span
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      isActive
                        ? "bg-gradient-to-br from-indigo-500 to-violet-500 text-white shadow-sm"
                        : "border text-muted-foreground"
                    }`}
                  >
                    {index + 1}
                  </span>
                )}
                <span
                  className={
                    step.done
                      ? "text-muted-foreground line-through"
                      : isActive
                        ? "font-medium text-foreground"
                        : "text-foreground"
                  }
                >
                  {step.label}
                </span>
                {!step.done ? (
                  <Icon
                    className={`ml-auto size-4 ${isActive ? "text-primary" : "text-muted-foreground"}`}
                  />
                ) : null}
              </li>
            );
          })}
        </ol>

        <div className="relative hidden flex-1 flex-col items-stretch gap-5 bg-gradient-to-br from-indigo-50 via-sky-50 to-white p-5 md:flex">
          <div
            aria-hidden="true"
            className="animate-float-slow absolute right-2 top-2 size-32 rounded-full bg-white/80 blur-2xl"
          />
          <div className="relative flex-1 overflow-hidden rounded-2xl bg-white/80 p-4 shadow-xs ring-1 ring-indigo-100/70 backdrop-blur">
            <div className="flex h-full flex-col justify-between">
              <div className="flex items-start gap-2">
                <Check className="mt-0.5 size-4 text-emerald-500" />
                <div className="h-2 w-28 rounded-full bg-foreground/10" />
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3.5 w-24 self-start rounded-full bg-gradient-to-r from-indigo-400 to-violet-400" />
                <div className="ml-auto flex gap-1">
                  <span className="size-2 rounded-full bg-amber-300" />
                  <span className="size-2 rounded-full bg-emerald-400" />
                </div>
              </div>
              <div className="space-y-1.5">
                <div className="h-2 w-full rounded-full bg-foreground/10" />
                <div className="h-2 w-3/4 rounded-full bg-foreground/10" />
              </div>
            </div>
          </div>
          <div className="relative space-y-2">
            <h4 className="font-display text-lg font-bold leading-snug">
              Write, publish, and share{" "}
              <span className="font-script font-normal text-indigo-600">
                great posts
              </span>{" "}
              in minutes!
            </h4>
            <p className="text-sm text-muted-foreground">
              Everything you need to run your writing routine lives in this
              dashboard.
            </p>
            <Link
              href="/dashboard/posts/new"
              className="press inline-flex h-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-200/90 via-indigo-200/80 to-sky-200/70 px-4 text-sm font-medium text-indigo-900 ring-1 ring-white/80 shadow-[0_2px_12px_oklch(0.68_0.14_285/0.3)] transition-all hover:-translate-y-0.5 hover:shadow-[0_6px_18px_oklch(0.68_0.14_285/0.42)]"
            >
              New post
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
