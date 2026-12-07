"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { errorMessage, type Delivery, type Result } from "./client";
import { Alert, field, heading, primary, Results, RichText, secondary } from "./ui";

type Update = (answers: Record<string, string>, submit: boolean) =>
  Promise<{ latest?: Result; answers?: Record<string, string> }>;

export default function QuizRunner({ delivery, update, camera, back, backLabel, preview }: {
  delivery: Delivery; update: Update; camera?: MediaStream; back: string; backLabel: string; preview?: boolean;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState(delivery.answers ?? {});
  const [saved, setSaved] = useState(delivery.answers ?? {});
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState<Result>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const timerSubmitted = useRef(false);
  const [clock, setClock] = useState(Date.now);
  const video = useRef<HTMLVideoElement>(null);
  const [deadline] = useState(() => delivery.endsAt ? new Date(delivery.endsAt).getTime()
    : delivery.timeLimit ? Date.now() + delivery.timeLimit * 60_000 : undefined);
  const remaining = deadline === undefined ? undefined : Math.max(0, Math.ceil((deadline - clock) / 1000));

  useEffect(() => {
    if (!deadline || result) return;
    const interval = setInterval(() => setClock(Date.now()), 250);
    return () => clearInterval(interval);
  }, [deadline, result]);
  useEffect(() => {
    if (video.current) video.current.srcObject = camera ?? null;
  }, [camera]);

  async function persist(submit: boolean, navigate?: number) {
    if (pending.current) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const response = preview && !submit ? { answers } : await update(answers, submit);
      if (response.latest) setResult(response.latest);
      if (response.answers) {
        setSaved(response.answers);
        setAnswers(response.answers);
      }
      if (navigate !== undefined) setIndex(navigate);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  useEffect(() => {
    if (remaining === 0 && !result && !busy && !timerSubmitted.current) {
      timerSubmitted.current = true;
      void persist(true);
    }
  });

  function leave() {
    if (!preview) window.location.assign(back);
    else router.push(back);
  }

  const questions = delivery.oneQuestionAtATime ? delivery.questions.slice(index, index + 1) : delivery.questions;
  return <section className="max-w-4xl space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <h1 className={heading + " mb-0"}>{preview ? "Preview \u00b7 " : ""}{delivery.title}</h1>
      <button type="button" className={secondary} onClick={leave}>{backLabel}</button>
    </header>
    <Alert message={error} />
    {result ? <Results result={result} /> : <>
      <RichText html={delivery.description} />
      {camera && <video aria-label="Webcam preview" ref={video} autoPlay muted playsInline className="w-36 rounded" />}
      {remaining !== undefined && <p role="timer" className="font-semibold">
        Time remaining: {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
      </p>}
      {!questions.length && <p>This quiz has no questions.</p>}
      {delivery.oneQuestionAtATime && questions.length > 0 && <p>Question {index + 1} of {delivery.questions.length}</p>}
      {questions.map((question) => {
        const locked = delivery.lockQuestions && Boolean(saved[question._id]?.trim());
        const select = (answer: string) => setAnswers((current) => ({ ...current, [question._id]: answer }));
        return <fieldset key={question._id} disabled={busy || remaining === 0 || locked} className="space-y-3 rounded border p-4">
          <legend className="px-1 font-semibold">{question.title} &middot; {question.points} pts</legend>
          <RichText html={question.prompt} />
          {question.type === "fill-in-the-blank" ? <label className="block">Your answer
            <input className={field} value={answers[question._id] ?? ""} onChange={(event) => select(event.target.value)} />
          </label> : question.choices.map((choice) => <label key={choice} className="flex items-start gap-2 whitespace-pre-wrap">
            <input type="radio" name={question._id} checked={answers[question._id] === choice} onChange={() => select(choice)} />
            {choice}
          </label>)}
          {locked && <p className="text-sm text-neutral-600">Answer locked</p>}
        </fieldset>;
      })}
      <div className="flex flex-wrap gap-2">
        {delivery.oneQuestionAtATime && <>
          <button className={secondary} disabled={busy || index === 0 || remaining === 0}
            onClick={() => persist(false, index - 1)}>Previous</button>
          <button className={secondary} disabled={busy || index >= delivery.questions.length - 1 || remaining === 0}
            onClick={() => persist(false, index + 1)}>Next</button>
        </>}
        {(!preview || delivery.lockQuestions) && <button className={secondary} disabled={busy || remaining === 0}
          onClick={() => persist(false)}>{delivery.lockQuestions ? "Save and Lock Answers" : "Save Progress"}</button>}
        <button className={primary} disabled={busy} onClick={() => persist(true)}>Submit Quiz</button>
      </div>
    </>}
  </section>;
}
