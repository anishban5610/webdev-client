import axios from "axios";

const api = axios.create({ baseURL: "/api/users", withCredentials: true });

export const enrollIntoCourse = async (courseId: string) => {
  await api.post(`/current/courses/${encodeURIComponent(courseId)}`);
};

export const unenrollFromCourse = async (courseId: string) => {
  await api.delete(`/current/courses/${encodeURIComponent(courseId)}`);
};
