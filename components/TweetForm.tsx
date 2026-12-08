"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

const MAX_LENGTH = 280;

export default function TweetForm() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const remaining = MAX_LENGTH - content.length;
  const canSend = content.trim() !== "" && remaining >= 0 && !isSending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSending(true);

    try {
      const res = await fetch("/api/tweets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: content.trim() }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Could not post tweet");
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
      <div className="border border-gray-200 p-6 mb-4 text-center">
        <p className="font-bold text-lg mb-1">Join the conversation</p>
        <p className="text-gray-500 mb-4">Log in to share what&apos;s happening.</p>
        <Link
          href="/login"
          className="inline-block bg-sky-500 text-white font-bold px-6 py-2 rounded-full hover:bg-sky-600"
        >
          Log in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 border border-gray-200 p-4 mb-4">
      <div className="w-10 h-10 shrink-0 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold">
        {user.username.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <textarea
          placeholder="What's happening?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={MAX_LENGTH}
          rows={3}
          className="w-full text-xl p-1 resize-none outline-none placeholder:text-gray-500"
        />

        <div className="flex items-center justify-end gap-4 border-t border-gray-100 pt-3">
          <span className={`text-sm ${remaining < 20 ? "text-red-500" : "text-gray-500"}`}>
            {remaining}
          </span>
          <button
            type="submit"
            disabled={!canSend}
            className="bg-sky-500 text-white font-bold px-5 py-2 rounded-full hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? "Posting..." : "Post"}
          </button>
        </div>

        {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
      </div>
    </form>
  );
}