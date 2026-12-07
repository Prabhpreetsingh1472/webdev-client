"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAccountContext } from "../../../../../account/AccountContext";
import * as client from "../../client";
import QuizResult from "../../QuizResult";
import { RichText } from "../../RichText";
import useQuiz from "../../useQuiz";

export default function TakeQuizPage() {
  const { currentUser } = useAccountContext();
  if (!currentUser) return <p>Sign in to take this quiz.</p>;
  return <TakeQuiz preview={currentUser.role === "FACULTY"} />;
}

function TakeQuiz({ preview }: { preview: boolean }) {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const [result, setResult] = useState<client.QuizResult>();
  const [accessCode, setAccessCode] = useState("");
  const [attempt, setAttempt] = useState<client.QuizAttempt>();
  const [error, setError] = useState("");
  const { quiz, error: loadError } = useQuiz(cid, qid, true);
  const path = `/courses/${cid}/quizzes/${qid}`;

  const start = async () => {
    setError("");
    try {
      if (preview) {
        const previewAttempt = await client.startPreview(cid, qid);
        setAttempt(previewAttempt);
      } else {
        const studentAttempt = await client.startAttempt(cid, qid, accessCode);
        setAttempt(studentAttempt);
      }
    } catch (error) {
      setError(client.quizError(error, "Could not start this quiz."));
    }
  };
  const submit = async (id: string, answers: Record<string, string>) => {
    setError("");
    try {
      if (preview) {
        setResult(await client.submitPreview(cid, qid, answers));
      } else {
        setResult(await client.submitAttempt(cid, qid, id, answers));
      }
    } catch (error) {
      setError(client.quizError(error, "Could not submit this quiz. Try again."));
    }
  };

  if (loadError) return <p className="text-red-700">{loadError}</p>;
  if (!quiz) return <p>Loading quiz…</p>;

  let startLabel = quiz.active ? "Resume Quiz" : "Begin Quiz";
  let canBegin = quiz.canStart || quiz.active;
  let unavailableMessage = "This quiz is unavailable or you have no attempts left.";
  if (preview) {
    canBegin = Boolean(quiz.questions?.length);
    startLabel = "Start Preview";
    unavailableMessage = "Add a question before previewing this quiz.";
  }

  return (
    <div id="wd-take-quiz" className="max-w-2xl">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <Link href={path} className="text-red-700 hover:underline">Quiz Details</Link>
        {preview && (
          <Link href={`${path}/edit/questions`}
            className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm">Edit Quiz</Link>
        )}
      </div>
      <h3 className="mb-3 text-lg font-semibold">{preview ? "Preview: " : ""}{quiz.title}</h3>
      {error && <p className="my-2 text-red-700">{error}</p>}
      {result && <QuizResult result={result} preview={preview} />}
      {!result && attempt && <QuizPlayer attempt={attempt} onSubmit={submit} />}
      {!result && !attempt && (
        <div className="grid gap-3">
          <RichText value={quiz.description} />
          {!preview && quiz.requiresAccessCode && !quiz.active && (
            <label className="block max-w-xs">Access Code
              <input type="password" className="block w-full rounded border border-neutral-300 px-3 py-2"
                value={accessCode} onChange={(event) => setAccessCode(event.target.value)} />
            </label>
          )}
          {canBegin ? (
            <button type="button" onClick={start}
              className="justify-self-start rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">
              {startLabel}
            </button>
          ) : <p>{unavailableMessage}</p>}
        </div>
      )}
    </div>
  );
}

function QuizPlayer({ attempt, onSubmit }: {
  attempt: client.QuizAttempt;
  onSubmit: (id: string, answers: Record<string, string>) => Promise<void>;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [locked, setLocked] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(() => Math.max(0, Math.ceil((attempt.deadline - Date.now()) / 1000)));
  const submit = () => onSubmit(attempt.id, answers);

  useEffect(() => {
    const timer = setInterval(() => {
      setRemaining(Math.max(0, Math.ceil((attempt.deadline - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [attempt.deadline]);

  useEffect(() => {
    if (remaining === 0) submit();
  }, [remaining]);

  const oneAtATime = attempt.oneQuestionAtATime;
  const visibleQs = oneAtATime ? attempt.questions.slice(index, index + 1) : attempt.questions;
  const move = (next: number) => {
    const question = attempt.questions[index];
    if (attempt.lockQuestionsAfterAnswering && answers[question.id]) {
      setLocked((current) => [...current, question.id]);
    }
    setIndex(next);
  };

  return (
    <div className="grid gap-3">
      <p>Time remaining: {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}</p>
      {oneAtATime && <p>Question {index + 1} of {attempt.questions.length}</p>}
      {visibleQs.map((question) => (
        <fieldset key={question.id} disabled={remaining === 0 || locked.includes(question.id)}
          className="grid gap-2 rounded border border-neutral-300 p-3">
          <legend className="px-1 font-semibold">{question.title} ({question.points} pts)</legend>
          <RichText value={question.body} />
          {question.type === "fill-in" ? (
            <label className="block">Your answer
              <input className="block w-full rounded border border-neutral-300 px-3 py-2" value={answers[question.id] ?? ""}
                onChange={(event) => setAnswers({ ...answers, [question.id]: event.target.value })} />
            </label>
          ) : question.choices.map((choice) => (
            <label key={choice.value} className="flex gap-2 whitespace-pre-wrap">
              <input type="radio" name={question.id} value={choice.value}
                checked={answers[question.id] === choice.value}
                onChange={() => setAnswers({ ...answers, [question.id]: choice.value })} />
              {choice.text}
            </label>
          ))}
        </fieldset>
      ))}
      <div className="flex flex-wrap gap-2">
        {oneAtATime && index > 0 && (
          <button type="button" className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            onClick={() => move(index - 1)}>Previous</button>
        )}
        {oneAtATime && index < attempt.questions.length - 1 && (
          <button type="button" className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            onClick={() => move(index + 1)}>Next</button>
        )}
        <button type="button" onClick={submit}
          className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white">Submit Quiz</button>
      </div>
    </div>
  );
}
