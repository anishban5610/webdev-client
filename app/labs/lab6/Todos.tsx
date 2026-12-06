"use client";

import { useState } from "react";
import * as client from "./client";

const button = "cursor-pointer rounded border px-2.5 py-1 text-white disabled:cursor-default disabled:opacity-60";
const findButton = `${button} border-indigo-700 bg-indigo-600`;

export default function Todos() {
  const [todos, setTodos] = useState<client.Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");
  const [completedOnly, setCompletedOnly] = useState(false);
  const [selected, setSelected] = useState<client.Todo>();
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch {
      setError("Could not complete the todo request. Check the server and MongoDB connection.");
    } finally {
      setBusy(false);
    }
  }

  async function load(onlyCompleted: boolean) {
    const results = await (onlyCompleted ? client.findCompletedTodos() : client.findAllTodos());
    setTodos(results);
    setCompletedOnly(onlyCompleted);
    setSelected(undefined);
    setLoaded(true);
  }

  async function create() {
    await client.createTodo(title.trim());
    setTitle("");
    await load(false);
  }

  async function toggle(todo: client.Todo, completed: boolean) {
    const updated = await client.updateTodo(todo._id, completed);
    setTodos((current) => current
      .map((item) => item._id === updated._id ? updated : item)
      .filter((item) => !completedOnly || item.completed));
    if (selected?._id === updated._id) {
      setSelected(completedOnly && !updated.completed ? undefined : updated);
    }
  }

  async function remove(id: string) {
    await client.deleteTodo(id);
    setTodos((current) => current.filter((todo) => todo._id !== id));
    if (selected?._id === id) setSelected(undefined);
  }

  return (
    <section className="mt-4 border-b border-neutral-400 pb-3 text-[13px] leading-5 text-neutral-900">
      <h3 className="mb-4 text-base font-bold">Lab 6 todos (Mongoose CRUD)</h3>
      <form className="font-sans text-xs" onSubmit={(event) => {
        event.preventDefault();
        if (!busy && title.trim()) void run(create);
      }}>
        <div className="mb-2 flex flex-wrap gap-2">
          <button type="button" className={findButton} disabled={busy} onClick={() => run(() => load(false))}>
            Find all
          </button>
          <button type="button" className={findButton} disabled={busy} onClick={() => run(() => load(true))}>
            Find completed
          </button>
          <button type="submit" className={`${button} border-green-700 bg-green-700`} disabled={busy || !title.trim()}>
            Create
          </button>
        </div>
        <input
          aria-label="Todo title"
          className="rounded border border-neutral-400 px-2 py-0.5"
          disabled={busy}
          placeholder="Todo title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </form>
      {error && <p className="mt-3 text-red-700" role="alert">{error}</p>}
      {loaded && <p className="mb-2 mt-3" role="status">
        Retrieved {todos.length} {completedOnly ? "completed " : ""}{todos.length === 1 ? "todo" : "todos"}
      </p>}
      <ul className="space-y-1">
        {todos.map((todo) => (
          <li key={todo._id} className="flex flex-wrap items-center gap-2 rounded border border-neutral-300 px-2 py-1">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={todo.completed}
                disabled={busy}
                onChange={(event) => {
                  const completed = event.target.checked;
                  void run(() => toggle(todo, completed));
                }}
              />
              <span className={todo.completed ? "line-through" : undefined}>{todo.title}</span>
            </label>
            <button type="button" className="cursor-pointer rounded border border-neutral-400 px-2" disabled={busy} onClick={() => run(async () => {
              setSelected(await client.findTodoById(todo._id));
            })}>
              By id
            </button>
            <button type="button" className={`${button} border-red-700 bg-red-700`} disabled={busy} onClick={() => run(() => remove(todo._id))}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      {selected && <p className="mt-2" role="status">
        {selected.title} ({selected.completed ? "completed" : "incomplete"}) ? ID {selected._id}
      </p>}
    </section>
  );
}
