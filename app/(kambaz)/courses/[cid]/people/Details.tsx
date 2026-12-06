"use client";

import { useEffect, useState, type FormEvent } from "react";
import * as client from "../../../account/client";
import type { User } from "../../../account/AccountContext";

export const roles = ["USER", "STUDENT", "FACULTY", "TA", "ADMIN"];

const empty = { username: "", password: "", firstName: "", lastName: "", email: "", role: "USER" };
const labels = {
  username: "Username",
  password: "Password",
  firstName: "First name",
  lastName: "Last name",
  email: "Email",
} as const;

export default function PeopleDetails({ userId, canDelete, onClose, onChange, lab = false }: {
  userId: string;
  canDelete: boolean;
  onClose: () => void;
  onChange: () => void;
  lab?: boolean;
}) {
  const [fields, setFields] = useState(empty);
  const [user, setUser] = useState<User>();
  const [editing, setEditing] = useState(!userId);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const canEdit = !lab || user?.demoEditable;
  const editableFields = lab
    ? userId ? ["firstName", "lastName"] as const : ["username", "password", "firstName", "lastName"] as const
    : Object.keys(labels) as (keyof typeof labels)[];

  useEffect(() => {
    if (!userId) return;
    let active = true;
    client.findUserById(userId).then(
      (data) => {
        if (!active) return;
        setUser(data);
        setFields({
          username: data.username,
          password: "",
          firstName: data.firstName ?? "",
          lastName: data.lastName ?? "",
          email: data.email ?? "",
          role: data.role ?? "USER",
        });
      },
      (error: unknown) => {
        if (active) setError(client.accountError(error, "Unable to load the user."));
      },
    );
    return () => { active = false; };
  }, [userId]);

  async function change(action: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await action();
      onChange();
    } catch (error) {
      setError(client.accountError(error, "Unable to save user changes."));
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { password, ...updates } = fields;
    void change(() => userId
      ? client.updateUser(lab
        ? { _id: userId, firstName: fields.firstName, lastName: fields.lastName }
        : { _id: userId, ...updates, ...(password ? { password } : {}) })
      : client.createUser(fields));
  }

  return (
    <aside aria-label="User details" className="wd-people-details fixed inset-y-0 end-0 z-20 w-full max-w-sm overflow-auto border-s bg-white p-5 shadow-xl">
      <button type="button" className="wd-close-details float-end" onClick={onClose} disabled={busy}>Close</button>
      <h3 className="mb-4 text-lg font-semibold">{userId ? "User details" : "New user"}</h3>
      {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
      {editing ? (
        <form onSubmit={save} className="grid gap-3">
          {editableFields.map((field) => (
            <label key={field} className="grid gap-1">
              {labels[field]}
              <input className="rounded border border-neutral-400 px-2 py-1"
                type={field === "password" ? "password" : field === "email" ? "email" : "text"}
                autoComplete={field === "password" ? "new-password" : undefined}
                required={field === "username" || (!userId && field === "password")}
                value={fields[field]}
                onChange={(event) => setFields({ ...fields, [field]: event.target.value })} />
            </label>
          ))}
          {!lab && <label className="grid gap-1">
            Role
            <select className="rounded border border-neutral-400 px-2 py-1" value={fields.role}
              onChange={(event) => setFields({ ...fields, role: event.target.value })}>
              {roles.map((role) => <option key={role}>{role}</option>)}
            </select>
          </label>}
          <button className="wd-save rounded bg-blue-700 px-3 py-1 text-white" disabled={busy}>Save</button>
        </form>
      ) : user && (
        <>
          <p className="wd-name font-semibold">{fields.firstName} {fields.lastName}</p>
          <dl className="my-3 grid grid-cols-2 gap-1">
            <dt>Username</dt><dd>{user.username}</dd>
            <dt>Email</dt><dd>{user.email}</dd>
            <dt>Role</dt><dd className="wd-roles">{user.role}</dd>
            <dt>Login ID</dt><dd className="wd-login-id">{user.loginId}</dd>
            <dt>Section</dt><dd className="wd-section">{user.section}</dd>
            <dt>Total activity</dt><dd className="wd-total-activity">{user.totalActivity}</dd>
          </dl>
          <div className="flex gap-3">
            {canEdit && <button type="button" className="wd-edit underline" disabled={busy} onClick={() => setEditing(true)}>Edit</button>}
            {canDelete && canEdit && (
              <button type="button" className="wd-delete text-red-800 underline" disabled={busy}
                onClick={() => confirmDelete ? void change(() => client.deleteUser(userId)) : setConfirmDelete(true)}>
                {confirmDelete ? "Confirm delete" : "Delete"}
              </button>
            )}
          </div>
        </>
      )}
    </aside>
  );
}
