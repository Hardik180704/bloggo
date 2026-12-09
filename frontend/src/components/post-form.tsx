"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, type Post } from "@/lib/api";
import { createPost, updatePost } from "@/lib/api";

type PostFormPost = Omit<Post, "published" | "created_at" | "updated_at">;

export function PostForm({
  mode,
  post,
}: {
  mode: "create" | "edit";
  post?: PostFormPost;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [body, setBody] = useState(post?.body ?? "");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const titleError =
    touched && (title.trim().length < 1 || title.trim().length > 200)
      ? "Title must be 1–200 characters after trimming."
      : null;
  const bodyError =
    touched && (body.trim().length < 1 || body.trim().length > 10000)
      ? "Body must be 1–10 000 characters after trimming."
      : null;

  const valid = !titleError && !bodyError && title.trim() && body.trim();

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTouched(true);

    if (!valid) {
      return;
    }

    setPending(true);
    setError(null);

    const input = { title: title.trim(), body: body.trim() };

    try {
      if (mode === "create") {
        const created = await createPost(input);
        toast.success("Draft created");
        router.push(`/dashboard/posts/${created.id}/edit`);
        router.refresh();
      } else {
        await updatePost(post!.id, input);
        toast.success("Post saved");
        setTouched(false);
        router.refresh();
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 0) {
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Could not save the post");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="A punchy title for your post"
          maxLength={200}
          required
        />
        {titleError ? (
          <p className="text-sm text-destructive">{titleError}</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            {200 - title.trim().length} characters left
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="body">Body</Label>
        <Textarea
          id="body"
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder="Write your thoughts…"
          rows={16}
          className="resize-y leading-relaxed"
          required
        />
        {bodyError ? (
          <p className="text-sm text-destructive">{bodyError}</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            {body.trim().length} / 10 000 characters
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {pending
            ? mode === "create"
              ? "Creating…"
              : "Saving…"
            : mode === "create"
              ? "Create post"
              : "Save changes"}
        </Button>
        <p className="text-xs text-muted-foreground">
          {mode === "create"
            ? "New posts start as drafts — publish them when ready."
            : "Autosave is not enabled — remember to save!"}
        </p>
      </div>
    </form>
  );
}
