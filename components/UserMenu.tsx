"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function UserMenu() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();

   async function handleLogout() {
    await logout();
    router.push("/");
    router.refresh();
  }

  if (isLoading) return null;

  if (!user) {
    return (
      <Link
        href="/login"
        className="block text-center bg-sky-500 text-white font-bold py-2 px-4 rounded-full hover:bg-sky-600"
      >
        Log in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 shrink-0 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold">
        {user.username.charAt(0).toUpperCase()}
      </div>
      <p className="hidden md:block flex-1 min-w-0 font-bold truncate">@{user.username}</p>
      <button onClick={handleLogout} className="text-sm text-gray-500 hover:text-red-600">
        Log out
      </button>
    </div>
  );
}