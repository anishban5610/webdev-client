"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { errorMessage, groups, questionTypes, quizApi, quizTypes, type Question, type Quiz } from "./client";
import { Alert, field, heading, primary, RichEditor, RichText, secondary } from "./ui";

type Tab = "Details" | "Questions";
const flags = [
  ["shuffleAnswers", "Shuffle answers"], ["multipleAttempts", "Allow multiple attempts"],
  ["showCorrectAnswers", "Show correct answers"], ["oneQuestionAtATime", "One question at a time"],
  ["webcamRequired", "Webcam required"], ["lockQuestions", "Lock questions after answering"],
] as const;
const dates = [["due", "Due"], ["available", "Available"], ["until", "Until"]] as const;

function localDate(value?: string | null) {
  if (!value) return "";
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

export default function QuizEditor({ initialTab = "Details" }: { initialTab?: Tab }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const base = "/courses/" + encodeURIComponent(cid) + "/quizzes";
  const detail = base + "/" + qid;
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [quiz, setQuiz] = useState<Quiz>();
  const [draft, setDraft] = useState<Question>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    quizApi(cid, qid).details().then((response) => {
      if (!current) return;
      if (response.faculty) setQuiz(response.quiz);
      else setError("Only faculty can edit quizzes.");
    }, (error) => { if (current) setError(errorMessage(error)); });
    return () => { current = false; };
  }, [cid, qid]);

  if (!quiz) return error ? <Alert message={error} /> : <p>Loading editor&hellip;</p>;
  const update = (fields: Partial<Quiz>) => setQuiz({ ...quiz, ...fields });
  const points = quiz.questions.reduce((sum, question) => sum + question.points, 0);
  async function save(publish: boolean) {
    if (!quiz || busy) return;
    if (!quiz.title.trim()) return setError("Enter a title before saving.");
    if (draft) return setError("Save or cancel the open question first.");
    setBusy(true);
    setError("");
    try {
      await quizApi(cid, qid).save(publish ? { ...quiz, published: true } : quiz);
      router.push(publish ? base : detail);
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  return <section className="max-w-4xl">
    <h1 className={heading}>Edit Quiz</h1>
    <div role="tablist" aria-label="Quiz editor" className="mb-5 flex border-b">
      {(["Details", "Questions"] as const).map((choice) => <button type="button" role="tab" key={choice}
        aria-selected={tab === choice} aria-controls="quiz-editor-panel"
        className={"px-4 py-2 " + (tab === choice ? "border-b-2 border-red-700 font-semibold" : "")}
        onClick={() => setTab(choice)}>{choice}</button>)}
    </div>
    <Alert message={error} />
    <p className="mb-4 font-medium">Points: {points}</p>
    <div role="tabpanel" id="quiz-editor-panel">
      {tab === "Details" ? <div className="space-y-4">
        <label className="block">Title <input className={field} value={quiz.title}
          onChange={(event) => update({ title: event.target.value })} /></label>
        <RichEditor label="Description" html={quiz.description} onChange={(description) => update({ description })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <label>Quiz type <select className={field} value={quiz.quizType}
            onChange={(event) => update({ quizType: event.target.value as Quiz["quizType"] })}>
            {quizTypes.map((value) => <option key={value}>{value}</option>)}
          </select></label>
          <label>Assignment group <select className={field} value={quiz.assignmentGroup}
            onChange={(event) => update({ assignmentGroup: event.target.value as Quiz["assignmentGroup"] })}>
            {groups.map((value) => <option key={value}>{value}</option>)}
          </select></label>
          <label>Time limit in minutes <input className={field} type="number" min={0} value={quiz.timeLimit}
            onChange={(event) => update({ timeLimit: Number(event.target.value) })} /></label>
          <label>Access code <input className={field} value={quiz.accessCode}
            onChange={(event) => update({ accessCode: event.target.value })} /></label>
        </div>
        <fieldset className="grid gap-2 rounded border p-3 sm:grid-cols-2">
          <legend className="px-1 font-medium">Options</legend>
          {flags.map(([key, label]) => <label key={key} className="flex items-center gap-2">
            <input type="checkbox" checked={quiz[key]} onChange={(event) => update({ [key]: event.target.checked })} />
            {label}
          </label>)}
          {quiz.multipleAttempts && <label>How many attempts <input className={field} type="number" min={1} value={quiz.maxAttempts}
            onChange={(event) => update({ maxAttempts: Number(event.target.value) })} /></label>}
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-3">
          {dates.map(([key, label]) => <label key={key}>{label}
            <input type="datetime-local" className={field} value={localDate(quiz[key])}
              onChange={(event) => update({ [key]: event.target.value ? new Date(event.target.value).toISOString() : null })} />
          </label>)}
        </div>
      </div> : <div className="space-y-3">
        {quiz.questions.length === 0 && !draft && <p>No questions yet.</p>}
        {quiz.questions.filter((question) => question._id !== draft?._id).map((question) => <article className="rounded border p-3" key={question._id}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">{question.title} &middot; {question.points} pts</h2>
            <div className="flex gap-2">
              <button className={secondary} disabled={Boolean(draft)} onClick={() => setDraft(question)}>Edit</button>
              <button className={secondary} disabled={Boolean(draft)} onClick={() => update({
                questions: quiz.questions.filter((item) => item._id !== question._id),
              })}>Delete</button>
            </div>
          </div>
          <RichText html={question.prompt} />
          <p className="text-sm text-neutral-700">{questionTypes[question.type]}</p>
        </article>)}
        {draft && <QuestionEditor key={draft._id} question={draft} onChange={setDraft} onCancel={() => setDraft(undefined)}
          onSave={() => {
            update({ questions: quiz.questions.some((item) => item._id === draft._id)
              ? quiz.questions.map((item) => item._id === draft._id ? draft : item)
              : [...quiz.questions, draft] });
            setDraft(undefined);
          }} />}
        <button className={secondary} disabled={Boolean(draft)} onClick={() => setDraft({
          _id: crypto.randomUUID(), title: "Question " + (quiz.questions.length + 1), prompt: "",
          type: "multiple-choice", points: 1, choices: ["", ""], answers: [],
        })}>+ New Question</button>
      </div>}
    </div>
    <div className="mt-6 flex flex-wrap justify-end gap-2 border-t pt-4">
      <Link href={base} className={secondary}>Cancel</Link>
      <button type="button" className={secondary} disabled={busy} onClick={() => save(false)}>Save</button>
      <button type="button" className={primary} disabled={busy} onClick={() => save(true)}>Save and Publish</button>
    </div>
  </section>;
}

function QuestionEditor({ question, onChange, onCancel, onSave }: {
  question: Question;
  onChange: (question: Question) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  const [error, setError] = useState("");
  const update = (fields: Partial<Question>) => onChange({ ...question, ...fields });
  const { choices, answers, type } = question;
  const blank = type === "fill-in-the-blank";
  const values = blank ? answers : choices;
  const correctIndex = answers.length ? choices.indexOf(answers[0]) : -1;
  function save() {
    if (!question.title.trim() || !question.prompt.replace(/<[^>]*>|&nbsp;/g, "").trim()
      || !Number.isFinite(question.points) || question.points < 0
      || values.some((value) => !value.trim()) || (blank ? !answers.length
        : choices.length < 2 || new Set(choices).size !== choices.length || correctIndex < 0)) {
      return setError("Enter a title, prompt, and valid points. Complete the answer fields and select the correct choice where applicable.");
    }
    onSave();
  }
  return <div className="space-y-3 rounded border bg-neutral-50 p-4">
    <Alert message={error} />
    <div className="grid gap-3 sm:grid-cols-3">
      <label>Question title <input className={field} value={question.title} onChange={(event) => update({ title: event.target.value })} /></label>
      <label>Type <select className={field} value={type} onChange={(event) => {
        const type = event.target.value as Question["type"];
        update({ type, choices: type === "true-false" ? ["True", "False"] : type === "multiple-choice" ? ["", ""] : [],
          answers: type === "fill-in-the-blank" ? [""] : [] });
      }}>{Object.entries(questionTypes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
      <label>Points <input className={field} type="number" min={0} step="any" value={question.points}
        onChange={(event) => update({ points: Number(event.target.value) })} /></label>
    </div>
    <RichEditor label="Question" html={question.prompt} onChange={(prompt) => update({ prompt })} />
    <fieldset className="space-y-2">
      <legend className="mb-2 font-medium">{blank ? "Accepted answers" : "Select the correct answer"}</legend>
      {values.map((value, index) => <div key={index} className="flex items-center gap-2">
        {!blank && <input name={question._id} type="radio" checked={correctIndex === index}
          aria-label={"Mark choice " + (index + 1) + " correct"} onChange={() => update({ answers: [value] })} />}
        {type === "true-false" ? <span>{value}</span> : <>
          {blank ? <input className={field} aria-label={"Accepted answer " + (index + 1)} value={value}
            onChange={(event) => update({
              answers: answers.map((answer, row) => row === index ? event.target.value : answer),
            })} /> : <textarea className={field} rows={2} aria-label={"Choice " + (index + 1)} value={value}
            onChange={(event) => {
              const next = choices.map((choice, row) => row === index ? event.target.value : choice);
              update({ choices: next, answers: correctIndex === index ? [next[index]] : answers });
            }} />}
          <button className={secondary} aria-label={"Remove answer " + (index + 1)} onClick={() => {
            const next = values.filter((_, row) => row !== index);
            update(blank ? { answers: next } : { choices: next, answers: correctIndex === index ? [] : answers });
          }}>Remove</button>
        </>}
      </div>)}
      {type !== "true-false" && <button className={secondary} onClick={() => update(blank
        ? { answers: [...answers, ""] } : { choices: [...choices, ""] })}>{blank ? "Add Accepted Answer" : "Add Choice"}</button>}
    </fieldset>
    <div className="flex justify-end gap-2">
      <button className={secondary} onClick={onCancel}>Cancel Question</button>
      <button className={primary} onClick={save}>Save / Update Question</button>
    </div>
  </div>;
}
