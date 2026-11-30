"use client";
import { useState } from "react";
const input = "mb-2 block w-full max-w-sm rounded border border-neutral-300 px-3 py-1.5";
const button = "mb-2 me-2 inline-block rounded bg-blue-600 px-3 py-1.5 text-sm font-medium text-white";
const SYMBOLS: Record<string, string> = {
  add: "+",
  subtract: "-",
  multiply: "×",
  divide: "÷",
};
export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const calculate = async (op: string = operation) => {
    const params = new URLSearchParams({ a, b, operation: op });
    try {
      const response = await fetch(`/api/lab5/calculator?${params}`);
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? `HTTP ${response.status}`);
        setResult("");
        return;
      }
      setError("");
      setResult(`${data.a} ${SYMBOLS[data.operation]} ${data.b} = ${data.result}`);
    } catch (e) {
      setError(String(e));
      setResult("");
    }
  };
  return (
    <div id="wd-calculator-next-web-api">
      <h3>Calculator (Next.js Web API)</h3>
      <label htmlFor="wd-calculator-a">A:</label>
      <input id="wd-calculator-a" className={input} type="number" placeholder="A"
        value={a} onChange={(e) => setA(e.target.value)} />
      <label htmlFor="wd-calculator-b">B:</label>
      <input id="wd-calculator-b" className={input} type="number" placeholder="B"
        value={b} onChange={(e) => setB(e.target.value)} />
      <label htmlFor="wd-calculator-operation">Operation:</label>
      <select id="wd-calculator-operation" className={input} value={operation}
        onChange={(e) => {
          setOperation(e.target.value);
          calculate(e.target.value);
        }}>
        <option value="add">+</option>
        <option value="subtract">-</option>
        <option value="multiply">×</option>
        <option value="divide">÷</option>
      </select>
      <button type="button" id="wd-calculator-calculate" className={button}
        onClick={() => calculate()}>
        Calculate
      </button>
      <input id="wd-calculator-result" className={input} readOnly value={error || result}
        placeholder="Result" />
      <hr />
    </div>
  );
}
