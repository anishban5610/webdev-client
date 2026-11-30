"use client";

import { useEffect, useState } from "react";
import * as client from "./client";

export default function WorkingWithRemoteObjectsAsynchronously() {
  const [assignment, setAssignment] = useState<client.Assignment>();
  const [draft, setDraft] = useState({ title: "", description: "", due: "", completed: false });

  useEffect(() => {
    const fetchAssignment = async () => {
      const data = await client.fetchAssignment();
      setAssignment(data);
      setDraft(data);
    };
    fetchAssignment();
  }, []);

  const updateTitle = async () => {
    setAssignment(await client.updateTitle(draft.title));
  };

  return (
    <section className="mt-4 space-y-4">
      <h3 className="text-xl font-semibold">Working with Objects Asynchronously</h3>
      <h4>Assignment</h4>
      <div className="flex max-w-sm flex-col items-start gap-2">
        <input aria-label="Assignment title" className="w-full rounded border px-2 py-1"
          value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        <textarea aria-label="Assignment description" className="w-full rounded border px-2 py-1"
          value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} />
        <input aria-label="Assignment due date" type="date" className="rounded border px-2 py-1"
          value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={draft.completed}
            onChange={(e) => setDraft({ ...draft, completed: e.target.checked })} />
          Completed
        </label>
        <button type="button" className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          disabled={!assignment || !draft.title.trim()} onClick={updateTitle}>
          Update Title
        </button>
      </div>
      <pre>{JSON.stringify(assignment ?? {}, null, 2)}</pre>
    </section>
  );
}
