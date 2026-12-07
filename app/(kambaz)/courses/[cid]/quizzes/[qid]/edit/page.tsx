"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { useAccountContext } from "../../../../../account/AccountContext";
import * as client from "../../client";
import useQuiz from "../../useQuiz";
import RichTextEditor from "../../RichText";
import QuizEditorTabs from "../../QuizEditorTabs";

export default function EditQuiz() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const faculty = currentUser?.role === "FACULTY";
  const { quiz, error } = useQuiz(cid, qid, faculty);
  if (!faculty) return <p>Only faculty can edit quizzes.</p>;
  if (error) return <p className="text-red-700">{error}</p>;
  if (!quiz || quiz._id !== qid || quiz.course !== cid) return <p>Loading quiz…</p>;
  return <QuizDetailsEditor initialQuiz={quiz} />;
}

function QuizDetailsEditor({ initialQuiz }: { initialQuiz: client.Quiz }) {
  const [quiz, setQuiz] = useState(initialQuiz);
  const [error, setError] = useState("");
  const router = useRouter();
  const quizList = `/courses/${quiz.course}/quizzes`;

  const save = async (publish: boolean) => {
    if (!quiz.title.trim()) {
      setError("Enter a quiz title.");
      return;
    }
    if (quiz.available && quiz.until && quiz.available > quiz.until) {
      setError("The Until date must be on or after the Available From date.");
      return;
    }
    const { course, _id } = quiz;
    setError("");
    try {
      await client.updateQuiz(course, _id, {
        title: quiz.title,
        description: quiz.description,
        assignmentGroup: quiz.assignmentGroup,
        shuffleAnswers: quiz.shuffleAnswers,
        timeLimit: quiz.timeLimit,
        quizType: quiz.quizType,
        multipleAttempts: quiz.multipleAttempts,
        howManyAttempts: quiz.howManyAttempts,
        showCorrectAnswers: quiz.showCorrectAnswers,
        lockQuestionsAfterAnswering: quiz.lockQuestionsAfterAnswering,
        accessCode: quiz.accessCode,
        oneQuestionAtATime: quiz.oneQuestionAtATime,
        webcamRequired: quiz.webcamRequired,
        due: quiz.due,
        available: quiz.available,
        until: quiz.until,
        published: publish || quiz.published,
      });
      if (publish) {
        router.push(quizList);
      } else {
        router.push(`${quizList}/${_id}`);
      }
    } catch {
      setError("Could not save the quiz. Try again.");
    }
  };

  const inputClass = "block w-full rounded border border-neutral-300 px-3 py-2";
  const labelClass = "block font-medium";

  return (
    <div id="wd-quiz-editor" className="grid max-w-xl gap-3">
      <h3 className="text-lg font-semibold">Edit Quiz Details</h3>
      <QuizEditorTabs path={`${quizList}/${quiz._id}/edit`} />
      {error && <p className="text-red-700">{error}</p>}
      <div className="grid gap-3">
        <label className={labelClass}>
          Title
          <input required value={quiz.title} className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, title: e.target.value })} />
        </label>
        <RichTextEditor label="Description" value={quiz.description}
          onChange={(description) => setQuiz({ ...quiz, description })} />
        <p>Points: {client.quizPoints(quiz)}</p>
        <label className={labelClass}>
          Quiz Type
          <select value={quiz.quizType} className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, quizType: e.target.value })}>
            <option>Graded Quiz</option>
            <option>Practice Quiz</option>
            <option>Graded Survey</option>
            <option>Ungraded Survey</option>
          </select>
        </label>
        <label className={labelClass}>
          Assignment Group
          <select value={quiz.assignmentGroup} className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, assignmentGroup: e.target.value })}>
            <option>Quizzes</option>
            <option>Exams</option>
            <option>Assignments</option>
            <option>Project</option>
          </select>
        </label>
        <label className={labelClass}>
          Time Limit (Minutes)
          <input type="number" min={1} required value={quiz.timeLimit || ""} className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, timeLimit: Number(e.target.value) })} />
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.shuffleAnswers}
            onChange={(e) => setQuiz({ ...quiz, shuffleAnswers: e.target.checked })}
          />
          Shuffle Answers
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.multipleAttempts}
            onChange={(e) => setQuiz({ ...quiz, multipleAttempts: e.target.checked })}
          />
          Multiple Attempts
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.showCorrectAnswers}
            onChange={(e) => setQuiz({ ...quiz, showCorrectAnswers: e.target.checked })}
          />
          Show Correct Answers
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.oneQuestionAtATime}
            onChange={(e) => setQuiz({ ...quiz, oneQuestionAtATime: e.target.checked })}
          />
          One Question at a Time
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.webcamRequired}
            onChange={(e) => setQuiz({ ...quiz, webcamRequired: e.target.checked })}
          />
          Webcam Required
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={quiz.lockQuestionsAfterAnswering}
            onChange={(e) => setQuiz({ ...quiz, lockQuestionsAfterAnswering: e.target.checked })}
          />
          Lock Questions After Answering
        </label>
        {quiz.multipleAttempts && (
          <label className={labelClass}>
            How Many Attempts
            <input type="number" min={1} required value={quiz.howManyAttempts || ""} className={inputClass}
              onChange={(e) => setQuiz({ ...quiz, howManyAttempts: Number(e.target.value) })} />
          </label>
        )}
        <label className={labelClass}>
          Access Code
          <input value={quiz.accessCode ?? ""} className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, accessCode: e.target.value })} />
        </label>
        <label className={labelClass}>
          Due
          <input
            type="date"
            value={quiz.due}
            className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, due: e.target.value })}
          />
        </label>
        <label className={labelClass}>
          Available From
          <input
            type="date"
            value={quiz.available}
            className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, available: e.target.value })}
          />
        </label>
        <label className={labelClass}>
          Until
          <input
            type="date"
            value={quiz.until}
            className={inputClass}
            onChange={(e) => setQuiz({ ...quiz, until: e.target.value })}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <Link href={quizList} className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm">Cancel</Link>
          <button type="button" onClick={() => save(false)}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm">Save</button>
          <button id="wd-save-and-publish-quiz" type="button" onClick={() => save(true)}
            className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">
            Save and Publish
          </button>
        </div>
      </div>
    </div>
  );
}
