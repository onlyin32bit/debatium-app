import { Suspense } from "react";

function Spinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50/30">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-4 border-primary-100" />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-300 animate-spin" />
        </div>
        <p className="text-sm font-medium text-primary-400 animate-pulse">Loading...</p>
      </div>
    </div>
  );
}

export function LazyLoader({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Spinner />}>{children}</Suspense>;
}
