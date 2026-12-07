"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { quizAvailability, quizPoints } from "../client";
import { useAccountContext } from "../../../../account/AccountContext";
import useQuiz from "../useQuiz";
import QuizResult from "../QuizResult";
import { RichText } from "../RichText";

export default function QuizDetails() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const quizList = `/courses/${cid}/quizzes`;
  const { quiz, error } = useQuiz(cid, qid, !!currentUser);
  const faculty = currentUser?.role === "FACULTY";
  const yesNo = (value: boolean) => value ? "Yes" : "No";

  if (!currentUser) return <p>Sign in to view this quiz.</p>;
  if (error) return <p className="text-red-700">{error}</p>;
  if (!quiz) return <p>Loading quiz…</p>;

  return (
    <div id="wd-quiz-details" className="max-w-xl">
      <Link href={quizList} className="text-red-700 hover:underline">Quizzes</Link>
      <h3 className="mt-2 text-lg font-semibold">{quiz.title}</h3>
      <div className="my-3"><RichText value={quiz.description} /></div>
      {faculty ? (
        <>
          <Link href={`${quizList}/${qid}/take`}
            className="me-2 inline-block rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm">Preview</Link>
          <Link href={`${quizList}/${qid}/edit`}
            className="inline-block rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">Edit</Link>
          <div className="mt-3 space-y-1 border-t pt-2">
            <div>
              <b>Quiz Type:</b> <span>{quiz.quizType}</span>
            </div>
            <div>
              <b>Points:</b> <span>{quizPoints(quiz)}</span>
            </div>
            <div>
              <b>Assignment Group:</b> <span>{quiz.assignmentGroup}</span>
            </div>
            <div>
              <b>Shuffle Answers:</b> <span>{yesNo(quiz.shuffleAnswers)}</span>
            </div>
            <div>
              <b>Time Limit:</b> <span>{`${quiz.timeLimit} Minutes`}</span>
            </div>
            <div>
              <b>Multiple Attempts:</b> <span>{yesNo(quiz.multipleAttempts)}</span>
            </div>
            <div>
              <b>How Many Attempts:</b> <span>{quiz.multipleAttempts ? quiz.howManyAttempts : 1}</span>
            </div>
            <div>
              <b>Show Correct Answers:</b> <span>{yesNo(quiz.showCorrectAnswers)}</span>
            </div>
            <div>
              <b>Access Code:</b> <span>{quiz.accessCode || "—"}</span>
            </div>
            <div>
              <b>One Question at a Time:</b> <span>{yesNo(quiz.oneQuestionAtATime)}</span>
            </div>
            <div>
              <b>Webcam Required:</b> <span>{yesNo(quiz.webcamRequired)}</span>
            </div>
            <div>
              <b>Lock Questions After Answering:</b> <span>{yesNo(quiz.lockQuestionsAfterAnswering)}</span>
            </div>
            <div>
              <b>Due:</b> <span>{quiz.due || "—"}</span>
            </div>
            <div>
              <b>Available:</b> <span>{quiz.available || "—"}</span>
            </div>
            <div>
              <b>Until:</b> <span>{quiz.until || "—"}</span>
            </div>
          </div>
        </>
      ) : (
        <>
          <p className="mb-3">{quizAvailability(quiz)}</p>
          {(quiz.canStart || quiz.active) && (
            <Link href={`${quizList}/${qid}/take`}
              className="inline-block rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">
              {quiz.active ? "Resume Quiz" : "Start Quiz"}
            </Link>
          )}
          {quiz.latest && <QuizResult result={quiz.latest} />}
        </>
      )}
    </div>
  );
}
