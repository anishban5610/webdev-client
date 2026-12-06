"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { User } from "../../../../account/AccountContext";
import { findUsersForCourse } from "../../../client";
import PeopleTable from "../Table";

export default function PeoplePage() {
  const { cid } = useParams<{ cid: string }>();
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setUsers([]);
    setError("");
    findUsersForCourse(cid).then(
      (enrolled) => { if (active) setUsers(enrolled); },
      () => { if (active) setError("Unable to load enrolled users."); },
    );
    return () => { active = false; };
  }, [cid]);

  return error ? <p role="alert">{error}</p> : <PeopleTable users={users} />;
}
