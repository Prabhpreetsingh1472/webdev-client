"use client";
import { useParams } from "next/navigation";
import { useState } from "react";
import useQuiz from "../../../useQuiz";
import { useAccountContext } from "../../../../../../account/AccountContext";
import * as client from "../../../client";
import RichTextEditor, { RichText } from "../../../RichText";
import QuizEditorTabs from "../../../QuizEditorTabs";

const questionTypes: Record<client.Question["type"], string> = {
  "multiple-choice": "Multiple Choice",
  "true-false": "True/False",
  "fill-in": "Fill in the Blank",
};

export default function QuizQuestionsPage() {
  const { cid, qid } = useParams<{ cid: string; qid: string }>();
  const { currentUser } = useAccountContext();
  const faculty = currentUser?.role === "FACULTY";
  const { quiz, error } = useQuiz(cid, qid, faculty);
  if (!faculty) return <p>Only faculty can edit quizzes.</p>;
  if (error) return <p className="text-red-700">{error}</p>;
  if (!quiz || quiz._id !== qid || quiz.course !== cid) return <p>Loading questions…</p>;
  return <QuestionsEditor quiz={quiz} />;
}

function QuestionsEditor({ quiz }: { quiz: client.Quiz }) {
  const [savedQuestions, setSaved] = useState(quiz.questions ?? []);
  const [questions, setQuestions] = useState(savedQuestions);
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState<client.Question>();

  const addQuestion = () => {
    setMessage("");
    setDraft({
      id: crypto.randomUUID(), type: "multiple-choice", title: "", body: "", points: 1,
      choices: ["", ""], correctChoice: 0, correctAnswers: [""],
    });
  };
  const applyQuestion = (question: client.Question) => {
    setQuestions((current) => {
      const index = current.findIndex((item) => item.id === question.id);
      if (index === -1) return [...current, question];

      const updatedQuestions = [...current];
      updatedQuestions[index] = question;
      return updatedQuestions;
    });
    setDraft(undefined);
    setMessage("");
  };
  const save = async () => {
    setMessage("");
    try {
      await client.updateQuiz(quiz.course, quiz._id, { questions });
      setSaved(questions);
      setMessage("Questions saved.");
    } catch (error) {
      setMessage(client.quizError(error, "Could not save questions."));
    }
  };

  return (
    <div id="wd-quiz-questions" className="max-w-xl">
      <h3 className="mb-3 text-lg font-semibold">Edit Quiz Questions</h3>
      <QuizEditorTabs path={`/courses/${quiz.course}/quizzes/${quiz._id}/edit`} questions />
      <p className="mb-3 font-medium">Points: {client.quizPoints({ ...quiz, questions })}</p>
      {!questions.length && !draft && <p>No questions yet.</p>}
      <div className="grid gap-3">
        {questions.map((question) => draft?.id === question.id ? (
          <QuestionEditor key={question.id} initial={draft} onSave={applyQuestion}
            onCancel={() => setDraft(undefined)} />
        ) : (
          <div key={question.id} className="rounded border border-neutral-300 p-3">
            <h4 className="font-semibold">{question.title}</h4>
            <p className="text-sm">{questionTypes[question.type]} · {question.points} pts</p>
            <RichText value={question.body} />
            <div className="mt-2 flex gap-2">
              <button type="button" className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
                disabled={!!draft} onClick={() => setDraft(question)}>Edit</button>
              <button type="button" className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
                disabled={!!draft}
                onClick={() => setQuestions(questions.filter((item) => item.id !== question.id))}>Delete</button>
            </div>
          </div>
        ))}
        {draft && !questions.some((question) => question.id === draft.id) && (
          <QuestionEditor key={draft.id} initial={draft} onSave={applyQuestion}
            onCancel={() => setDraft(undefined)} />
        )}
      </div>
      {message && <p role="status" className="mt-3">{message}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
          onClick={addQuestion} disabled={!!draft}>+ New Question</button>
        <button type="button" className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
          onClick={() => {
            setQuestions(savedQuestions);
            setDraft(undefined);
            setMessage("");
          }}>Cancel</button>
        <button type="button" className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white disabled:opacity-50"
          onClick={save} disabled={!!draft}>Save</button>
      </div>
    </div>
  );
}

function QuestionEditor({ initial, onSave, onCancel }: {
  initial: client.Question;
  onSave: (question: client.Question) => void;
  onCancel: () => void;
}) {
  const [question, setQuestion] = useState(initial);
  const [error, setError] = useState("");
  const inputClass = "block w-full rounded border border-neutral-300 px-3 py-2";
  const labelClass = "block font-medium";
  const options = question.type === "fill-in" ? question.correctAnswers : question.choices;
  const optionLabel = question.type === "fill-in" ? "Correct Answer" : "Choice";

  const setOptions = (values: string[], removedIndex?: number) => {
    if (question.type === "fill-in") {
      setQuestion({ ...question, correctAnswers: values });
      return;
    }
    let correctChoice = question.correctChoice;
    if (removedIndex === correctChoice) correctChoice = 0;
    else if (removedIndex !== undefined && removedIndex < correctChoice) correctChoice--;
    setQuestion({ ...question, choices: values, correctChoice });
  };

  const saveQuestion = () => {
    if (!question.title.trim() || (question.type !== "true-false" && options.some((option) => !option.trim()))) {
      setError("Enter a title and complete every answer field.");
      return;
    }
    onSave(question);
  };

  return (
    <div className="grid gap-3 rounded border border-neutral-300 p-3">
      <label className={labelClass}>Title
        <input required className={inputClass} value={question.title}
          onChange={(event) => setQuestion({ ...question, title: event.target.value })} />
      </label>
      <label className={labelClass}>Question Type
        <select className={inputClass} value={question.type} onChange={(event) =>
          setQuestion({ ...question, type: event.target.value as client.Question["type"], correctChoice: 0 })}>
          <option value="multiple-choice">Multiple Choice</option>
          <option value="true-false">True/False</option>
          <option value="fill-in">Fill in the Blank</option>
        </select>
      </label>
      <label className={labelClass}>Points
        <input type="number" min="0" step="any" required className={inputClass} value={question.points}
          onChange={(event) => setQuestion({ ...question, points: Number(event.target.value) })} />
      </label>
      <RichTextEditor label="Question" value={question.body}
        onChange={(body) => setQuestion((current) => ({ ...current, body }))} />
      {question.type === "true-false" ? (
        <fieldset className="flex gap-3">
          <legend className="font-medium">Correct Answer</legend>
          <label className="flex gap-1">
            <input
              type="radio"
              name="correct-choice"
              checked={question.correctChoice === 0}
              onChange={() => setQuestion({ ...question, correctChoice: 0 })}
            />
            True
          </label>
          <label className="flex gap-1">
            <input
              type="radio"
              name="correct-choice"
              checked={question.correctChoice === 1}
              onChange={() => setQuestion({ ...question, correctChoice: 1 })}
            />
            False
          </label>
        </fieldset>
      ) : (
        <fieldset className="grid gap-2">
          <legend className="font-medium">{optionLabel}s</legend>
          {options.map((option, index) => (
            <div key={index} className="flex items-end gap-2">
              {question.type === "multiple-choice" && (
                <input type="radio" name="correct-choice" className="mb-3"
                  aria-label={`Mark choice ${index + 1} correct`} checked={question.correctChoice === index}
                  onChange={() => setQuestion({ ...question, correctChoice: index })} />
              )}
              <label className="block flex-1">
                {optionLabel} {index + 1}
                {question.type === "multiple-choice" ? (
                  <textarea rows={2} required className={inputClass} value={option}
                    onChange={(event) => setOptions(options.map((value, i) => i === index ? event.target.value : value))} />
                ) : (
                  <input required className={inputClass} value={option}
                    onChange={(event) => setOptions(options.map((value, i) => i === index ? event.target.value : value))} />
                )}
              </label>
              <button type="button" className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm disabled:opacity-50"
                disabled={options.length <= (question.type === "fill-in" ? 1 : 2)}
                onClick={() => setOptions(options.filter((_, i) => i !== index), index)}>Remove</button>
            </div>
          ))}
          <button type="button" className="justify-self-start rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
            onClick={() => setOptions([...options, ""])}>Add {optionLabel}</button>
        </fieldset>
      )}
      {error && <p className="text-red-700">{error}</p>}
      <div className="flex gap-2">
        <button type="button" className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
          onClick={onCancel}>Cancel</button>
        <button type="button" className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          onClick={saveQuestion}>Save / Update Question</button>
      </div>
    </div>
  );
}
