import axios from "axios";
import type { Assignment } from "../store/assignmentsStore";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const ASSIGNMENTS_API = `${HTTP_SERVER}/api/assignments`;

export const findAssignmentsForCourse = async (courseId: string) =>
  (await axios.get<Assignment[]>(`${COURSES_API}/${encodeURIComponent(courseId)}/assignments`)).data;
export const createAssignmentForCourse = async (courseId: string, assignment: Omit<Assignment, "_id" | "course">) =>
  (await axios.post<Assignment>(`${COURSES_API}/${encodeURIComponent(courseId)}/assignments`, assignment)).data;
export const updateAssignment = async (assignment: Partial<Assignment> & Pick<Assignment, "_id">) =>
  (await axios.put<Assignment>(`${ASSIGNMENTS_API}/${encodeURIComponent(assignment._id)}`, assignment)).data;
export const deleteAssignment = async (id: string) => {
  await axios.delete(`${ASSIGNMENTS_API}/${encodeURIComponent(id)}`);
};
