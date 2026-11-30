
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import * as client from "../client";
import {
  useAccountContext,
  type User,
} from "../AccountContext";

export default function Profile() {
  const [profile, setProfile] = useState<User | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const { currentUser, setCurrentUser } = useAccountContext();
  const router = useRouter();

  const inputStyle =
    "w-full border border-gray-300 rounded-lg p-3 mb-3 text-lg";

  useEffect(() => {
    if (!currentUser) {
      router.push("/account/signin");
      return;
    }

    setProfile(currentUser);
  }, [currentUser, router]);

  const signout = async () => {
    setError("");
    try {
      await client.signout();
      setCurrentUser(null);
      router.push("/account/signin");
    } catch (error) {
      setError(client.accountError(error, "Unable to sign out"));
    }
  };

  const updateProfile = async () => {
    if (!profile) return;
    setError("");
    setSaving(true);
    try {
      const user = await client.updateUser({ ...profile, ...(password ? { password } : {}) });
      setCurrentUser(user);
      setProfile(user);
      setPassword("");
    } catch (error) {
      setError(client.accountError(error, "Unable to update profile"));
    } finally {
      setSaving(false);
    }
  };

  if (!currentUser || !profile) return null;

  return (
    <div id="wd-profile-screen" className="max-w-sm p-2">
      <h3 className="mb-3 text-2xl font-semibold">
        Profile
      </h3>
      {error && <p role="alert" className="text-red-800">{error}</p>}

      {/* Username */}
      <input
        id="wd-username"
        value={profile.username}
        placeholder="username"
        onChange={(e) =>
          setProfile({
            ...profile,
            username: e.target.value,
          })
        }
        className={`wd-username ${inputStyle}`}
      />

      {/* Password */}
      <input
        id="wd-password"
        value={password}
        placeholder="New password"
        autoComplete="new-password"
        type="password"
        onChange={(e) => setPassword(e.target.value)}
        className={`wd-password ${inputStyle}`}
      />

      {/* First Name */}
      <input
        id="wd-firstname"
        value={profile.firstName}
        placeholder="First Name"
        onChange={(e) =>
          setProfile({
            ...profile,
            firstName: e.target.value,
          })
        }
        className={inputStyle}
      />

      {/* Last Name */}
      <input
        id="wd-lastname"
        value={profile.lastName}
        placeholder="Last Name"
        onChange={(e) =>
          setProfile({
            ...profile,
            lastName: e.target.value,
          })
        }
        className={inputStyle}
      />

      {/* Date of Birth */}
      <input
        id="wd-dob"
        type="date"
        value={profile.dob ?? ""}
        onChange={(e) => setProfile({ ...profile, dob: e.target.value })}
        className={inputStyle}
      />

      {/* Email */}
      <input
        id="wd-email"
        type="email"
        value={profile.email}
        placeholder="Email"
        onChange={(e) =>
          setProfile({
            ...profile,
            email: e.target.value,
          })
        }
        className={inputStyle}
      />

      {/* Role */}
      <select
        id="wd-role"
        value={profile.role}
        disabled
        className={inputStyle}
      >
        <option value="USER">User</option>
        <option value="ADMIN">Admin</option>
        <option value="FACULTY">Faculty</option>
        <option value="STUDENT">Student</option>
      </select>

      <button type="button" id="wd-update-profile-btn" onClick={updateProfile} disabled={saving}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white">
        Save Profile
      </button>

      {/* Sign Out */}
      <button
        type="button"
        id="wd-signout-btn"
        onClick={signout}
        disabled={saving}
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign out
      </button>
    </div>
  );
}
