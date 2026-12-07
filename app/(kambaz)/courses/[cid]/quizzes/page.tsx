"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { FaBan, FaCheckCircle, FaEllipsisV } from "react-icons/fa";
import { useRouter } from "next/navigation";
import { availability, errorMessage, formatDate, quizApi, type QuizSummary } from "./client";
import { Alert, heading, primary, secondary } from "./ui";

type Sort = "title" | "due" | "available";

export default function Quizzes({ params }: { params: Promise<{ cid: string }> }) {
  const { cid } = use(params);
  const router = useRouter();
  const base = "/courses/" + encodeURIComponent(cid) + "/quizzes";
  const [data, setData] = useState<{ faculty: boolean; quizzes: QuizSummary[] }>();
  const [sort, setSort] = useState<Sort>("title");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    quizApi(cid).list().then(
      (data) => { if (current) setData(data); },
      (error) => { if (current) setError(errorMessage(error)); },
    );
    return () => { current = false; };
  }, [cid]);

  async function change(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try { await action(); } catch (error) { setError(errorMessage(error)); }
    finally { setBusy(false); }
  }

  const quizzes = [...(data?.quizzes ?? [])].sort((left, right) => {
    if (sort === "title") return left.title.localeCompare(right.title);
    return (left[sort] ?? "\uffff").localeCompare(right[sort] ?? "\uffff") || left.title.localeCompare(right.title);
  });
  const toggle = (quiz: QuizSummary) => change(async () => {
    await quizApi(cid, quiz._id).save({ published: !quiz.published });
    setData(await quizApi(cid).list());
  });

  return <section>
    <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h1 className={heading + " mb-0"}>Quizzes</h1>
      {data?.faculty && <button className={primary} disabled={busy} onClick={() => change(async () => {
        const quiz = await quizApi(cid).create();
        router.push(base + "/" + quiz._id + "/edit");
      })}>+ Quiz</button>}
    </header>
    <Alert message={error} />
    {!data && !error && <p>Loading quizzes&hellip;</p>}
    {data && !quizzes.length && <p className="rounded border p-4">
      {data.faculty ? "No quizzes yet. Click + Quiz to add one." : "There are no published quizzes."}
    </p>}
    {quizzes.length > 0 && <ul className="divide-y rounded border">
      {quizzes.map((quiz) => {
        const url = base + "/" + quiz._id;
        return <li key={quiz._id} className="flex flex-wrap items-start justify-between gap-3 p-4">
          <div>
            <Link className="font-semibold text-red-800 hover:underline" href={url}>{quiz.title}</Link>
            <p className="text-sm text-neutral-700">
              {availability(quiz)} &middot; Due {formatDate(quiz.due)} &middot; {quiz.points} pts &middot; {quiz.questionCount} questions
              {quiz.score !== undefined && " \u00b7 Last score: " + quiz.score}
            </p>
          </div>
          {data?.faculty && <div className="flex items-start gap-2">
            <button type="button" className={secondary} disabled={busy}
              aria-label={quiz.published ? "Unpublish " + quiz.title : "Publish " + quiz.title}
              title={quiz.published ? "Published" : "Unpublished"} onClick={() => toggle(quiz)}>
              {quiz.published ? <FaCheckCircle aria-hidden="true" className="text-green-700" /> : <FaBan aria-hidden="true" className="text-neutral-600" />}
            </button>
            <details className="relative">
              <summary className={secondary + " cursor-pointer list-none"} aria-label={"Options for " + quiz.title}><FaEllipsisV aria-hidden="true" /></summary>
              <div className="absolute right-0 z-10 grid min-w-40 gap-2 rounded border bg-white p-3 shadow">
                <Link href={url}>Edit</Link>
                <button className="text-left" disabled={busy} onClick={() => toggle(quiz)}>{quiz.published ? "Unpublish" : "Publish"}</button>
                <button className="text-left text-red-800" disabled={busy} onClick={() => {
                  if (window.confirm("Delete " + quiz.title + " and its attempts?")) change(async () => {
                    await quizApi(cid, quiz._id).remove();
                    setData(await quizApi(cid).list());
                  });
                }}>Delete</button>
                <label>Sort by
                  <select className="block rounded border p-1" value={sort} onChange={(event) => setSort(event.target.value as Sort)}>
                    <option value="title">Name</option><option value="due">Due date</option><option value="available">Available date</option>
                  </select>
                </label>
              </div>
            </details>
          </div>}
        </li>;
      })}
    </ul>}
  </section>;
}
