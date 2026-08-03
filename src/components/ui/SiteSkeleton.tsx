import { Skeleton } from "@/components/ui/Skeleton";

const NAV_LINKS = ["Home", "About", "Products", "Announcements", "Contact"];

export function SiteSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="sticky top-0 z-40 border-b border-slate-200/60 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Skeleton className="h-9 w-40" />
          <div className="hidden items-center gap-7 lg:flex">
            {NAV_LINKS.map((_, i) => (
              <Skeleton key={i} className="h-4 w-20" />
            ))}
            <Skeleton className="h-11 w-32 rounded-full" />
          </div>
          <Skeleton className="h-10 w-10 rounded-full lg:hidden" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mt-8 h-72 rounded-[2rem] border border-slate-100 bg-white p-8 shadow-soft sm:h-80 lg:mt-10 dark:border-slate-800 dark:bg-slate-900">
          <Skeleton className="h-4 w-32 rounded-full" />
          <Skeleton className="mt-6 h-10 w-full max-w-lg" />
          <Skeleton className="mt-3 h-10 w-2/3 max-w-md" />
          <Skeleton className="mt-8 h-5 w-full max-w-xl" />
          <div className="mt-10 flex gap-3">
            <Skeleton className="h-12 w-40 rounded-full" />
            <Skeleton className="h-12 w-40 rounded-full" />
          </div>
        </div>

        <div className="mt-10 text-center">
          <Skeleton className="mx-auto h-4 w-24 rounded-full" />
          <Skeleton className="mx-auto mt-3 h-9 w-80 max-w-full" />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 pb-16 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <Skeleton className="aspect-[4/3] w-full" />
              <Skeleton className="mt-4 h-5 w-3/4" />
              <Skeleton className="mt-3 h-4 w-full" />
              <Skeleton className="mt-2 h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
