import axios from "axios";

export const quizTypes = ["Graded Quiz", "Practice Quiz", "Graded Survey", "Ungraded Survey"] as const;
export const groups = ["Quizzes", "Exams", "Assignments", "Project"] as const;
export const questionTypes = {
  "multiple-choice": "Multiple Choice",
  "true-false": "True/False",
  "fill-in-the-blank": "Fill in the Blank",
} as const;

export type QuizSummary = {
  _id: string;
  title: string;
  published: boolean;
  due?: string | null;
  available?: string | null;
  until?: string | null;
  points: number;
  questionCount: number;
  score?: number;
};
export type Prompt = {
  _id: string;
  type: keyof typeof questionTypes;
  title: string;
  prompt: string;
  points: number;
  choices: string[];
};
export type Question = Prompt & { answers: string[] };
export type Quiz = QuizSummary & {
  description: string;
  quizType: typeof quizTypes[number];
  assignmentGroup: typeof groups[number];
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  maxAttempts: number;
  showCorrectAnswers: boolean;
  accessCode: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestions: boolean;
  questions: Question[];
};
export type Result = {
  submittedAt: string;
  points: number;
  score: number;
  answers: {
    questionId: string; title: string; prompt: string; answer: string;
    correct: boolean; correctAnswers: string[]; points: number; earned: number;
  }[];
};
export type Details = { faculty: true; quiz: Quiz } | {
  faculty: false; quiz: QuizSummary & { description: string }; accessCodeRequired: boolean; webcamRequired: boolean;
  remaining: number; canStart: boolean; active: boolean; latest?: Result;
};
export type Delivery = Pick<Quiz, "title" | "description" | "oneQuestionAtATime" | "lockQuestions" | "webcamRequired"> & {
  questions: Prompt[];
  id?: string;
  endsAt?: string;
  timeLimit?: number;
  answers?: Record<string, string>;
};

export function quizApi(course: string, id?: string) {
  const base = "/api/courses/" + encodeURIComponent(course) + "/quizzes" + (id ? "/" + encodeURIComponent(id) : "");
  return {
    list: async () => (await axios.get<{ faculty: boolean; quizzes: QuizSummary[] }>(base)).data,
    create: async () => (await axios.post<QuizSummary>(base)).data,
    details: async () => (await axios.get<Details>(base)).data,
    save: async (data: Partial<Quiz>) => (await axios.put<Quiz>(base, data)).data,
    remove: async () => { await axios.delete(base); },
    preview: async () => (await axios.get<Delivery>(base + "/preview")).data,
    grade: async (answers: Record<string, string>) => (await axios.post<Result>(base + "/preview", { answers })).data,
    start: async (accessCode: string, webcamReady: boolean) =>
      (await axios.post<Delivery>(base + "/start", { accessCode, webcamReady })).data,
    attempt: async (id: string, answers: Record<string, string>, submit: boolean) =>
      (await axios.put<{ latest?: Result; answers?: Record<string, string> }>(
        base + "/attempt", { id, answers, submit },
      )).data,
  };
}

export function errorMessage(error: unknown) {
  if (!axios.isAxiosError(error)) return error instanceof Error ? error.message : "Something went wrong.";
  if (error.response?.data?.message) return error.response.data.message;
  if (error.response?.status === 403) return "You do not have access to this quiz.";
  if (error.response?.status === 404) return "Quiz not found.";
  return "Unable to complete the request. Please try again.";
}

export function formatDate(date?: string | null) {
  return date ? new Date(date).toLocaleString([], { dateStyle: "medium", timeStyle: "short" }) : "\u2014";
}

export function availability(quiz: QuizSummary) {
  const now = Date.now();
  if (quiz.until && new Date(quiz.until).getTime() <= now) return "Closed";
  if (quiz.available && new Date(quiz.available).getTime() > now) return "Not available until " + formatDate(quiz.available);
  return "Available";
}
