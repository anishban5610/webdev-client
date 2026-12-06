import axios from "axios";
import type { User } from "../account/AccountContext";
import type { Course } from "../store/coursesStore";
import type { CourseModule } from "../store/modulesStore";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const MODULES_API = `${HTTP_SERVER}/api/modules`;
const MY_COURSES_API = "/api/users/current/courses";
const axiosWithCredentials = axios.create({ withCredentials: true });

export const fetchAllCourses = async () => (await axios.get<Course[]>(COURSES_API)).data;
export const findMyCourses = async () => (await axiosWithCredentials.get<Course[]>(MY_COURSES_API)).data;
export const createCourse = async (course: Course) =>
  (await axiosWithCredentials.post<Course>(MY_COURSES_API, course)).data;
export const updateCourse = async (course: Course) =>
  (await axios.put<Course>(`${COURSES_API}/${encodeURIComponent(course._id)}`, course)).data;
export const deleteCourse = async (id: string) => {
  await axios.delete(`${COURSES_API}/${encodeURIComponent(id)}`);
};

export const findModulesForCourse = async (courseId: string) =>
  (await axios.get<CourseModule[]>(`${COURSES_API}/${encodeURIComponent(courseId)}/modules`)).data;
export const createModuleForCourse = async (courseId: string, module: { name: string }) =>
  (await axios.post<CourseModule>(`${COURSES_API}/${encodeURIComponent(courseId)}/modules`, module)).data;
export const deleteModule = async (moduleId: string) => {
  await axios.delete(`${MODULES_API}/${encodeURIComponent(moduleId)}`);
};
export const updateModule = async (module: Pick<CourseModule, "_id" | "name">) =>
  (await axios.put<CourseModule>(`${MODULES_API}/${encodeURIComponent(module._id)}`, { name: module.name })).data;

export const findUsersForCourse = async (courseId: string) =>
  (await axios.get<User[]>(`${COURSES_API}/${encodeURIComponent(courseId)}/users`)).data;
