"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Avatar from "@/components/Avatar";
import { useAuth } from "@/context/AuthContext";

const MAX_LENGTH = 280;

export default function CommentForm({ tweetId }: { tweetId: string }) {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSending(true);
    try {
      const res = await fetch(`/api/tweets/${tweetId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Could not post reply");
      }
      setContent("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setIsSending(false);
    }
  }

  if (isLoading) return null;

  if (!user) {
    return (
      <p className="p-4 border-b border-gray-200 text-gray-500">
        <Link href="/login" className="text-sky-500 hover:underline">Log in</Link> to reply.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 p-4 border-b border-gray-200">
      <Avatar name={user.username} />
      <div className="flex-1 min-w-0">
        <textarea
          placeholder="Post your reply"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={MAX_LENGTH}
          rows={2}
          className="w-full text-lg p-1 resize-none outline-none placeholder:text-gray-500"
        />
        <div className="flex items-center justify-end gap-4">
          <span className="text-sm text-gray-500">{MAX_LENGTH - content.length}</span>
          <button
            type="submit"
            disabled={content.trim() === "" || isSending}
            className="bg-sky-500 text-white font-bold px-5 py-1.5 rounded-full hover:bg-sky-600 disabled:opacity-50"
          >
            {isSending ? "Replying..." : "Reply"}
          </button>
        </div>
        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </div>
    </form>
  );
}