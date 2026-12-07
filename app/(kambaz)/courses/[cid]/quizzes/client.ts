import axios from "axios";

export type Question = {
  id: string;
  type: "multiple-choice" | "true-false" | "fill-in";
  title: string;
  points: number;
  body: string;
  choices: string[];
  correctChoice: number;
  correctAnswers: string[];
};

export type QuizResult = {
  id: string;
  submittedAt: string;
  score: number;
  points: number;
  responses: {
    id: string;
    title: string;
    body: string;
    answer: string;
    correct: boolean;
    correctAnswer?: string;
  }[];
};

export type QuizAttempt = {
  id: string;
  deadline: number;
  oneQuestionAtATime: boolean;
  lockQuestionsAfterAnswering: boolean;
  questions: (Pick<Question, "id" | "title" | "body" | "type" | "points"> & {
    choices: { text: string; value: string }[];
  })[];
};

export type Quiz = {
  _id: string;
  course: string;
  title: string;
  description: string;
  quizType: string;
  assignmentGroup: string;
  shuffleAnswers: boolean;
  timeLimit: number;
  multipleAttempts: boolean;
  howManyAttempts: number;
  showCorrectAnswers: boolean;
  accessCode?: string;
  oneQuestionAtATime: boolean;
  webcamRequired: boolean;
  lockQuestionsAfterAnswering: boolean;
  due: string;
  available: string;
  until: string;
  published: boolean;
  questions?: Question[];
  points?: number;
  questionCount?: number;
  requiresAccessCode?: boolean;
  canStart?: boolean;
  active?: boolean;
  latest?: QuizResult;
};

const axiosWithCredentials = axios.create({ withCredentials: true });
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const COURSES_API = `${HTTP_SERVER}/api/courses`;
const quizzesUrl = (courseId: string) => `${COURSES_API}/${courseId}/quizzes`;
const quizUrl = (courseId: string, quizId: string) => `${quizzesUrl(courseId)}/${quizId}`;

export const findQuizzesForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.get<Quiz[]>(quizzesUrl(courseId));
  return data;
};
export const findQuiz = async (courseId: string, quizId: string) => {
  const { data } = await axiosWithCredentials.get<Quiz>(quizUrl(courseId, quizId));
  return data;
};
export const createQuizForCourse = async (courseId: string) => {
  const { data } = await axiosWithCredentials.post<Quiz>(quizzesUrl(courseId));
  return data;
};
export const updateQuiz = async (
  courseId: string,
  quizId: string,
  updates: Partial<Omit<Quiz, "_id" | "course">>,
) => {
  const { data } = await axiosWithCredentials.put(
    quizUrl(courseId, quizId),
    updates,
  );
  return data;
};
export const deleteQuiz = async (courseId: string, quizId: string) => {
  await axiosWithCredentials.delete(quizUrl(courseId, quizId));
};

export function quizAvailability(quiz: Quiz) {
  const date = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  if (quiz.until && date > quiz.until) return "Closed";
  if (quiz.available && date < quiz.available) return `Not available until ${quiz.available}`;
  return "Available";
}

export const quizPoints = (quiz: Quiz) =>
  quiz.points ?? quiz.questions?.reduce((sum, question) => sum + question.points, 0) ?? 0;

export const startAttempt = async (courseId: string, quizId: string, accessCode: string) => {
  const { data } = await axiosWithCredentials.post<QuizAttempt>(
    `${quizUrl(courseId, quizId)}/attempts`, { accessCode },
  );
  return data;
};
export const startPreview = async (courseId: string, quizId: string) => {
  const { data } = await axiosWithCredentials.post<QuizAttempt>(`${quizUrl(courseId, quizId)}/preview`);
  return data;
};
export const submitAttempt = async (
  courseId: string, quizId: string, attemptId: string, answers: Record<string, string>,
) => {
  const { data } = await axiosWithCredentials.post<QuizResult>(
    `${quizUrl(courseId, quizId)}/attempts/${attemptId}/submit`, { answers },
  );
  return data;
};
export const submitPreview = async (
  courseId: string, quizId: string, answers: Record<string, string>,
) => {
  const { data } = await axiosWithCredentials.post<QuizResult>(
    `${quizUrl(courseId, quizId)}/preview`, { answers },
  );
  return data;
};
export function quizError(error: unknown, fallback: string) {
  return axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
    ? error.response.data.message
    : fallback;
}
