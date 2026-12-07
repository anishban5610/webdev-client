import axios from "axios";
import type { User } from "./AccountContext";

const api = axios.create({
  baseURL: "/api/users",
  withCredentials: true,
});

type Credentials = { username: string; password: string };

export const signin = async (credentials: Credentials) =>
  (await api.post<User>("/signin", credentials)).data;
export const signup = async (credentials: Credentials & { role: "FACULTY" | "STUDENT" }) =>
  (await api.post<User>("/signup", credentials)).data;
export const profile = async () => (await api.get<User>("/profile")).data;
export const updateUser = async (user: Pick<User, "_id"> & Partial<User> & { password?: string }) =>
  (await api.put<User>(`/${encodeURIComponent(user._id)}`, user)).data;
export const signout = async () => { await api.post("/signout"); };
export const findAllUsers = async (filters?: { role?: string; name?: string }) =>
  (await api.get<User[]>("/", { params: filters })).data;
export const findUserById = async (id: string) =>
  (await api.get<User>(`/${encodeURIComponent(id)}`)).data;
export const deleteUser = async (id: string) => {
  await api.delete(`/${encodeURIComponent(id)}`);
};
export const createUser = async (fields: Credentials & Partial<User>) =>
  (await api.post<User>("/", fields)).data;

export function accountError(error: unknown, fallback: string) {
  return axios.isAxiosError(error) ? error.response?.data?.message ?? fallback : fallback;
}
