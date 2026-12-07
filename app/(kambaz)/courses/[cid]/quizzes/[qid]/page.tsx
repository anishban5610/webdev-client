"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { availability, errorMessage, formatDate, quizApi, type Delivery, type Details, type Quiz } from "../client";
import { Alert, field, heading, primary, Results, RichText, secondary } from "../ui";
import QuizRunner from "../QuizRunner";

function quizProperties(quiz: Quiz) {
  const yesNo = (value: boolean) => value ? "Yes" : "No";
  return [
    ["Quiz type", quiz.quizType], ["Points", quiz.points], ["Assignment group", quiz.assignmentGroup],
    ["Shuffle answers", yesNo(quiz.shuffleAnswers)], ["Time limit", quiz.timeLimit ? quiz.timeLimit + " minutes" : "None"],
    ["Multiple attempts", yesNo(quiz.multipleAttempts)], ["How many attempts", quiz.multipleAttempts ? quiz.maxAttempts : 1],
    ["Show correct answers", yesNo(quiz.showCorrectAnswers)], ["Access code", quiz.accessCode || "None"],
    ["One question at a time", yesNo(quiz.oneQuestionAtATime)], ["Webcam required", yesNo(quiz.webcamRequired)],
    ["Lock questions after answering", yesNo(quiz.lockQuestions)],
    ["Due", formatDate(quiz.due)], ["Available", formatDate(quiz.available)], ["Until", formatDate(quiz.until)],
  ];
}

export default function QuizDetails({ params }: { params: Promise<{ cid: string; qid: string }> }) {
  const { cid, qid } = use(params);
  const base = "/courses/" + encodeURIComponent(cid) + "/quizzes";
  const url = base + "/" + qid;
  const [data, setData] = useState<Details>();
  const [delivery, setDelivery] = useState<Delivery>();
  const [camera, setCamera] = useState<MediaStream>();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    quizApi(cid, qid).details().then(
      (response) => { if (current) setData(response); },
      (error) => { if (current) setError(errorMessage(error)); },
    );
    return () => { current = false; };
  }, [cid, qid]);
  useEffect(() => () => camera?.getTracks().forEach((track) => track.stop()), [camera]);

  if (!data) return error ? <Alert message={error} /> : <p>Loading quiz&hellip;</p>;
  const { quiz } = data;
  if (delivery) return <QuizRunner delivery={delivery} camera={camera}
    update={async (answers, submit) => {
      const response = await quizApi(cid, qid).attempt(delivery.id!, answers, submit);
      if (response.latest) setCamera(undefined);
      return response;
    }} back={url} backLabel="Back to Quiz Details" />;
  async function start() {
    if (busy || !data || data.faculty) return;
    setBusy(true);
    setError("");
    let stream: MediaStream | undefined;
    try {
      if (data.webcamRequired) {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("This browser cannot access a webcam here.");
        stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      }
      const response = await quizApi(cid, qid).start(code, Boolean(stream));
      setCamera(stream);
      setDelivery(response);
    } catch (error) {
      stream?.getTracks().forEach((track) => track.stop());
      setError(errorMessage(error));
    } finally { setBusy(false); }
  }
  return <section className="max-w-4xl">
    <Link href={base} className="mb-3 inline-block text-red-800 hover:underline">&larr; Quizzes</Link>
    <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h1 className={heading + " mb-0"}>{quiz.title}</h1>
      {data.faculty && <div className="flex gap-2">
        <Link className={secondary} href={url + "/preview"}>Preview</Link>
        <Link className={primary} href={url + "/edit"}>Edit</Link>
      </div>}
    </header>
    <Alert message={error} />
    <RichText html={quiz.description} />
    {data.faculty ? <>
      <p className="my-3 font-medium">{quiz.published ? "Published" : "Unpublished"}</p>
      <dl className="grid gap-x-4 gap-y-2 rounded border p-4 sm:grid-cols-[minmax(12rem,1fr)_2fr]">
        {quizProperties(data.quiz).map(([label, value]) => <div className="contents" key={label}>
          <dt className="font-semibold">{label}</dt><dd>{value}</dd>
        </div>)}
      </dl>
    </> : <>
      <p className="my-4">{availability(quiz)} &middot; Due {formatDate(quiz.due)} &middot; {quiz.points} pts &middot; {quiz.questionCount} questions</p>
      <p>Attempts remaining: {data.remaining}</p>
      {(data.active || (data.canStart && data.remaining > 0 && quiz.questionCount > 0)) && <form className="my-4 space-y-3"
        onSubmit={(event) => { event.preventDefault(); void start(); }}>
        {data.accessCodeRequired && !data.active && <label className="block max-w-xs">Access code
          <input type="password" required className={field} value={code} onChange={(event) => setCode(event.target.value)} />
        </label>}
        <button className={primary} disabled={busy}>{data.active ? "Resume Quiz" : "Start Quiz"}</button>
      </form>}
      {data.latest && <Results result={data.latest} />}
    </>}
  </section>;
}
