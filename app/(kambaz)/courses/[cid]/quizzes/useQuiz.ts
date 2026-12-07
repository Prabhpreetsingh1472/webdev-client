import { useEffect, useState } from "react";
import * as client from "./client";

export default function useQuiz(courseId: string, quizId: string, enabled: boolean) {
  const [error, setError] = useState("");
  const [quiz, setQuiz] = useState<client.Quiz>();

  useEffect(() => {
    if (!enabled) return;
    const loadQuiz = async () => {
      try {
        setQuiz(await client.findQuiz(courseId, quizId));
      } catch {
        setError("Could not load this quiz.");
      }
    };
    loadQuiz();
  }, [courseId, quizId, enabled]);

  return { quiz, error };
}
