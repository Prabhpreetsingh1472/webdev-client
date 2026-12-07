import Link from "next/link";

export default function QuizEditorTabs({
  path,
  questions = false,
}: {
  path: string;
  questions?: boolean;
}) {
  return (
    <div role="navigation" aria-label="Quiz editor" className="mb-3 flex gap-3">
      <Link href={path} aria-current={!questions ? "page" : undefined}
        className={!questions ? "font-semibold underline" : undefined}>
        Details
      </Link>
      <Link href={`${path}/questions`} aria-current={questions ? "page" : undefined}
        className={questions ? "font-semibold underline" : undefined}>
        Questions
      </Link>
    </div>
  );
}
