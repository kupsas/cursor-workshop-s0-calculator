import { Calculator } from "@/components/Calculator";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center bg-zinc-950 px-4 py-12">
      <div className="mb-6 text-center">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-100">
          Workshop Calculator
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Section 0 — order of operations, fractions hint, and one cosmic joke.
        </p>
      </div>
      <Calculator />
    </div>
  );
}
