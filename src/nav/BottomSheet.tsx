export function BottomSheet({
  state,
  onClose,
  onExpand,
  onPeek,
  title = "Selected Track",
  subtitle,
  children,
}: {
  state: "closed" | "peek" | "full";
  onClose: () => void;
  onExpand: () => void;
  onPeek: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const open = state !== "closed";
  const heightClass =
    state === "peek" ? "max-h-[22dvh] sm:max-h-[24dvh]" : "max-h-[60dvh] sm:max-h-[65dvh]";

  return (
    <>
      <button
        type="button"
        aria-label="Close selected panel"
        onClick={onClose}
        className={[
          "fixed inset-0 z-60  transition",
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
        ].join(" ")}
      />

      <div
        className={[
          "fixed left-0 right-0 bottom-0 z-90",
          "transition-transform duration-200 ease-out",
          open ? "translate-y-0" : "translate-y-full",
        ].join(" ")}
      >
        <div className="mx-auto w-full max-w-6xl xl:max-w-none px-4 xl:px-6 pb-4">
          <div
            className={[
              "rounded-2xl bg-white/95 backdrop-blur ring-1 ring-slate-200 shadow-xl overflow-hidden",
              heightClass,
              "flex flex-col",
            ].join(" ")}
          >
            {/* Handle */}
            <div className="shrink-0 pt-2">
              <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-200" />
              <div className="mt-2 px-4 flex items-center justify-between">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">{title}</div>
                  {subtitle ? <div className="text-xs text-slate-500 truncate">{subtitle}</div> : null}
                </div>

                <div className="flex items-center gap-2">
                  {state === "peek" ? (
                    <button
                      onClick={onExpand}
                      className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    >
                      Expand
                    </button>
                  ) : (
                    <button
                      onClick={onPeek}
                      className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    >
                      Peek
                    </button>
                  )}

                  <button
                    onClick={onClose}
                    className="rounded-xl px-3 py-2 text-xs font-semibold ring-1 ring-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-auto p-4">{children}</div>
          </div>
        </div>
      </div>
    </>
  );
}