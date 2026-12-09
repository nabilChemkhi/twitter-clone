"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface TweetActionsProps {
  id: string;
  author: string;
  upvotes: number;
  downvotes: number;
}

export default function TweetActions({ id, author, upvotes, downvotes }: TweetActionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isBusy, setIsBusy] = useState(false);

  const isOwner = user?.username === author;

  async function handleUnauthorized() {
    await logout();
    router.push("/login");
  }

  async function vote(type: "up" | "down") {
    if (!user) {
      router.push("/login");
      return;
    }
    setIsBusy(true);
    try {
      const res = await fetch(`/api/tweets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      if (res.status === 401) return handleUnauthorized();
      if (res.ok) router.refresh();
    } finally {
      setIsBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this tweet?")) return;
    setIsBusy(true);
    try {
      const res = await fetch(`/api/tweets/${id}`, { method: "DELETE" });
      if (res.status === 401) return handleUnauthorized();
      if (res.ok) {
        if (pathname === "/") router.refresh();
        else router.push("/");
      }
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <div className="flex gap-6 mt-3 text-sm text-gray-500">
      <button
        onClick={() => vote("up")}
        disabled={isBusy}
        aria-label="Upvote"
        className="hover:text-green-600 disabled:opacity-50"
      >
        👍 {upvotes}
      </button>
      <button
        onClick={() => vote("down")}
        disabled={isBusy}
        aria-label="Downvote"
        className="hover:text-red-600 disabled:opacity-50"
      >
        👎 {downvotes}
      </button>
      {isOwner && (
        <button
          onClick={remove}
          disabled={isBusy}
          aria-label="Delete tweet"
          className="ml-auto hover:text-red-600 disabled:opacity-50"
        >
          🗑️
        </button>
      )}
    </div>
  );
}