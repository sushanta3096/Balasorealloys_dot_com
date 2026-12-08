"use client";

import { RefreshCw } from "lucide-react";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-x py-24">
      <div className="card mx-auto max-w-xl p-10 text-center">
        <h1 className="text-2xl font-bold">Something went wrong</h1>
        <p className="mt-2 text-ink-500">This page could not be loaded right now. Please try again in a moment.</p>
        <button type="button" onClick={reset} className="btn-gold mt-6"><RefreshCw className="h-4 w-4" /> Try again</button>
      </div>
    </div>
  );
}
