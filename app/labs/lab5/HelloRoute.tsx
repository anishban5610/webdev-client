"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function HelloRoute() {
  const [hello, setHello] = useState<{ message?: string }>({});

  useEffect(() => {
    client.fetchHello().then(setHello);
  }, []);

  return (
    <section className="mt-4 space-y-4">
      <h4 className="font-semibold">GET /api/lab5/hello (Next.js Route Handler)</h4>
      <pre>{JSON.stringify(hello, null, 2)}</pre>
    </section>
  );
}
