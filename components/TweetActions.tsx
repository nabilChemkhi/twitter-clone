"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";

interface TweetActionsProps {
  id: string;
  upvotes: number;
  downvotes: number;
}

export default function TweetActions({ id, upvotes, downvotes }: TweetActionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isBusy, setIsBusy] = useState(false);

  async function vote(type: "up" | "down") {
    setIsBusy(true);
    try {
      const res = await fetch(`/api/tweets/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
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
      <button
        onClick={remove}
        disabled={isBusy}
        aria-label="Delete tweet"
        className="ml-auto hover:text-red-600 disabled:opacity-50"
      >
        🗑️
      </button>
    </div>
  );
}