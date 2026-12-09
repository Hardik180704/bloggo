import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Text-only wordmark: "Bloggo" in the cursive display font, with a
 * dot accent. Edit it here once — every page renders this component.
 */
export function BloggoWordmark({
  href = "/",
  className = "",
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-0.5", className)}>
      <span className="font-script text-[1.55rem] leading-none text-foreground">
        Bloggo
      </span>
      <span
        aria-hidden="true"
        className="size-[0.3rem] rounded-full bg-primary"
      />
    </Link>
  );
}
