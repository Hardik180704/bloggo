import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PostForm } from "@/components/post-form";

export const metadata: Metadata = {
  title: "New post",
};

export default function NewPostPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to dashboard
      </Link>

      <header className="space-y-1">
        <h1 className="font-display text-2xl font-bold tracking-tight">
          New post
        </h1>
        <p className="text-muted-foreground">
          Saved as a draft first — publish it when you&apos;re happy with it.
        </p>
      </header>

      <PostForm mode="create" />
    </div>
  );
}
