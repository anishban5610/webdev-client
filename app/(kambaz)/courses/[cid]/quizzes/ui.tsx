"use client";

import { useLayoutEffect, useRef } from "react";
import type { Result } from "./client";
import { formatDate } from "./client";

export const primary = "inline-block rounded bg-red-700 px-4 py-2 text-white disabled:opacity-50";
export const secondary = "inline-block rounded border border-neutral-400 bg-white px-3 py-2 disabled:opacity-50";
export const field = "block w-full rounded border border-neutral-400 bg-white px-3 py-2";
export const heading = "mb-4 text-2xl font-semibold";

export function Alert({ message }: { message: string }) {
  return message ? <p role="alert" className="my-3 rounded border border-red-200 bg-red-50 p-3 text-red-900">{message}</p> : null;
}

export function RichText({ html }: { html: string }) {
  return <div className="break-words [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-6"
    dangerouslySetInnerHTML={{ __html: html }} />;
}

export function RichEditor({ label, html, onChange }: { label: string; html: string; onChange: (html: string) => void }) {
  const editor = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (editor.current && editor.current.innerHTML !== html) editor.current.innerHTML = html;
  }, [html]);
  return <div>
    <div className="mb-1 font-medium">{label}</div>
    <div className="flex flex-wrap gap-1 rounded-t border border-b-0 border-neutral-400 bg-neutral-100 p-1">
      {[
        ["bold", "Bold"], ["italic", "Italic"], ["underline", "Underline"],
        ["insertUnorderedList", "Bulleted list"], ["insertOrderedList", "Numbered list"],
      ].map(([command, name]) => <button key={command} type="button" className="rounded px-2 py-1 hover:bg-white"
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => {
          editor.current?.focus();
          document.execCommand(command);
          onChange(editor.current?.innerHTML ?? "");
        }}>{name}</button>)}
    </div>
    <div ref={editor} role="textbox" aria-label={label} aria-multiline="true" contentEditable
      className="min-h-24 rounded-b border border-neutral-400 p-3 [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-6"
      onInput={(event) => onChange(event.currentTarget.innerHTML)}
      onPaste={(event) => {
        event.preventDefault();
        document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
      }}
      onDrop={(event) => event.preventDefault()} />
  </div>;
}

export function Results({ result }: { result: Result }) {
  return <section className="my-5 space-y-3">
    <h2 className="text-xl font-semibold">Result &middot; {result.score} / {result.points} points</h2>
    <p>Submitted {formatDate(result.submittedAt)}</p>
    {result.answers.map((answer) => <article key={answer.questionId}
      className={answer.correct ? "rounded border border-green-500 p-3" : "rounded border border-red-500 p-3"}>
      <h3 className={answer.correct ? "font-semibold text-green-800" : "font-semibold text-red-800"}>
        {answer.correct ? "\u2713 Correct" : "\u2717 Incorrect"} &middot; {answer.title} &middot; {answer.earned} / {answer.points} pts
      </h3>
      <RichText html={answer.prompt} />
      <p>Your answer: {answer.answer || "Unanswered"}</p>
      {answer.correctAnswers.length > 0 && <p>Accepted {answer.correctAnswers.length === 1 ? "answer" : "answers"}: {answer.correctAnswers.join(", ")}</p>}
    </article>)}
  </section>;
}
