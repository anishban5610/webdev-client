"use client";

import { use, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useCanEditCourse } from "../../CourseEditingContext";
import { useRouter } from "next/navigation";
import * as client from "../../../assignmentsClient";
import { useAssignmentsStore, type Assignment } from "../../../../store/assignmentsStore";

export default function AssignmentEditor({
  params,
}: {
  params: Promise<{ cid: string; aid: string }>;
}) {
  const { cid, aid } = use(params);
  const router = useRouter();
  const canEdit = useCanEditCourse();
  const [assignment, setAssignment] = useState<Assignment>();
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const addAssignment = useAssignmentsStore((state) => state.addAssignment);
  const updateAssignment = useAssignmentsStore((state) => state.updateAssignment);

  const assignmentsHref = `/courses/${cid}/assignments`;
  const inputStyle = "w-full border border-gray-300 rounded p-3";
  const labelStyle = "block mb-2 font-semibold text-gray-700";
  const rowLabelStyle = "sm:text-right sm:pt-3";

  useEffect(() => {
    if (aid === "new") return;
    let active = true;
    client.findAssignmentsForCourse(cid).then(
      (items) => {
        if (!active) return;
        const item = items.find((item) => item._id === aid);
        setAssignment(item);
        setError(item ? "" : "Assignment not found");
      },
      () => { if (active) setError("Unable to load assignment"); }
    );
    return () => { active = false; };
  }, [cid, aid]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "");
    const draft = {
      title: text("title").trim(), description: text("description"),
      points: Number(text("points")), due: text("due"), available: text("available"),
      group: text("group"), displayGradeAs: text("displayGradeAs"),
      submissionType: text("submissionType"), entryOptions: form.getAll("entryOptions").map(String),
      assignTo: text("assignTo"), until: text("until"), notes: text("notes"),
    };
    if (!draft.title) {
      setError("Assignment name is required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (aid === "new") addAssignment(await client.createAssignmentForCourse(cid, draft));
      else updateAssignment(await client.updateAssignment({ ...draft, _id: aid }));
      router.push(assignmentsHref);
    } catch {
      setError("Unable to save assignment");
      setSaving(false);
    }
  }

  if (aid !== "new" && (assignment?._id !== aid || assignment.course !== cid)) {
    return error ? <p role="alert">{error}</p> : <p>Loading assignment…</p>;
  }

  if (!canEdit) return assignment ? (
    <article className="space-y-3 p-4">
      <h1 className="text-2xl font-semibold">{assignment.title}</h1>
      <p className="whitespace-pre-wrap">{assignment.description}</p>
      <p>{assignment.points} points{assignment.due && " ? Due " + assignment.due}</p>
      <Link href={assignmentsHref} className="text-red-800">Back to Assignments</Link>
    </article>
  ) : <Link href={assignmentsHref} className="text-red-800">Back to Assignments</Link>;

  return (
    <form key={`${cid}/${aid}`} onSubmit={save} id="wd-assignments-editor" className="max-w-3xl space-y-6 p-4 text-gray-700">
      {error && <p role="alert" className="text-red-800">{error}</p>}
      <div>
        <label htmlFor="wd-name" className={labelStyle}>Assignment Name</label>
        <input id="wd-name" name="title" required defaultValue={assignment?.title ?? ""} className={inputStyle} />
        <p>Assignment id: {aid}</p>
      </div>

      <div>
        <label htmlFor="wd-description" className={labelStyle}>Description</label>
        <div className="border border-gray-300 rounded p-4">
          <textarea
            id="wd-description"
            name="description"
            className="w-full min-h-64 resize-y outline-none"
            defaultValue={assignment?.description ?? ""}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-4 sm:gap-y-6">
        <label htmlFor="wd-points" className={rowLabelStyle}>Points</label>
        <input id="wd-points" name="points" type="number" min="0" step="any" defaultValue={assignment?.points ?? 100} className={inputStyle} />

        <label htmlFor="wd-group" className={rowLabelStyle}>Assignment Group</label>
        <select id="wd-group" name="group" defaultValue={assignment?.group ?? "ASSIGNMENTS"} className={inputStyle}>
          <option>ASSIGNMENTS</option>
          <option>QUIZZES</option>
          <option>EXAMS</option>
          <option>PROJECT</option>
        </select>

        <label htmlFor="wd-display-grade-as" className={rowLabelStyle}>Display Grade as</label>
        <select id="wd-display-grade-as" name="displayGradeAs" defaultValue={assignment?.displayGradeAs ?? "Percentage"} className={inputStyle}>
          <option>Percentage</option>
          <option>Points</option>
        </select>

        <label htmlFor="wd-submission-type" className={rowLabelStyle}>Submission Type</label>
        <div className="space-y-5 rounded border border-gray-300 p-4">
          <select id="wd-submission-type" name="submissionType" defaultValue={assignment?.submissionType ?? "Online"} className={inputStyle}>
            <option>Online</option>
            <option>On Paper</option>
            <option>External Tool</option>
          </select>
          <fieldset className="space-y-5">
            <legend className="mb-4 font-semibold">Online Entry Options</legend>
            {[
              ["wd-text-entry", "Text Entry"],
              ["wd-website-url", "Website URL"],
              ["wd-media-recordings", "Media Recordings"],
              ["wd-student-annotation", "Student Annotation"],
              ["wd-file-upload", "File Uploads"],
            ].map(([id, label]) => (
              <div key={id} className="flex items-center gap-2">
                <input id={id} name="entryOptions" value={id} type="checkbox"
                  defaultChecked={assignment?.entryOptions?.includes(id) ?? (id === "wd-website-url")} />
                <label htmlFor={id}>{label}</label>
              </div>
            ))}
          </fieldset>
        </div>

        <div className={rowLabelStyle}>Assign</div>
        <div className="space-y-5 rounded border border-gray-300 p-4">
          <div>
            <label htmlFor="wd-assign-to" className={labelStyle}>Assign to</label>
            <input id="wd-assign-to" name="assignTo" defaultValue={assignment?.assignTo ?? "Everyone"} className={inputStyle} />
          </div>
          <div>
            <label htmlFor="wd-due-date" className={labelStyle}>Due</label>
            <input id="wd-due-date" name="due" type="date" defaultValue={assignment?.due ?? ""} className={inputStyle} />
          </div>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="min-w-0">
              <label htmlFor="wd-available-from" className={labelStyle}>Available from</label>
              <input id="wd-available-from" name="available" type="date" defaultValue={assignment?.available ?? ""} className={`${inputStyle} min-w-0`} />
            </div>
            <div className="min-w-0">
              <label htmlFor="wd-available-until" className={labelStyle}>Until</label>
              <input id="wd-available-until" name="until" type="date" defaultValue={assignment?.until ?? "2024-05-20"} className={`${inputStyle} min-w-0`} />
            </div>
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="wd-ai-editor-notes" className={labelStyle}>Sample notes</label>
        <textarea id="wd-ai-editor-notes" name="notes" defaultValue={assignment?.notes ?? ""} rows={3} className={`${inputStyle} resize-y`} />
      </div>

      <div className="flex justify-end gap-2 border-t border-gray-200 pt-4">
        <Link href={assignmentsHref} id="wd-cancel" className="rounded border border-gray-300 bg-neutral-100 px-4 py-2 hover:bg-neutral-200">Cancel</Link>
        <button type="submit" id="wd-save" disabled={saving} className="rounded bg-red-600 px-4 py-2 text-white hover:bg-red-700">Save</button>
      </div>
    </form>
  );
}
