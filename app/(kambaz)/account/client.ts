import axios from "axios";
import type { User } from "./AccountContext";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const api = axios.create({
  baseURL: `${HTTP_SERVER}/api/users`,
  withCredentials: true,
});

type Credentials = { username: string; password: string };

export const signin = async (credentials: Credentials) =>
  (await api.post<User>("/signin", credentials)).data;
export const signup = async (credentials: Credentials) =>
  (await api.post<User>("/signup", credentials)).data;
export const profile = async () => (await api.get<User>("/profile")).data;
export const updateUser = async (user: User & { password?: string }) =>
  (await api.put<User>(`/${encodeURIComponent(user._id)}`, user)).data;
export const signout = async () => { await api.post("/signout"); };

export function accountError(error: unknown, fallback: string) {
  return axios.isAxiosError(error) ? error.response?.data?.message ?? fallback : fallback;
}
