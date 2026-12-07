"use client";

import { useCallback, useEffect, useState } from "react";
import CourseCard from "./CourseCard";
import {
  emptyCourse,
  useCoursesStore,
  type Course,
} from "../store/coursesStore";
import { useAccountContext } from "../account/AccountContext";
import * as client from "../courses/client";
import * as enrollments from "../courses/enrollmentsClient";

export default function Dashboard() {
  const courses = useCoursesStore((state) => state.courses);
  const setCourses = useCoursesStore((state) => state.setCourses);
  const [course, setCourse] = useState<Course>(emptyCourse);
  const { currentUser } = useAccountContext();
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const faculty = currentUser?.role === "FACULTY";
  const userId = currentUser?._id;
  const fetchCourses = useCallback(async () => {
    if (!userId) return { courses: await client.fetchAllCourses(), enrolledIds: [] };
    const [enrolled, all] = await Promise.all([
      client.findMyCourses(),
      showAllCourses && !faculty ? client.fetchAllCourses() : undefined,
    ]);
    return { courses: all ?? enrolled, enrolledIds: enrolled.map((course) => course._id) };
  }, [userId, showAllCourses, faculty]);

  useEffect(() => {
    let active = true;
    setCourses([]);
    fetchCourses().then(
      (data) => {
        if (!active) return;
        setCourses(data.courses);
        setEnrolledIds(data.enrolledIds);
        setError("");
      },
      () => { if (active) setError("Unable to load courses"); }
    );
    return () => { active = false; };
  }, [fetchCourses, setCourses]);

  async function saveCourse(action: () => Promise<unknown>) {
    if (pending) return;
    setPending(true);
    setError("");
    try {
      await action();
      const data = await fetchCourses();
      setCourses(data.courses);
      setEnrolledIds(data.enrolledIds);
    } catch {
      setError("Unable to save course changes");
    } finally {
      setPending(false);
    }
  }

  return (
    <div id="wd-dashboard">
      <h1 id="wd-dashboard-title">Dashboard</h1>
      <hr />
      {error && <p role="alert" className="text-red-800">{error}</p>}
      {faculty && <>
      <h5 className="flex flex-wrap items-center gap-2">
        New Course
        <button
          type="button"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
          id="wd-add-new-course-click"
          disabled={pending || !currentUser}
          onClick={() => saveCourse(() => client.createCourse(course))}
        >
          Add
        </button>
        <button
          type="button"
          className="rounded bg-yellow-400 px-3 py-1.5 text-sm font-medium"
          id="wd-update-course-click"
          disabled={pending || course._id === emptyCourse._id}
          onClick={() => saveCourse(() => client.updateCourse(course))}
        >
          Update
        </button>
      </h5>
      <input
        className="mb-2 mt-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.name}
        onChange={(e) => setCourse({ ...course, name: e.target.value })}
        id="wd-course-name"
      />
      <textarea
        className="mb-3 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        rows={3}
        value={course.description}
        onChange={(e) =>
          setCourse({ ...course, description: e.target.value })
        }
        id="wd-course-description"
      />
      <input
      id="wd-course-number"
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.number}
        onChange={(e) => setCourse({ ...course, number: e.target.value })}
      />
      <input
      type="date"
      id="wd-course-start-date"
        className="mb-2 block w-full max-w-xl rounded border border-neutral-300 px-3 py-1.5"
        value={course.startDate}
        onChange={(e) => setCourse({ ...course, startDate: e.target.value })}
      />
      </>}
      <hr />
      <h2 id="wd-dashboard-published">
        Published Courses ({courses.length})
      </h2>
      {currentUser && !faculty && <button
        type="button"
        id="wd-enrollments-toggle"
        aria-pressed={showAllCourses}
        disabled={pending}
        onClick={() => setShowAllCourses((showAll) => !showAll)}
        className="mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white"
      >
        {showAllCourses ? "Show Enrolled Courses" : "Show All Courses"}
      </button>}
      <hr />
      <div
        id="wd-dashboard-courses"
        className="grid grid-cols-1 gap-8 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
      >
        {courses.map((c) => (
          <CourseCard
            key={c._id}
            course={c}
            onEdit={faculty ? () => setCourse(c) : undefined}
            enrolled={enrolledIds.includes(c._id)}
            enrollmentPending={pending}
            onToggleEnrollment={currentUser && !faculty ? () => saveCourse(() => enrolledIds.includes(c._id)
              ? enrollments.unenrollFromCourse(c._id)
              : enrollments.enrollIntoCourse(c._id)) : undefined}
            onDelete={faculty ? () => saveCourse(async () => {
              await client.deleteCourse(c._id);
              setCourse((selected) => selected._id === c._id ? emptyCourse : selected);
            }) : undefined}
          />
        ))}
      </div>
    </div>
  );
}
