"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/context/AuthContext";
import { timeAgo } from "@/lib/time";
import type { CommentData } from "@/types/comment";

interface CommentItemProps {
  comment: CommentData;
  tweetAuthor: string;
}

export default function CommentItem({ comment, tweetAuthor }: CommentItemProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(comment.content);
  const [message, setMessage] = useState<string | null>(null);

  const isCommentAuthor = user?.username === comment.author;
  const isTweetAuthor = user?.username === tweetAuthor;

  async function remove() {
    setMenuOpen(false);
    if (!confirm("Delete this comment?")) return;
    const res = await fetch(`/api/comments/${comment.id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else setMessage((await res.json()).error ?? "Could not delete");
  }

  async function saveEdit() {
    const res = await fetch(`/api/comments/${comment.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: draft }),
    });
    if (res.ok) {
      setIsEditing(false);
      router.refresh();
    } else {
      setMessage((await res.json()).error ?? "Could not update");
    }
  }

  async function report() {
    setMenuOpen(false);
    if (!user) {
      router.push("/login");
      return;
    }
    if (!confirm("Report this comment?")) return;
    const res = await fetch(`/api/comments/${comment.id}/report`, { method: "POST" });
    setMessage(res.ok ? "Thanks, the comment was reported." : (await res.json()).error);
  }

  return (
    <article className="relative flex gap-3 p-4 border-b border-gray-200">
      <Avatar name={comment.author} />

      <div className="flex-1 min-w-0">
        <p className="truncate pr-8">
          <span className="font-bold">{comment.author}</span>{" "}
          <span className="text-gray-500" suppressHydrationWarning>
            · {timeAgo(comment.createdAt)}
          </span>
        </p>

        {isEditing ? (
          <div className="mt-1">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={280}
              rows={2}
              className="w-full p-2 border border-gray-300 rounded resize-none"
            />
            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-1 rounded-full border border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                disabled={draft.trim() === ""}
                className="px-4 py-1 rounded-full bg-sky-500 text-white font-bold hover:bg-sky-600 disabled:opacity-50"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-800 break-words mt-1">{comment.content}</p>
        )}

        {message && <p className="text-sm text-gray-500 mt-2">{message}</p>}
      </div>

      <div className="absolute top-3 right-3">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="More options"
          aria-expanded={menuOpen}
          className="px-2 py-1 rounded-full text-lg leading-none text-gray-500 hover:bg-sky-50 hover:text-sky-600"
        >
          ⋯
        </button>

        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute right-0 mt-1 w-44 bg-white border border-gray-200 rounded-xl shadow-lg z-20 overflow-hidden">
              {isCommentAuthor ? (
                <>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      setDraft(comment.content);
                      setIsEditing(true);
                    }}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50"
                  >
                    ✏️ Edit
                  </button>
                  <button onClick={remove} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-600">
                    🗑️ Delete
                  </button>
                </>
              ) : (
                <>
                  {isTweetAuthor && (
                    <button onClick={remove} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-red-600">
                      🗑️ Delete
                    </button>
                  )}
                  <button onClick={report} className="w-full text-left px-4 py-2 hover:bg-gray-50">
                    🚩 Report
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </article>
  );
}