"use client";
import { useEffect, useState } from "react";
import { FaPlus } from "react-icons/fa";
import * as client from "../../(kambaz)/account/client";
import type { User } from "../../(kambaz)/account/users/page";
export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const fetchUsers = async () => {
    setUsers(await client.findAllUsers());
  };
  useEffect(() => {
    fetchUsers();
  }, []);
  const filterUsersByRole = async (next: string) => {
    setRole(next);
    if (next) setUsers(await client.findUsersByRole(next));
    else await fetchUsers();
  };
  const filterUsersByName = async (next: string) => {
    setName(next);
    if (next) setUsers(await client.findUsersByPartialName(next));
    else await fetchUsers();
  };
  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };
  const deleteUser = async (userId: string) => {
    await client.deleteUser(userId);
    setUsers(users.filter((u) => u._id !== userId));
  };
  return (
    <div id="wd-lab6-users">
      <button onClick={createUser} type="button">
        <FaPlus className="me-2 inline" />
        Users
      </button>
      <h3>Users</h3>
      <input onChange={(e) => filterUsersByName(e.target.value)} value={name} placeholder="Search people"
        className="me-2 mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1" />
      <select onChange={(e) => filterUsersByRole(e.target.value)} value={role}
        className="mb-2 w-1/4 rounded border border-neutral-300 px-2 py-1">
        <option value="">All Roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
      </select>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
            <th>Email</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user._id}>
              <td>{user.firstName} {user.lastName}</td>
              <td>{user.role}</td>
              <td>{user.email}</td>
              <td>
                <button type="button" onClick={() => deleteUser(user._id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
