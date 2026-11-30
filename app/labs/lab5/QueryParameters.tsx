"use client";

import { useState } from "react";

export default function QueryParameters() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");

  return (
    <section className="mt-4 space-y-4">
      <h3 className="text-xl font-semibold">Query Parameters</h3>
      <div className="flex flex-wrap gap-2">
        <input
          aria-label="First operand"
          className="w-44 rounded border border-gray-300 px-2 py-1"
          type="number"
          value={a}
          onChange={(event) => setA(event.target.value)}
        />
        <input
          aria-label="Second operand"
          className="w-44 rounded border border-gray-300 px-2 py-1"
          type="number"
          value={b}
          onChange={(event) => setB(event.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <a id="wd-query-parameter-add"
          href={`${HTTP_SERVER}/lab5/calculator?operation=add&a=${a}&b=${b}`}
          className="rounded bg-blue-600 px-3 py-2 text-sm text-white underline">
          Add {a} + {b}
        </a>
        <a id="wd-query-parameter-subtract"
          href={`${HTTP_SERVER}/lab5/calculator?operation=subtract&a=${a}&b=${b}`}
          className="rounded bg-red-700 px-3 py-2 text-sm text-white underline">
          Subtract {a} - {b}
        </a>
        <a id="wd-query-parameter-multiply"
          href={`${HTTP_SERVER}/lab5/calculator?operation=multiply&a=${a}&b=${b}`}
          className="rounded bg-green-700 px-3 py-2 text-sm text-white underline">
          Multiply {a} × {b}
        </a>
        <a id="wd-query-parameter-divide"
          href={`${HTTP_SERVER}/lab5/calculator?operation=divide&a=${a}&b=${b}`}
          className="rounded bg-amber-700 px-3 py-2 text-sm text-white underline">
          Divide {a} ÷ {b}
        </a>
      </div>
    </section>
  );
}
