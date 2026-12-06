"use client";

import { useState } from "react";
import { readConnectionStatus, type ConnectionStatus } from "./client";

export default function MongoDBConnection() {
  const [status, setStatus] = useState<ConnectionStatus>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function checkConnection() {
    setLoading(true);
    setError("");
    setStatus(undefined);
    try {
      setStatus(await readConnectionStatus());
    } catch {
      setError("Could not read the connection status. Check that the Express server is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-4 border-b border-neutral-400 pb-3 text-[13px] leading-5 text-neutral-900">
      <h3 className="mb-4 text-base font-bold">MongoDB connection</h3>
      <p className="mb-3">
        Set{" "}
        <code className="rounded-sm bg-neutral-100 px-1 py-0.5 text-[11px] text-red-700">
          DATABASE_CONNECTION_STRING
        </code>{" "}
        on Express. This demo checks the server&apos;s database connection status.
      </p>
      <button
        type="button"
        className="cursor-pointer rounded-[3px] border border-indigo-700 bg-indigo-600 px-2.5 py-1.5 text-[11px] leading-[14px] font-semibold text-white hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70"
        onClick={checkConnection}
        disabled={loading}
      >
        {loading ? "Reading connection status..." : "Read connection status"}
      </button>
      {error && <p className="mt-1.5" role="alert">{error}</p>}
      {!error && (
        <pre className="mt-1.5 overflow-x-auto font-mono text-[11px] leading-[17px]" role="status">
          {loading ? "Reading connection status..." : status ? JSON.stringify(status, null, 2) : "Click to read the connection status."}
        </pre>
      )}
    </section>
  );
}
