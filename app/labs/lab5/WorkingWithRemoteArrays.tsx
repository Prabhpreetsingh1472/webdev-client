"use client";
import { useState } from "react";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const row = "mb-2 flex flex-wrap items-center gap-3";
const input = "w-80 max-w-full rounded border border-neutral-300 px-3 py-1.5";
const button = "inline-block rounded bg-blue-600 px-3 py-1.5 text-white";
const redButton = "inline-block rounded bg-red-600 px-3 py-1.5 text-white";
export default function WorkingWithRemoteArrays() {
  const API = `${HTTP_SERVER}/lab5/todos`;
  const [todo, setTodo] = useState({
    id: "1",
    title: "NodeJS Assignment",
    description: "Create a NodeJS server with ExpressJS",
    completed: false,
  });
  return (
    <div id="wd-working-with-remote-arrays">
      <h3>Working with Arrays</h3>

      <h4>Retrieving Arrays</h4>
      <div className={row}>
        <a id="wd-retrieve-todos" className={button} href={API}>
          Get Todos
        </a>
      </div>

      <h4>Retrieving an Item from an Array by ID</h4>
      <div className={row}>
        <a id="wd-retrieve-todo-by-id" className={button} href={`${API}/${todo.id}`}>
          Get Todo by ID
        </a>
        <input id="wd-todo-id" className={input} value={todo.id}
          onChange={(e) => setTodo({ ...todo, id: e.target.value })} />
      </div>

      <h4>Filtering Array Items</h4>
      <div className={row}>
        <a id="wd-retrieve-completed-todos" className={button} href={`${API}?completed=true`}>
          Get Completed Todos
        </a>
      </div>

      <h4>Creating new Items in an Array</h4>
      <div className={row}>
        <a id="wd-create-todo" className={button} href={`${API}/create`}>
          Create Todo
        </a>
      </div>

      <h4>Removing from an Array</h4>
      <div className={row}>
        <a id="wd-remove-todo" className={redButton} href={`${API}/${todo.id}/delete`}>
          Remove Todo with ID = {todo.id}
        </a>
      </div>

      <h4>Updating an Item in an Array</h4>
      <div className={row}>
        <a id="wd-update-todo-title" className={button}
          href={`${API}/${todo.id}/title/${todo.title}`}>
          Update Todo
        </a>
        <input className={input} value={todo.id}
          onChange={(e) => setTodo({ ...todo, id: e.target.value })} />
        <input className={input} value={todo.title}
          onChange={(e) => setTodo({ ...todo, title: e.target.value })} />
      </div>
      <div className={row}>
        <a id="wd-update-todo-completed" className={button}
          href={`${API}/${todo.id}/completed/${todo.completed}`}>
          Complete Todo ID = {todo.id}
        </a>
        <input id="wd-todo-completed" type="checkbox" className="h-5 w-5"
          checked={todo.completed}
          onChange={(e) => setTodo({ ...todo, completed: e.target.checked })} />
      </div>
      <div className={row}>
        <a id="wd-update-todo-description" className={button}
          href={`${API}/${todo.id}/description/${todo.description}`}>
          Describe Todo ID = {todo.id}
        </a>
        <input id="wd-todo-description" className={input} value={todo.description}
          onChange={(e) => setTodo({ ...todo, description: e.target.value })} />
      </div>
      <hr />
    </div>
  );
}
