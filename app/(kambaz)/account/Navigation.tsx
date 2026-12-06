"use client";

import Link from "next/link";
import { useAccountContext } from "./AccountContext";

export default function AccountNavigation() {
  const { currentUser } = useAccountContext();
  const links = currentUser
    ? (currentUser.role === "ADMIN" ? ["profile", "users"] : ["profile"])
    : (["signin", "signup"] as const);
  return (
    <div id="wd-account-navigation">
      {links.map((link) => (
        <span key={link}>
          <Link href={`/account/${link}`}>
            {link === "signin"
              ? "Signin"
              : link === "signup"
                ? "Signup"
                : link === "users" ? "Users" : "Profile"}
          </Link>
          <br />
        </span>
      ))}
    </div>
  );
}