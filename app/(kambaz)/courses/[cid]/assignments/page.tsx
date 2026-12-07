"use client";

import { use, useEffect, useState } from "react";
import { FaPlus, FaSearch } from "react-icons/fa";
import Link from "next/link";
import AssignmentItem from "./AssignmentItem";
import { useCanEditCourse } from "../CourseEditingContext";
import * as client from "../../assignmentsClient";
import { useAssignmentsStore } from "../../../store/assignmentsStore";

export default function Assignments({
  params,
}: {
  params: Promise<{ cid: string }>;
}) {
  const { cid } = use(params);
  const canEdit = useCanEditCourse();
  const assignments = useAssignmentsStore((state) => state.assignments);
  const setAssignments = useAssignmentsStore((state) => state.setAssignments);
  const deleteAssignment = useAssignmentsStore((state) => state.deleteAssignment);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    client.findAssignmentsForCourse(cid).then(
      (items) => { if (active) { setAssignments(items); setError(""); } },
      () => { if (active) setError("Unable to load assignments"); }
    );
    return () => { active = false; };
  }, [cid, setAssignments]);

  async function onDelete(id: string) {
    try {
      await client.deleteAssignment(id);
      deleteAssignment(id);
      setError("");
    } catch {
      setError("Unable to delete assignment");
    }
  }
  return (
    <div id="wd-assignments">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="relative">
          <FaSearch className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-500" />
          <input
            placeholder="Search for Assignments"
            id="wd-search-assignment"
            className="rounded border py-1.5 pr-3 pl-9 text-sm"
          />
        </div>
        {canEdit && <div className="flex gap-2">
          <button
            id="wd-add-assignment-group"
            type="button"
            className="inline-flex items-center gap-1 rounded border px-3 py-1.5 text-sm"
          >
            <FaPlus /> Group
          </button>
          <Link
            id="wd-add-assignment"
            href={`/courses/${cid}/assignments/new`}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Assignment
          </Link>
        </div>}
      </div>
      <h3
        id="wd-assignments-title"
        className="mb-3 flex items-center justify-between rounded bg-neutral-200 p-3 text-lg"
      >
        <span>ASSIGNMENTS 40% of Total</span>
        {canEdit && <button
          type="button"
          className="inline-flex items-center rounded border bg-white px-2 py-0.5 text-sm"
        >
          <FaPlus />
        </button>}
      </h3>
      {error && <p role="alert" className="text-red-800">{error}</p>}
      <ul id="wd-assignment-list" className="m-0 list-none p-0">
        {assignments.filter((assignment) => assignment.course === cid).map((assignment) => (
          <AssignmentItem
            key={assignment._id}
            cid={cid}
            aid={assignment._id}
            title={assignment.title}
            onDelete={canEdit ? () => onDelete(assignment._id) : undefined}
            details={`Multiple Modules | Not available until ${assignment.available} | Due ${assignment.due} | ${assignment.points} pts`}
          />
        ))}
      </ul>
    </div>
  );
}
