"use client";

/**
 * 4-column calculator keypad. Operator keys use the accent color (see README
 * exercise: change `bg-cyan-*` to your favorite color).
 */

export type ButtonId =
  | "ac"
  | "c"
  | "backspace"
  | "lparen"
  | "rparen"
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "dot"
  | "divide"
  | "multiply"
  | "subtract"
  | "add"
  | "equals";

export type ButtonConfig = {
  label: string;
  id: ButtonId;
  variant: "digit" | "operator" | "control" | "wide";
  ariaLabel?: string;
};

const BUTTONS: ButtonConfig[] = [
  { label: "AC", id: "ac", variant: "control", ariaLabel: "All clear" },
  { label: "C", id: "c", variant: "control", ariaLabel: "Clear entry" },
  { label: "⌫", id: "backspace", variant: "control", ariaLabel: "Backspace" },
  { label: "(", id: "lparen", variant: "operator", ariaLabel: "Open parenthesis" },
  { label: ")", id: "rparen", variant: "operator", ariaLabel: "Close parenthesis" },
  { label: "7", id: "7", variant: "digit" },
  { label: "8", id: "8", variant: "digit" },
  { label: "9", id: "9", variant: "digit" },
  { label: "÷", id: "divide", variant: "operator", ariaLabel: "Divide" },
  { label: "4", id: "4", variant: "digit" },
  { label: "5", id: "5", variant: "digit" },
  { label: "6", id: "6", variant: "digit" },
  { label: "×", id: "multiply", variant: "operator", ariaLabel: "Multiply" },
  { label: "1", id: "1", variant: "digit" },
  { label: "2", id: "2", variant: "digit" },
  { label: "3", id: "3", variant: "digit" },
  { label: "−", id: "subtract", variant: "operator", ariaLabel: "Subtract" },
  { label: "0", id: "0", variant: "digit" },
  { label: ".", id: "dot", variant: "digit", ariaLabel: "Decimal point" },
  { label: "=", id: "equals", variant: "operator", ariaLabel: "Equals" },
];

type ButtonGridProps = {
  onButtonPress: (id: ButtonId) => void;
};

function variantClasses(variant: ButtonConfig["variant"]): string {
  const base =
    "h-14 rounded-xl text-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 active:scale-[0.98]";

  switch (variant) {
    case "digit":
      return `${base} bg-zinc-800 text-zinc-100 hover:bg-zinc-700`;
    case "operator":
      /* Workshop accent — swap cyan for your favorite hue (README exercise 4) */
      return `${base} bg-cyan-600 text-zinc-950 hover:bg-cyan-500`;
    case "control":
      return `${base} bg-zinc-700 text-zinc-100 hover:bg-zinc-600`;
    case "wide":
      return `${base} bg-cyan-600 text-zinc-950 hover:bg-cyan-500 col-span-4`;
    default:
      return base;
  }
}

export function ButtonGrid({ onButtonPress }: ButtonGridProps) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {BUTTONS.map((btn) => (
        <button
          key={btn.id}
          type="button"
          className={variantClasses(btn.variant)}
          aria-label={btn.ariaLabel ?? btn.label}
          onClick={() => onButtonPress(btn.id)}
        >
          {btn.label}
        </button>
      ))}
      <button
        type="button"
        className={variantClasses("wide")}
        aria-label="Add"
        onClick={() => onButtonPress("add")}
      >
        +
      </button>
    </div>
  );
}
