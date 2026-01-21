import React from "react";
import { isRouteErrorResponse, useRouteError, Link } from "react-router-dom";

export function AppErrorBoundary() {
  const err = useRouteError();

  let title = "Something went sideways";
  let message = "An unexpected error occurred.";

  if (isRouteErrorResponse(err)) {
    title = `Route Error: ${err.status}`;
    message = err.statusText || message;
  } else if (err instanceof Error) {
    message = err.message;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="max-w-lg w-full rounded-2xl bg-white ring-1 ring-slate-200 p-6">
        <div className="text-lg font-semibold text-slate-900">{title}</div>
        <div className="mt-2 text-sm text-slate-600">{message}</div>

        <div className="mt-5 flex items-center gap-2">
          <Link
            to="/uas"
            className="rounded-xl px-3 py-2 text-sm font-semibold ring-1 ring-slate-200 bg-white hover:bg-slate-50"
          >
            Go to UAS
          </Link>
          <button
            className="rounded-xl px-3 py-2 text-sm font-semibold bg-slate-900 text-white"
            onClick={() => window.location.reload()}
          >
            Reload
          </button>
        </div>
      </div>
    </div>
  );
}