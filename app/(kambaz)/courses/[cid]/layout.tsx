"use client";

import { ReactNode, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaAlignJustify } from "react-icons/fa6";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import { CourseEditingContext } from "./CourseEditingContext";
import { useAccountContext } from "../../account/AccountContext";
import { useCoursesStore, type Course } from "../../store/coursesStore";
import { fetchAllCourses } from "../client";

export default function CoursesLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const { cid } = useParams();
  const { currentUser } = useAccountContext();
  const courseId = typeof cid === "string" ? cid : "";
  const courses = useCoursesStore((state) => state.courses);
  const cachedCourse = courses.find((c) => c._id === courseId);
  const [loadedCourse, setLoadedCourse] = useState<Course>();
  const course = cachedCourse ?? (loadedCourse?._id === courseId ? loadedCourse : undefined);
  const canEdit = currentUser?.role === "FACULTY" && course?.creator === currentUser._id;
  const [showCourseNav, setShowCourseNav] = useState(true);

  useEffect(() => {
    if (!courseId || cachedCourse) return;
    let active = true;
    fetchAllCourses().then(
      (courses) => { if (active) setLoadedCourse(courses.find((course) => course._id === courseId)); },
      () => {}
    );
    return () => { active = false; };
  }, [courseId, cachedCourse]);

  return (
    <div id="wd-courses">
      <h2 className="text-2xl font-semibold text-red-600">
        <FaAlignJustify
          className="me-4 mb-1 inline cursor-pointer text-xl"
          onClick={() => setShowCourseNav(!showCourseNav)}
          title="Toggle course navigation"
        />
        <Breadcrumb course={course} />
      </h2>
      <hr className="my-3" />
      <div className="flex gap-4">
        {showCourseNav ? (
          <div className="hidden w-[140px] shrink-0 md:block">
            <CourseNavigation cid={courseId} />
          </div>
        ) : null}
        <div className="min-w-0 flex-1">
          <CourseEditingContext.Provider value={canEdit}>{children}</CourseEditingContext.Provider>
        </div>
      </div>
    </div>
  );
}
