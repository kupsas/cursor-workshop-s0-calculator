"use client";

/**
 * Calculator screen: expression on top, result below, optional fraction hint,
 * and the cosmic quote overlay when the existential easter egg fires.
 */

type DisplayProps = {
  /** What the user is currently typing */
  expression: string;
  /** Result string after "="; null until evaluated */
  result: string | null;
  /** Evaluation error message */
  error: string | null;
  /** e.g. "1/3" when the decimal is very close to a simple fraction */
  fractionHint: string | null;
  /** Active cosmic quote, or null when hidden */
  cosmicQuote: string | null;
  /** When true, the quote is fading out (CSS handles opacity) */
  cosmicFading: boolean;
};

export function Display({
  expression,
  result,
  error,
  fractionHint,
  cosmicQuote,
  cosmicFading,
}: DisplayProps) {
  const expressionLine = expression.trim() === "" ? "0" : expression;
  const showResult = result !== null && error === null;

  return (
    <div
      className="relative min-h-[7.5rem] rounded-xl bg-zinc-900/80 px-4 py-3 text-right ring-1 ring-zinc-700"
      role="status"
      aria-live="polite"
    >
      {/* Current expression (top) */}
      <div
        className="break-all font-mono text-lg text-zinc-400 tabular-nums"
        data-testid="display-expression"
      >
        {expressionLine}
      </div>

      {/* Result or error (middle) */}
      <div
        className="mt-1 min-h-[2.25rem] break-all font-mono text-3xl font-semibold tabular-nums text-zinc-100"
        data-testid="display-result"
      >
        {error !== null ? (
          <span className="text-sm text-red-400">{error}</span>
        ) : showResult ? (
          result
        ) : (
          <span className="text-zinc-600"> </span>
        )}
      </div>

      {/* Fraction hint (PRD: show "1/3" somewhere alongside decimals) */}
      {fractionHint !== null && error === null && (
        <div
          className="mt-1 font-mono text-sm text-cyan-400/90"
          aria-label={`Close fraction form: ${fractionHint}`}
        >
          ≈ {fractionHint}
        </div>
      )}

      {/* Cosmic overlay: brief philosophical interlude before settling on 42 */}
      {cosmicQuote !== null && (
        <div
          className={`pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-zinc-950/85 px-3 text-center transition-opacity duration-300 ${
            cosmicFading ? "opacity-0" : "opacity-100"
          }`}
        >
          <p className="text-balance font-serif text-base italic leading-snug text-cyan-200">
            {cosmicQuote}
          </p>
        </div>
      )}
    </div>
  );
}
