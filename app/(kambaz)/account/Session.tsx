"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useAccountContext, type User } from "./AccountContext";
import * as client from "./client";

export default function Session({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState(true);
  const { setCurrentUser } = useAccountContext();

  useEffect(() => {
    let active = true;
    const restore = (user: User | null) => {
      if (!active) return;
      setCurrentUser(user);
      setPending(false);
    };
    client.profile().then(restore, () => restore(null));
    return () => { active = false; };
  }, [setCurrentUser]);

  return pending ? null : children;
}
