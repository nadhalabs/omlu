import { AuthErrorPresentation } from "@/lib/authError";

export function AuthErrorAlert({ error, loading, onRetry }: { error: AuthErrorPresentation; loading: boolean; onRetry: () => void }) {
  return (
    <div role="alert" aria-live="assertive" className="mb-4 rounded-lg border border-[var(--omlu-destructive-border)] bg-[var(--omlu-destructive-background)] p-4 text-sm text-[var(--omlu-destructive-text)]">
      {error.title && <h2 className="font-black">{error.title}</h2>}
      <p className={error.title ? "mt-1 font-semibold" : "font-semibold"}>{error.message}</p>
      {error.retryable && (
        <button type="button" onClick={onRetry} disabled={loading} className="omlu-landing-button omlu-landing-button-secondary mt-3">
          {loading ? "Trying again..." : "Try again"}
        </button>
      )}
    </div>
  );
}
