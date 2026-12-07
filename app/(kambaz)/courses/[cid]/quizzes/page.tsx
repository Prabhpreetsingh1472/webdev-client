"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { FaBan, FaPlus } from "react-icons/fa";
import { IoEllipsisVertical, IoRocketOutline } from "react-icons/io5";
import GreenCheckmark from "../modules/GreenCheckmark";
import { useAccountContext } from "../../../account/AccountContext";
import * as client from "./client";

export default function Quizzes() {
  const { cid } = useParams<{ cid: string }>();
  const router = useRouter();
  const { currentUser } = useAccountContext();
  const faculty = currentUser?.role === "FACULTY";
  const [openQuizMenu, setOpenQuizMenu] = useState<string>();
  const [quizzes, setQuizzes] = useState<client.Quiz[]>();
  const [sortBy, setSortBy] = useState<"title" | "due" | "available">("title");
  const [quizToDelete, setQuizToDelete] = useState<client.Quiz>();
  const path = `/courses/${cid}/quizzes`;

  useEffect(() => {
    if (!currentUser) return;
    const load = async () => {
      setQuizzes(await client.findQuizzesForCourse(cid));
    };
    load();
  }, [cid, currentUser]);

  const onAddQuiz = async () => {
    const quiz = await client.createQuizForCourse(cid);
    router.push(`${path}/${quiz._id}/edit`);
  };
  const onTogglePublished = async (quiz: client.Quiz) => {
    await client.updateQuiz(cid, quiz._id, { published: !quiz.published });
    setQuizzes((current) => current?.map((item) =>
      item._id === quiz._id ? { ...item, published: !quiz.published } : item));
    setOpenQuizMenu(undefined);
  };
  const onDeleteQuiz = async (quizId: string) => {
    await client.deleteQuiz(cid, quizId);
    setQuizzes((current) => current?.filter((item) => item._id !== quizId));
  };

  if (!currentUser) return <p>Sign in to view quizzes.</p>;

  const sortedQuizzes = quizzes?.slice().sort((a, b) => {
    if (sortBy === "title") return a.title.localeCompare(b.title);
    return (a[sortBy] || "9999").localeCompare(b[sortBy] || "9999");
  });

  return (
    <div id="wd-quizzes">
      {faculty && (
        <div className="mb-4 flex justify-end">
          <button
            id="wd-add-quiz"
            type="button"
            onClick={onAddQuiz}
            className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <FaPlus /> Quiz
          </button>
        </div>
      )}
      <h3 id="wd-quizzes-title" className="mb-3 rounded bg-neutral-200 p-3 text-lg">
        Assignment Quizzes
      </h3>
      {!sortedQuizzes && <p>Loading quizzes…</p>}
      {sortedQuizzes?.length === 0 && (
        <p>{faculty ? "No quizzes yet. Click + Quiz to add one." : "No quizzes yet."}</p>
      )}
      <ul id="wd-quiz-list" className="m-0 list-none p-0">
        {sortedQuizzes?.map((quiz) => (
          <li key={quiz._id} className="wd-quiz-list-item mb-3 flex gap-3 border border-neutral-300 border-l-[3px] border-l-green-600 bg-white p-3">
            <IoRocketOutline className="mt-1 shrink-0 text-xl text-green-700" />
            <div className="min-w-0 flex-1">
              <Link href={`${path}/${quiz._id}`} className="wd-quiz-link font-semibold text-neutral-900 no-underline">
                {quiz.title}
              </Link>
              <div className="mt-1 text-sm text-neutral-600">
                <b>{client.quizAvailability(quiz)}</b> | Due {quiz.due || "—"} | {client.quizPoints(quiz)} pts | {quiz.questionCount ?? quiz.questions?.length ?? 0} questions
                {quiz.latest && ` | Score: ${quiz.latest.score}/${quiz.latest.points}`}
              </div>
            </div>
            {faculty && (
              <div className="flex items-start gap-2">
                <span className="mt-1 cursor-pointer" title={quiz.published ? "Unpublish quiz" : "Publish quiz"}
                  onClick={() => onTogglePublished(quiz)}>
                  {quiz.published ? <GreenCheckmark /> : <FaBan className="text-lg text-red-600" />}
                </span>
                <div className="relative">
                  <IoEllipsisVertical
                    className="mt-1 cursor-pointer text-xl"
                    title="Quiz actions"
                    onClick={() => setOpenQuizMenu(openQuizMenu === quiz._id ? undefined : quiz._id)}
                  />
                  {openQuizMenu === quiz._id && (
                    <div className="absolute right-0 z-10 grid w-44 gap-1 rounded border border-neutral-300 bg-white p-2 text-sm shadow-sm">
                      <Link href={`${path}/${quiz._id}`} className="rounded px-2 py-1 hover:bg-neutral-100">Edit</Link>
                      <button type="button" className="rounded px-2 py-1 text-left hover:bg-neutral-100"
                        onClick={() => onTogglePublished(quiz)}>
                        {quiz.published ? "Unpublish" : "Publish"}
                      </button>
                      <button type="button" className="rounded px-2 py-1 text-left text-red-600 hover:bg-neutral-100"
                        onClick={() => { setQuizToDelete(quiz); setOpenQuizMenu(undefined); }}>
                        Delete
                      </button>
                      <label className="block px-2 py-1">
                        Sort by
                        <select value={sortBy} className="mt-1 block w-full rounded border border-neutral-300 px-2 py-1"
                          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
                          <option value="title">Name</option>
                          <option value="available">Available Date</option>
                          <option value="due">Due Date</option>
                        </select>
                      </label>
                    </div>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
      {quizToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          id="wd-delete-quiz-dialog"
        >
          <div className="w-full max-w-md rounded-lg bg-white shadow-lg">
            <div className="border-b border-neutral-200 px-4 py-3">
              <h3 className="m-0 text-lg font-semibold">Delete Quiz</h3>
            </div>
            <p className="m-0 px-4 py-3">
              Are you sure you want to remove <strong>{quizToDelete.title}</strong>?
            </p>
            <div className="flex justify-end gap-2 border-t border-neutral-200 px-4 py-3">
              <button
                type="button"
                onClick={() => setQuizToDelete(undefined)}
                className="rounded border border-neutral-300 bg-white px-3 py-1.5 text-sm"
                id="wd-delete-quiz-cancel"
              >
                No
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteQuiz(quizToDelete._id);
                  setQuizToDelete(undefined);
                }}
                className="rounded bg-red-600 px-3 py-1.5 text-sm font-medium text-white"
                id="wd-delete-quiz-confirm"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
