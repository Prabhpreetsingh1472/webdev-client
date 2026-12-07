import Link from "next/link";

export default function Kambaz() {
  return (
    <main className="max-w-xl p-4">
      <h1 className="mb-3 text-xl font-semibold">Kambaz with Quiz Project</h1>
      <p className="mb-2">CS4550 Web Development, Section 1</p>
      <p className="mb-2">Prabhpreet Singh</p>
      <ul className="mb-3">
        <li><a href="https://github.com/Prabhpreetsingh1472/webdev-client">Frontend repository</a></li>
        <li><a href="https://github.com/Prabhpreetsingh1472/webdev-server">Backend repository</a></li>
      </ul>
      <div className="flex gap-2">
        <Link href="/account/signin" className="bg-red-600 px-3 py-1 text-white">Sign in</Link>
        <Link href="/account/signup" className="border px-3 py-1">Sign up</Link>
      </div>
    </main>
  );
}
