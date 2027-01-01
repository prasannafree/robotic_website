"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap section">
      <h1 className="page-title">This page didn't load</h1>
      <p className="lead mt-6">Something went wrong on our side. Trying again often fixes it.</p>
      <button type="button" className="btn btn-fill mt-8" onClick={reset}>Try again</button>
    </div>
  );
}
