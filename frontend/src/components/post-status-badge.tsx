import { Badge } from "@/components/ui/badge";
import { isPublished, type Post } from "@/lib/api";

export function PostStatusBadge({ post }: { post: Post }) {
  const published = isPublished(post);

  return (
    <Badge
      className={`gap-1.5 border-transparent px-2.5 py-1 font-medium shadow-sm ${
        published
          ? "bg-emerald-100 text-emerald-700"
          : "bg-amber-100 text-amber-700"
      }`}
    >
      <span
        className={`size-1.5 rounded-full ${
          published ? "bg-emerald-600" : "bg-amber-600"
        }`}
      />
      {published ? "Published" : "Draft"}
    </Badge>
  );
}
