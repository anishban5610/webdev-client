"use client";

import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { FaPencilAlt, FaPlusCircle, FaTrash } from "react-icons/fa";
import { TiDelete } from "react-icons/ti";
import * as client from "./client";

function getErrorMessage(error: unknown, fallback: string) {
  if (isAxiosError(error)) {
    const data = error.response?.data;
    return data?.message || data?.error || error.message || fallback;
  }
  return fallback;
}

export default function WorkingWithRemoteArraysAsynchronously() {
  const [todos, setTodos] = useState<(client.Todo & { editing?: boolean })[]>([]);
  const [pending, setPending] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setTodos(await client.fetchTodos());
      } finally {
        setPending(false);
      }
    };
    fetchTodos();
  }, []);

  const removeTodo = async (todo: client.Todo) => {
    setPending(true);
    try {
      setTodos(await client.removeTodo(todo));
    } finally {
      setPending(false);
    }
  };

  const createNewTodo = async () => {
    setPending(true);
    try {
      setTodos(await client.createNewTodo());
    } finally {
      setPending(false);
    }
  };

  const postNewTodo = async () => {
    setPending(true);
    try {
      const newTodo = await client.postNewTodo({ title: "New Posted Todo", completed: false });
      setTodos((todos) => [...todos, newTodo]);
    } finally {
      setPending(false);
    }
  };

  const deleteTodo = async (todo: client.Todo) => {
    setErrorMessage("");
    setPending(true);
    try {
      await client.deleteTodo(todo);
      setTodos((todos) => todos.filter((item) => item.id !== todo.id));
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Unable to delete Todo"));
    } finally {
      setPending(false);
    }
  };

  const editTodo = (id: number) => {
    setTodos((todos) => todos.map((todo) => todo.id === id ? { ...todo, editing: true } : todo));
  };

  const updateTodo = async (id: number, changes: { title: string } | { completed: boolean }) => {
    setErrorMessage("");
    setPending(true);
    try {
      await client.updateTodo({ id, ...changes });
      setTodos((todos) => todos.map((todo) => todo.id === id
        ? { ...todo, ...changes, editing: "title" in changes ? false : todo.editing }
        : todo));
    } catch (error) {
      setErrorMessage(getErrorMessage(error, "Unable to update Todo"));
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="mt-4 space-y-4">
      <h3 className="text-xl font-semibold">Working with Arrays Asynchronously</h3>
      <button type="button" id="wd-create-todo-async" aria-label="Create Todo"
        className="text-green-600" disabled={pending} onClick={createNewTodo}>
        <FaPlusCircle aria-hidden="true" />
      </button>
      <button type="button" id="wd-post-todo" aria-label="Post Todo"
        className="ml-2 text-blue-600" disabled={pending} onClick={postNewTodo}>
        <FaPlusCircle aria-hidden="true" />
      </button>
      {errorMessage && (
        <p id="wd-todo-error-message" role="alert" className="rounded bg-red-100 px-3 py-2 text-red-800">
          {errorMessage}
        </p>
      )}
      <ul>
        {todos.map((todo) => (
          <li key={todo.id} className="flex items-center gap-2">
            <input type="checkbox" checked={todo.completed} disabled={pending}
              aria-label={`Complete ${todo.title}`}
              onChange={(e) => updateTodo(todo.id, { completed: e.target.checked })} />
            {todo.editing ? (
              <input aria-label="Todo title" className="rounded border px-2 py-1"
                defaultValue={todo.title} disabled={pending} autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") updateTodo(todo.id, { title: e.currentTarget.value });
                }} />
            ) : (
              <span className={todo.completed ? "line-through" : ""}>{todo.title}</span>
            )}
            <button type="button" aria-label={`Edit ${todo.title}`} className="text-blue-600"
              disabled={pending || todo.editing} onClick={() => editTodo(todo.id)}>
              <FaPencilAlt aria-hidden="true" />
            </button>
            <button type="button" id={`wd-remove-todo-${todo.id}`}
              aria-label={`Remove ${todo.title}`} className="text-red-600"
              disabled={pending} onClick={() => removeTodo(todo)}>
              <FaTrash aria-hidden="true" />
            </button>
            <button type="button" id={`wd-delete-todo-${todo.id}`}
              aria-label={`Delete ${todo.title}`} className="text-2xl text-red-600"
              disabled={pending} onClick={() => deleteTodo(todo)}>
              <TiDelete aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
