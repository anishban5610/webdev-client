"use client";

import { FaCheckCircle, FaPlayCircle, FaRegCalendarAlt } from "react-icons/fa";
import { MdDoNotDisturbAlt } from "react-icons/md";
import { FaFileImport } from "react-icons/fa";
import { MdLabelImportant } from "react-icons/md";
import { GiSelect } from "react-icons/gi";
import { FaChartSimple } from "react-icons/fa6";
import { TfiAnnouncement } from "react-icons/tfi";
import { CiBellOn } from "react-icons/ci";
import { useAccountContext } from "../../../account/AccountContext";

const studentActions = [
  { label: "View Course Stream", Icon: FaChartSimple },
  { label: "Course Analytics", Icon: FaChartSimple },
  { label: "View Course Calendar", Icon: FaRegCalendarAlt },
  { label: "View Course Notifications", Icon: CiBellOn },
];

export default function CourseStatus() {
  const { currentUser } = useAccountContext();

  if (currentUser?.role !== "FACULTY") {
    return (
      <div id="wd-course-status" className="space-y-1">
        {studentActions.map(({ label, Icon }) => (
          <button
            key={label}
            type="button"
            className="flex w-full items-center gap-1 rounded border border-neutral-200 bg-neutral-100 px-3 py-2 text-left text-sm text-neutral-800"
          >
            <Icon aria-hidden="true" className="shrink-0 text-base" />
            {label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div id="wd-course-status">
      <h2 className="mb-3 text-xl font-semibold">Course Status</h2>
      <div className="mb-1 flex gap-1">
        <button
          type="button"
          className="inline-flex min-w-0 flex-1 items-center justify-center rounded border border-neutral-300 bg-white px-1.5 py-1.5 text-xs"
        >
          <MdDoNotDisturbAlt className="me-1 shrink-0 text-base" /> Unpublish
        </button>
        <button
          type="button"
          className="inline-flex min-w-0 flex-1 items-center justify-center rounded bg-green-600 px-1.5 py-1.5 text-xs text-white hover:bg-green-700"
        >
          <FaCheckCircle className="me-1 shrink-0 text-base" /> Publish
        </button>
      </div>
      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <FaFileImport className="me-1 shrink-0 text-base" /> Import Existing Content
      </button>
      {/* ...repeat full-width bordered buttons for Import from Commons,
             Choose Home Page, and the rest... */}
      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <MdLabelImportant className="me-1 shrink-0 text-base" /> Import from Commons
      </button>
      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <GiSelect className="me-1 shrink-0 text-base" /> Choose Home Page
      </button>

      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <FaChartSimple className="me-1 shrink-0 text-base" /> View Course Stream 
      </button>
      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <TfiAnnouncement className="me-1 shrink-0 text-base" /> New Announcement
      </button>
      
      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <FaChartSimple className="me-1 shrink-0 text-base" /> New Analytics
      </button>
      <button
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <CiBellOn className="me-1 shrink-0 text-base" /> View Course Notifications
      </button>
      <button
        id="wd-ai-status"
        type="button"
        className="mb-1 flex w-full items-center rounded border border-neutral-300 bg-white px-3 py-2 text-left text-sm"
      >
        <FaPlayCircle className="me-1 shrink-0 text-base" /> Sample action
      </button>
    </div>
  );
}
    
