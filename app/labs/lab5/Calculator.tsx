"use client";

import { useState } from "react";

const symbols = { add: "+", subtract: "-", multiply: "×", divide: "÷" };
type Operation = keyof typeof symbols;

export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [operation, setOperation] = useState<Operation>("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const calculate = async (selectedOperation: Operation) => {
    setResult("");
    setError("");
    if (!a || !b) return;

    setPending(true);
    try {
      const query = new URLSearchParams({ a, b, operation: selectedOperation });
      const response = await fetch(`/api/lab5/calculator?${query}`);
      const data = await response.json();
      if (!response.ok) {
        setError(data.error);
        return;
      }
      setResult(`${data.a} ${symbols[selectedOperation]} ${data.b} = ${data.result}`);
    } catch {
      setError("Unable to calculate");
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="mt-4 space-y-4">
      <h4 className="font-semibold">Calculator (Next.js Web API)</h4>
      <form className="flex flex-col items-start gap-2" onSubmit={(event) => {
        event.preventDefault();
        calculate(operation);
      }}>
        <label>A: <input type="number" step="any" placeholder="A" value={a}
          className="rounded border border-gray-300 px-2" disabled={pending}
          onChange={(event) => setA(event.target.value)} /></label>
        <label>B: <input type="number" step="any" placeholder="B" value={b}
          className="rounded border border-gray-300 px-2" disabled={pending}
          onChange={(event) => setB(event.target.value)} /></label>
        <label>Operation: <select value={operation} disabled={pending}
          className="rounded border border-gray-300 px-2"
          onChange={(event) => {
            const selected = event.target.value as Operation;
            setOperation(selected);
            calculate(selected);
          }}>
          <option value="add">+</option>
          <option value="subtract">−</option>
          <option value="multiply">×</option>
          <option value="divide">÷</option>
        </select></label>
        <button type="submit" disabled={pending || !a || !b}
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white disabled:opacity-50">
          Calculate
        </button>
        {result && <input aria-label="Result" readOnly value={result}
          className="rounded border border-gray-300 px-2" />}
        {error && <p role="alert" className="text-red-800">{error}</p>}
      </form>
    </section>
  );
}
