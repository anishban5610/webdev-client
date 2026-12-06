"use client";

import { useEffect, useState } from "react";
import type { User } from "../../(kambaz)/account/AccountContext";
import { accountError, findAllUsers } from "../../(kambaz)/account/client";
import PeopleDetails, { roles } from "../../(kambaz)/courses/[cid]/people/Details";

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [selected, setSelected] = useState<string>();
  const [revision, setRevision] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    const timer = setTimeout(async () => {
      try {
        const results = await findAllUsers({ name, role });
        if (active) setUsers(results);
      } catch (error) {
        if (active) setError(accountError(error, "Unable to load users."));
      } finally {
        if (active) setLoading(false);
      }
    }, name ? 150 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [name, role, revision]);

  return (
    <section id="wd-lab6-users" className="mt-4 border-b border-neutral-400 pb-3">
      <h3 className="mb-3 text-base font-bold">Users</h3>
      <div className="mb-3 flex flex-wrap items-center gap-2 font-sans text-xs">
        <button type="button" id="wd-add-user" className="rounded-sm border border-red-800 bg-red-700 px-2.5 py-1.5 font-semibold text-white"
          onClick={() => setSelected("")}>+ Users</button>
        <input id="wd-search-people" aria-label="Search people" placeholder="Search people"
          className="w-36 rounded-sm border border-neutral-400 px-2 py-1.5"
          value={name} onChange={(event) => setName(event.target.value)} />
        <select id="wd-select-role" aria-label="Filter by role"
          className="w-28 rounded-sm border border-neutral-400 bg-white px-2 py-1.5"
          value={role} onChange={(event) => setRole(event.target.value)}>
          <option value="">All Roles</option>
          {roles.map((option) => <option key={option}>{option}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="mb-2 text-red-800">{error}</p>}
      <div className="overflow-x-auto" aria-busy={loading}>
        <table className="w-full border-collapse text-left text-xs">
          <thead className="border-b border-neutral-300">
            <tr>
              <th scope="col" className="w-1/2 p-1.5">Name</th>
              <th scope="col" className="w-1/4 p-1.5">Role</th>
              <th scope="col" className="p-1.5">Email</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ");
              return (
                <tr key={user._id} className="odd:bg-neutral-100">
                  <td className="p-1.5">
                    <button type="button" onClick={() => setSelected(user._id)}
                      className="rounded-sm border border-neutral-400 bg-white px-1 font-sans text-[11px] text-blue-700 underline">
                      {fullName || user.username}
                    </button>
                  </td>
                  <td className="p-1.5">{user.role}</td>
                  <td className="p-1.5">{user.email || "—"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!loading && !error && !users.length && <p role="status" className="p-1.5">No matching users.</p>}
      </div>
      {selected !== undefined && (
        <PeopleDetails key={selected} userId={selected} lab canDelete
          onClose={() => setSelected(undefined)}
          onChange={() => {
            setSelected(undefined);
            setRevision((value) => value + 1);
          }} />
      )}
    </section>
  );
}
