import axios from "axios";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
const TODOS_URL = `${HTTP_SERVER}/api/lab6/todos`;

export type Todo = {
  _id: string;
  title: string;
  completed: boolean;
};

export async function findAllTodos() {
  return (await axios.get<Todo[]>(TODOS_URL)).data;
}

export async function findCompletedTodos() {
  return (await axios.get<Todo[]>(`${TODOS_URL}/completed`)).data;
}

export async function findTodoById(id: string) {
  return (await axios.get<Todo>(`${TODOS_URL}/${id}`)).data;
}

export async function createTodo(title: string) {
  return (await axios.post<Todo>(TODOS_URL, { title })).data;
}

export async function updateTodo(id: string, completed: boolean) {
  return (await axios.patch<Todo>(`${TODOS_URL}/${id}`, { completed })).data;
}

export async function deleteTodo(id: string) {
  await axios.delete(`${TODOS_URL}/${id}`);
}

export type ConnectionStatus = {
  mongo: boolean;
  database: string;
  note?: string;
};

export async function readConnectionStatus() {
  const response = await axios.get<ConnectionStatus>(`${HTTP_SERVER}/api/lab6/status`);
  return response.data;
}
