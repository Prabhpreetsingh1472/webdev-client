"use client";
import { useState } from "react";
import * as client from "./client";
import type { Todo } from "./client";
export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const findAll = async () => {
    setTodos(await client.findAllTodos());
  };
  const findCompleted = async () => {
    setTodos(await client.findCompletedTodos());
  };
  const create = async () => {
    const todo = await client.createTodo({ title });
    setTodos([...todos, todo]);
  };
  const toggle = async (todo: Todo) => {
    const updated = await client.updateTodo({ ...todo, completed: !todo.completed });
    setTodos(todos.map((t) => (t._id === todo._id ? updated : t)));
  };
  const remove = async (todoId: string) => {
    await client.deleteTodo(todoId);
    setTodos(todos.filter((t) => t._id !== todoId));
  };
  return (
    <div id="wd-lab6-todos">
      <h3>Lab 6 todos (Mongoose CRUD)</h3>
      <div className="mt-2">
        <button type="button" id="wd-lab6-find-all" onClick={findAll}>
          Find all
        </button>
        <button type="button" id="wd-lab6-find-completed" onClick={findCompleted}>
          Find completed
        </button>
      </div>
      <input id="wd-lab6-todo-title" value={title} onChange={(e) => setTitle(e.target.value)}
        className="me-2 mb-2 rounded border border-neutral-300 px-2 py-1" />
      <button type="button" id="wd-lab6-create" onClick={create}>
        Create
      </button>
      <ul id="wd-lab6-todo-list">
        {todos.map((todo) => (
          <li key={todo._id} className="mb-1">
            <input type="checkbox" checked={todo.completed} onChange={() => toggle(todo)} className="me-2" />
            {todo.title}
            <button type="button" onClick={() => remove(todo._id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
      <hr />
    </div>
  );
}
