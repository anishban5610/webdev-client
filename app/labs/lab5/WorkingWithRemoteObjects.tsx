"use client";

import { useState } from "react";

export default function WorkingWithRemoteObjects() {
  const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
  const [assignment, setAssignment] = useState({
    id: 1,
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    due: "2021-10-10",
    completed: false,
    score: 0,
  });
  const [module, setModule] = useState({
    id: "1",
    name: "Introduction to Node.js",
    description: "Learn Express HTTP routes",
    course: "Web Development",
  });
  const ASSIGNMENT_API_URL = `${HTTP_SERVER}/lab5/assignment`;
  const MODULE_API_URL = `${HTTP_SERVER}/lab5/module`;

  return (
    <section className="mt-4 space-y-4">
      <h3 className="text-xl font-semibold">Working With Objects</h3>
      <h4>Retrieving Objects</h4>
      <a id="wd-retrieve-assignments"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        href={ASSIGNMENT_API_URL}>
        Get Assignment
      </a>
      <h4>Retrieving Properties</h4>
      <a id="wd-retrieve-assignment-title"
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
        href={`${ASSIGNMENT_API_URL}/title`}>
        Get Title
      </a>
      <h4>Modifying Properties</h4>
      <div className="flex flex-wrap items-center gap-2">
        <a id="wd-update-assignment-title"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${ASSIGNMENT_API_URL}/title/${encodeURIComponent(assignment.title)}`}>
          Update Title
        </a>
        <input id="wd-assignment-title"
          aria-label="assignment title"
          className="rounded border border-gray-300 px-2 py-1"
          type="text"
          value={assignment.title}
          onChange={(e) => setAssignment({ ...assignment, title: e.target.value })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a id="wd-update-assignment-score"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${ASSIGNMENT_API_URL}/score/${assignment.score}`}>
          Update Score
        </a>
        <input id="wd-assignment-score"
          aria-label="assignment score"
          className="rounded border border-gray-300 px-2 py-1"
          type="number"
          value={assignment.score}
          onChange={(e) => setAssignment({ ...assignment, score: Number(e.target.value) })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a id="wd-update-assignment-completed"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${ASSIGNMENT_API_URL}/completed/${assignment.completed}`}>
          Update Completed
        </a>
        <input id="wd-assignment-completed"
          aria-label="assignment completed"
          type="checkbox"
          checked={assignment.completed}
          onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })}
        />
      </div>
      <h4>Module</h4>
      <div className="flex flex-wrap gap-2">
        <a id="wd-retrieve-module"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={MODULE_API_URL}>
          Get Module
        </a>
        <a id="wd-retrieve-module-name"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${MODULE_API_URL}/name`}>
          Get Module Name
        </a>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a id="wd-update-module-name"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${MODULE_API_URL}/name/${encodeURIComponent(module.name)}`}>
          Update Module Name
        </a>
        <input id="wd-module-name"
          aria-label="module name"
          className="rounded border border-gray-300 px-2 py-1"
          type="text"
          value={module.name}
          onChange={(e) => setModule({ ...module, name: e.target.value })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <a id="wd-update-module-description"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
          href={`${MODULE_API_URL}/description/${encodeURIComponent(module.description)}`}>
          Update Module Description
        </a>
        <input id="wd-module-description"
          aria-label="module description"
          className="rounded border border-gray-300 px-2 py-1"
          type="text"
          value={module.description}
          onChange={(e) => setModule({ ...module, description: e.target.value })}
        />
      </div>
    </section>
  );
}
