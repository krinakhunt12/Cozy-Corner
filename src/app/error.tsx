"use client";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="py-16 text-center">
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3">Please try again in a moment.</p>
      <button className="btn mt-6" onClick={() => retry()}>Try again</button>
    </div>
  );
}
