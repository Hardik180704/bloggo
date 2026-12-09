"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setPostPublished } from "@/lib/api";

export function PublishToggle({
  postId,
  published,
  onChange,
}: {
  postId: number;
  published: boolean;
  onChange?: (published: boolean) => void;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function toggle() {
    setPending(true);
    try {
      await setPostPublished(postId, !published);
      toast.success(!published ? "Post published" : "Post unpublished");
      onChange?.(!published);
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not update the post",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant={!published ? "default" : "outline"}
      onClick={toggle}
      disabled={pending}
    >
      {pending ? (
        <Loader2 className="size-4 animate-spin" />
      ) : published ? (
        <EyeOff className="size-4" />
      ) : (
        <Eye className="size-4" />
      )}
      {pending ? "Working…" : published ? "Unpublish" : "Publish"}
    </Button>
  );
}
