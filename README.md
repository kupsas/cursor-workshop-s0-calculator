# Workshop Calculator

A calculator built for the **Cursor Workshop (Section 0)**. It uses **Next.js** (App Router), **TypeScript**, and **Tailwind CSS**. Attendees clone the repo, explore it with Cursor’s Ask mode, and make small edits to practice navigation, reading code, and git commits.

## How to run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

```bash
npm run build   # production build
npm run lint    # ESLint
```

## Folder structure

| Path | Role |
|------|------|
| [`src/app/page.tsx`](src/app/page.tsx) | Home page — renders the calculator shell |
| [`src/app/layout.tsx`](src/app/layout.tsx) | Root layout and document metadata |
| [`src/app/globals.css`](src/app/globals.css) | Global styles and theme tokens |
| [`src/components/Calculator.tsx`](src/components/Calculator.tsx) | State, button wiring, evaluation flow |
| [`src/components/Display.tsx`](src/components/Display.tsx) | Expression, result, fraction hint, cosmic overlay |
| [`src/components/ButtonGrid.tsx`](src/components/ButtonGrid.tsx) | Keypad layout (4 columns + full-width **+**) |
| [`src/lib/evaluate.ts`](src/lib/evaluate.ts) | Safe expression evaluation (BODMAS / parentheses) |
| [`src/lib/fractions.ts`](src/lib/fractions.ts) | Optional fraction hint next to decimals |
| [`src/lib/cosmic.ts`](src/lib/cosmic.ts) | `checkForCosmicSignificance()` — workshop easter egg |

**Hint:** There might be something hidden in this calculator. Use Cursor’s **Ask** mode to investigate the codebase and see if you can find it.

### Customizing the accent color (workshop exercise)

Operator keys use Tailwind **`bg-cyan-600`** / **`hover:bg-cyan-500`** in [`src/components/ButtonGrid.tsx`](src/components/ButtonGrid.tsx). Change those classes to your favorite color and save.

## Workshop exercise prompts

1. Use Cursor’s Ask mode to understand the folder structure. What does each file do?
2. Find the file that handles the calculation logic. How does it handle order of operations?
3. There’s something unusual in the codebase. Can you find it?
4. Change the calculator’s accent color from the current color to your favorite color. Commit your change.
5. Add a square root button to the calculator. Commit your change.
