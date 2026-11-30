import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const api = axios.create({ baseURL: `${HTTP_SERVER}/api/users`, withCredentials: true });

export const enrollIntoCourse = async (courseId: string) => {
  await api.post(`/current/courses/${encodeURIComponent(courseId)}`);
};

export const unenrollFromCourse = async (courseId: string) => {
  await api.delete(`/current/courses/${encodeURIComponent(courseId)}`);
};
