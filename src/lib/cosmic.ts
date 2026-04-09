import { normalizeExpression } from "./evaluate";

/**
 * When the user evaluates exactly "42" with no operators, we celebrate with a
 * Hitchhiker's Guide easter egg. The UI shows the quote briefly, then settles
 * back to plain 42.
 */
export type CosmicResult = {
  /** One of the rotating philosophical one-liners */
  quote: string;
};

const COSMIC_QUOTES = [
  "The answer to life, the universe, and everything.",
  "But what was the question?",
  "Deep Thought computed for 7.5 million years for this.",
  "You already knew, didn't you?",
  "Congratulations. You've solved existence.",
] as const;

/**
 * Returns a random cosmic quote when the expression is *only* the number 42
 * (no arithmetic). Otherwise returns null so the calculator behaves normally.
 *
 * @param expression - What the user typed on the display before pressing "="
 * @param evaluatedValue - Reserved for future cosmic rules; ignored today
 */
export function checkForCosmicSignificance(
  expression: string,
  evaluatedValue?: number,
): CosmicResult | null {
  void evaluatedValue; // reserved for future cosmic rules; keeps the public API stable
  const normalized = normalizeExpression(expression);

  // Must be exactly the integer 42 — no operators, no decimals, no parens.
  if (normalized !== "42") {
    return null;
  }

  const idx = Math.floor(Math.random() * COSMIC_QUOTES.length);
  return { quote: COSMIC_QUOTES[idx] };
}
