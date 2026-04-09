"use client";

import { useCallback, useEffect, useState } from "react";
import { checkForCosmicSignificance } from "@/lib/cosmic";
import { evaluateExpression } from "@/lib/evaluate";
import { fractionHintForValue } from "@/lib/fractions";
import { ButtonGrid, type ButtonId } from "./ButtonGrid";
import { Display } from "./Display";

const DISPLAY_OPS = new Set(["+", "−", "×", "÷"]);

/** Pretty-print a numeric result for the main display line */
function formatResult(n: number): string {
  const rounded = Math.round(n * 1e12) / 1e12;
  if (Number.isInteger(rounded)) {
    return String(rounded);
  }
  return String(rounded);
}

/** If the expression ends with a lone `0` that starts a new number, the next digit replaces it */
function shouldReplaceLeadingZero(expr: string): boolean {
  if (expr.length === 0) {
    return false;
  }
  const last = expr[expr.length - 1];
  if (last !== "0") {
    return false;
  }
  if (expr.length === 1) {
    return true;
  }
  const prev = expr[expr.length - 2];
  return prev === "(" || DISPLAY_OPS.has(prev);
}

/** Only one `.` per numeric chunk at the tail of the expression */
function canAppendDot(expr: string): boolean {
  let i = expr.length - 1;
  while (i >= 0 && /[\d.]/.test(expr[i])) {
    i -= 1;
  }
  const tail = expr.slice(i + 1);
  if (tail.length === 0) {
    return true;
  }
  return !tail.includes(".");
}

function lastCharIsOperator(expr: string): boolean {
  const trimmed = expr.trimEnd();
  if (trimmed.length === 0) {
    return false;
  }
  return DISPLAY_OPS.has(trimmed[trimmed.length - 1]);
}

function appendOperator(expr: string, op: string): string {
  const t = expr.trimEnd();
  if (t.length === 0) {
    return op === "−" ? "−" : "";
  }
  if (lastCharIsOperator(t)) {
    return t.slice(0, -1) + op;
  }
  return t + op;
}

export function Calculator() {
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [lastValue, setLastValue] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cosmicQuote, setCosmicQuote] = useState<string | null>(null);
  const [cosmicFading, setCosmicFading] = useState(false);
  const [freshAfterEq, setFreshAfterEq] = useState(false);

  useEffect(() => {
    if (cosmicQuote === null) {
      return;
    }
    const fadeTimer = window.setTimeout(() => setCosmicFading(true), 1700);
    const hideTimer = window.setTimeout(() => {
      setCosmicQuote(null);
      setCosmicFading(false);
    }, 2100);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, [cosmicQuote]);

  const applyDigit = useCallback(
    (d: string) => {
      setError(null);
      setCosmicQuote(null);
      if (freshAfterEq) {
        setExpression(d);
        setResult(null);
        setLastValue(null);
        setFreshAfterEq(false);
        return;
      }
      setExpression((prev) => {
        if (shouldReplaceLeadingZero(prev)) {
          return prev.slice(0, -1) + d;
        }
        return prev + d;
      });
    },
    [freshAfterEq],
  );

  const applyDot = useCallback(() => {
    setError(null);
    setCosmicQuote(null);
    if (freshAfterEq) {
      setExpression("0.");
      setResult(null);
      setLastValue(null);
      setFreshAfterEq(false);
      return;
    }
    setExpression((prev) => {
      if (!canAppendDot(prev)) {
        return prev;
      }
      if (prev === "" || lastCharIsOperator(prev) || prev.endsWith("(")) {
        return `${prev}0.`;
      }
      return `${prev}.`;
    });
  }, [freshAfterEq]);

  const applyOperator = useCallback(
    (op: string) => {
      setError(null);
      setCosmicQuote(null);
      if (freshAfterEq && result !== null) {
        setExpression(result + op);
        setResult(null);
        setLastValue(null);
        setFreshAfterEq(false);
        return;
      }
      setExpression((prev) => {
        if (prev.trim() === "" && op === "−") {
          return "−";
        }
        if (prev.endsWith("(") && op === "−") {
          return `${prev}−`;
        }
        if (prev.trim() === "") {
          return prev;
        }
        return appendOperator(prev, op);
      });
    },
    [freshAfterEq, result],
  );

  const applyParen = useCallback(
    (ch: "(" | ")") => {
      setError(null);
      setCosmicQuote(null);
      if (freshAfterEq) {
        setExpression(ch);
        setResult(null);
        setLastValue(null);
        setFreshAfterEq(false);
        return;
      }
      setExpression((prev) => prev + ch);
    },
    [freshAfterEq],
  );

  const applyBackspace = useCallback(() => {
    setError(null);
    setCosmicQuote(null);
    setExpression((prev) => prev.slice(0, -1));
  }, []);

  const applyAllClear = useCallback(() => {
    setExpression("");
    setResult(null);
    setLastValue(null);
    setError(null);
    setCosmicQuote(null);
    setCosmicFading(false);
    setFreshAfterEq(false);
  }, []);

  /** Clear entry: wipe the top line; keep the last result visible (PRD: separate from AC) */
  const applyClearEntry = useCallback(() => {
    setExpression("");
    setError(null);
    setCosmicQuote(null);
    setFreshAfterEq(false);
  }, []);

  const applyEquals = useCallback(() => {
    setError(null);
    setCosmicQuote(null);
    const trimmed = expression.trim();
    if (trimmed === "") {
      setError("Nothing to evaluate");
      return;
    }

    const cosmic = checkForCosmicSignificance(expression);
    const ev = evaluateExpression(expression);
    if (!ev.ok) {
      setResult(null);
      setLastValue(null);
      setError(ev.error);
      setFreshAfterEq(false);
      return;
    }

    const formatted = formatResult(ev.value);
    setResult(formatted);
    setLastValue(ev.value);
    setFreshAfterEq(true);

    if (cosmic !== null) {
      setCosmicFading(false);
      setCosmicQuote(cosmic.quote);
    }
  }, [expression]);

  const onButtonPress = useCallback(
    (id: ButtonId) => {
      switch (id) {
        case "ac":
          applyAllClear();
          break;
        case "c":
          applyClearEntry();
          break;
        case "backspace":
          applyBackspace();
          break;
        case "lparen":
          applyParen("(");
          break;
        case "rparen":
          applyParen(")");
          break;
        case "dot":
          applyDot();
          break;
        case "equals":
          applyEquals();
          break;
        case "add":
          applyOperator("+");
          break;
        case "subtract":
          applyOperator("−");
          break;
        case "multiply":
          applyOperator("×");
          break;
        case "divide":
          applyOperator("÷");
          break;
        default:
          if (
            id === "0" ||
            id === "1" ||
            id === "2" ||
            id === "3" ||
            id === "4" ||
            id === "5" ||
            id === "6" ||
            id === "7" ||
            id === "8" ||
            id === "9"
          ) {
            applyDigit(id);
          }
      }
    },
    [
      applyAllClear,
      applyClearEntry,
      applyBackspace,
      applyParen,
      applyDot,
      applyEquals,
      applyOperator,
      applyDigit,
    ],
  );

  const fractionHint =
    lastValue !== null && error === null ? fractionHintForValue(lastValue) : null;

  return (
    <div className="w-full max-w-sm space-y-4">
      <Display
        expression={expression}
        result={result}
        error={error}
        fractionHint={fractionHint}
        cosmicQuote={cosmicQuote}
        cosmicFading={cosmicFading}
      />
      <ButtonGrid onButtonPress={onButtonPress} />
    </div>
  );
}
