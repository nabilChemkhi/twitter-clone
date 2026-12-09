"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import type { Vote } from "@/types/tweet";
import Link from "next/link";

const MAX_LENGTH = 280;

interface TweetActionsProps {
  id: string;
  author: string;
  content: string;
  upvotes: number;
  downvotes: number;
  commentCount: number;
  myVote: Vote;
}

export default function TweetActions({ id, author, content, upvotes, downvotes,commentCount, myVote }: TweetActionsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [isBusy, setIsBusy] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(content);
  const [message, setMessage] = useState<string | null>(null);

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
    setMenuOpen(false);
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

  function startEdit() {
    setMenuOpen(false);
    setDraft(content);
    setMessage(null);
    setIsEditing(true);
  }

  async function saveEdit() {
    setIsBusy(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/tweets/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft }),
      });
      if (res.status === 401) return handleUnauthorized();
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error ?? "Could not update tweet");
        return;
      }
      setIsEditing(false);
      router.refresh();
    } finally {
      setIsBusy(false);
    }
  }

  async function report() {
    setMenuOpen(false);
    if (!user) {
      router.push("/login");
      return;
    }
    if (!confirm("Report this tweet?")) return;
    const res = await fetch(`/api/tweets/${id}/report`, { method: "POST" });
    if (res.status === 401) return handleUnauthorized();
    const data = await res.json();
    setMessage(res.ok ? "Thanks, the tweet was reported." : data.error ?? "Could not report tweet");
  }

  return (
    <div className="mt-3">
      {isEditing && (
        <div className="mb-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={MAX_LENGTH}
            rows={3}
            className="w-full p-2 border border-gray-300 rounded resize-none"
          />
          <div className="flex items-center gap-2 mt-2">
            <span className="text-sm text-gray-500 mr-auto">{MAX_LENGTH - draft.length}</span>
            <button
              onClick={() => setIsEditing(false)}
              className="px-4 py-1 rounded-full border border-gray-300 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={saveEdit}
              disabled={isBusy || draft.trim() === ""}
              className="px-4 py-1 rounded-full bg-sky-500 text-white font-bold hover:bg-sky-600 disabled:opacity-50"
            >
              Save
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 text-sm text-gray-500">
        
        <button
          onClick={() => vote("up")}
          disabled={isBusy}
          aria-label="Upvote"
          aria-pressed={myVote === "up"}
          className={`px-2 py-1 rounded-full disabled:opacity-50 ${
            myVote === "up" ? "bg-green-100 text-green-700 font-bold" : "hover:bg-green-50 hover:text-green-600"
          }`}
        >
          👍 {upvotes}
        </button>
        <button
          onClick={() => vote("down")}
          disabled={isBusy}
          aria-label="Downvote"
          aria-pressed={myVote === "down"}
          className={`px-2 py-1 rounded-full disabled:opacity-50 ${
            myVote === "down" ? "bg-red-100 text-red-700 font-bold" : "hover:bg-red-50 hover:text-red-600"
          }`}
        >
          👎 {downvotes}
        </button>
        <Link
          href={`/tweet/${id}`}
          aria-label="Comments"
          className="px-2 py-1 rounded-full hover:bg-sky-50 hover:text-sky-600"
        >
          💬 {commentCount}
        </Link>

       <div className="absolute top-3 right-3">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="More options"
            aria-expanded={menuOpen}
            className="px-2 py-1 rounded-full text-lg leading-none hover:bg-sky-50 hover:text-sky-600"
          >
            ⋯
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 mt-1 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-20 overflow-hidden">
                {isOwner ? (
                  <>
                    <button onClick={startEdit} className="w-full text-left px-4 py-2 hover:bg-gray-50">
                      ✏️ Edit
                    </button>
                    <button onClick={remove} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-600">
                      🗑️ Delete
                    </button>
                  </>
                ) : (
                  <button onClick={report} className="w-full text-left px-4 py-2 hover:bg-gray-50">
                    🚩 Report
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {message && <p className="text-sm text-gray-500 mt-2">{message}</p>}
    </div>
  );
}