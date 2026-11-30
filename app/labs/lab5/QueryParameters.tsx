"use client";
import { useState } from "react";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const input = "mb-2 block w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5";
const button = "mb-2 me-2 inline-block rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white no-underline";
export default function QueryParameters() {
  const [a, setA] = useState("34");
  const [b, setB] = useState("23");
  return (
    <div id="wd-query-parameters">
      <h3>Query Parameters</h3>
      <input className={input} id="wd-query-parameter-a" type="number"
        value={a} onChange={(e) => setA(e.target.value)} />
      <input className={input} id="wd-query-parameter-b" type="number"
        value={b} onChange={(e) => setB(e.target.value)} />
      <a className={button} id="wd-query-parameter-add"
        href={`${HTTP_SERVER}/lab5/calculator?operation=add&a=${a}&b=${b}`}>
        Add {a} + {b}
      </a>
      <a className={button} id="wd-query-parameter-subtract"
        href={`${HTTP_SERVER}/lab5/calculator?operation=subtract&a=${a}&b=${b}`}>
        Subtract {a} - {b}
      </a>
      <a className={button} id="wd-query-parameter-multiply"
        href={`${HTTP_SERVER}/lab5/calculator?operation=multiply&a=${a}&b=${b}`}>
        Multiply {a} &times; {b}
      </a>
      <a className={button} id="wd-query-parameter-divide"
        href={`${HTTP_SERVER}/lab5/calculator?operation=divide&a=${a}&b=${b}`}>
        Divide {a} &divide; {b}
      </a>
      <hr />
    </div>
  );
}
