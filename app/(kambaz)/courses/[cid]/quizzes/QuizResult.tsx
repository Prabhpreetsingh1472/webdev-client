import type { QuizResult as Result } from "./client";
import { RichText } from "./RichText";

export default function QuizResult({
  result,
  preview = false,
}: {
  result: Result;
  preview?: boolean;
}) {
  return (
    <div className="my-4 grid gap-3">
      <h4 className="text-lg font-semibold">{preview ? "Preview Result" : "Latest Attempt"}</h4>
      <p className="font-medium">Score: {result.score} / {result.points}</p>
      {!preview && (
        <p>Submitted: <span>{new Date(result.submittedAt).toLocaleString()}</span></p>
      )}
      {result.responses.map((response) => (
        <div key={response.id} className="border p-2">
          <h5 className="font-semibold">{response.title}</h5>
          <RichText value={response.body} />
          <p className={response.correct ? "text-green-700" : "text-red-700"}>
            {response.correct ? "✓ Correct" : "✗ Incorrect"} — {response.answer || "No answer"}
          </p>
          {response.correctAnswer !== undefined && <p>Correct answer: {response.correctAnswer}</p>}
        </div>
      ))}
    </div>
  );
}
