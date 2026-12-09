import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import type { User } from "@/lib/api";
import { fetchMyPosts, getSessionUser } from "@/lib/api-server";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({
  children,
}: LayoutProps<"/">) {
  const user: User | null = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  let stats: { total: number; published: number } | null = null;

  try {
    const mine = await fetchMyPosts();
    if (mine) {
      stats = {
        total: mine.length,
        published: mine.filter((post) => post.published === "true").length,
      };
    }
  } catch {
    stats = null;
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <AppSidebar user={user} stats={stats} />
      <main className="relative min-w-0 flex-1 overflow-clip">
        <div
          aria-hidden="true"
          className="animate-drift pointer-events-none absolute -top-40 left-[70%] -z-10 size-[34rem] rounded-full bg-gradient-to-br from-indigo-100/80 via-sky-100/60 to-transparent blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-[12%] -z-10 size-80 rounded-full bg-gradient-to-br from-violet-100/70 to-transparent blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-6xl px-6 py-10 md:px-10">
          {children}
        </div>
      </main>
    </div>
  );
}
