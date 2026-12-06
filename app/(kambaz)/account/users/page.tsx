"use client";

import { useEffect, useState } from "react";
import { useAccountContext, type User } from "../AccountContext";
import { accountError, findAllUsers } from "../client";
import PeopleTable from "../../courses/[cid]/people/Table";
import PeopleDetails, { roles } from "../../courses/[cid]/people/Details";

export default function UsersPage() {
  const { currentUser } = useAccountContext();
  const admin = currentUser?.role === "ADMIN";
  const [users, setUsers] = useState<User[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string>();
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!admin) return;
    let active = true;
    const timer = setTimeout(() => {
      findAllUsers({ role, name }).then(
        (results) => {
          if (!active) return;
          setUsers(results);
          setError("");
        },
        (error: unknown) => {
          if (active) setError(accountError(error, "Unable to load users."));
        },
      );
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [admin, name, role, revision]);

  if (!admin) return <p>Sign in as an administrator to manage users.</p>;

  return (
    <section id="wd-users">
      <h2 className="mb-3 text-xl font-semibold">Users</h2>
      <div className="mb-3 flex flex-wrap gap-3">
        <input id="wd-search-people" aria-label="Search by name" placeholder="Search by name"
          className="rounded border border-neutral-400 px-2 py-1"
          value={name} onChange={(event) => setName(event.target.value)} />
        <select id="wd-select-role" aria-label="Filter by role"
          className="rounded border border-neutral-400 px-2 py-1"
          value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">All roles</option>
          {roles.map((option) => <option key={option}>{option}</option>)}
        </select>
        <button type="button" id="wd-add-user" className="rounded bg-blue-700 px-3 py-1 text-white"
          onClick={() => setSelected("")}>Add User</button>
      </div>
      {error && <p role="alert">{error}</p>}
      <PeopleTable users={users} onSelect={setSelected} />
      {selected !== undefined && (
        <PeopleDetails key={selected} userId={selected} canDelete={selected !== currentUser?._id}
          onClose={() => setSelected(undefined)}
          onChange={() => {
            setRevision((value) => value + 1);
            setSelected(undefined);
          }} />
      )}
    </section>
  );
}
