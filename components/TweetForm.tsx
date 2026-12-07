"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

const MAX_LENGTH = 280;

export default function TweetForm() {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const remaining = MAX_LENGTH - content.length;
  const canSend = author.trim() !== "" && content.trim() !== "" && remaining >= 0 && !isSending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSending(true);

    try {
      const res = await fetch("/api/tweets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          author: author.trim(),
        }),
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

  return (
    <form onSubmit={handleSubmit} className="border border-gray-200 p-4 mb-4 space-y-3">
      <input
        type="text"
        placeholder="Your name "
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
        className="w-full p-2 border border-gray-300 rounded"
      />

      <textarea
        placeholder="What's happening?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={MAX_LENGTH}
        rows={3}
        className="w-full p-2 border border-gray-300 rounded resize-none"
      />

      <div className="flex items-center justify-between">
        <span className={`text-sm ${remaining < 20 ? "text-red-500" : "text-gray-500"}`}>
          {remaining}
        </span>
        <button
          type="submit"
          disabled={!canSend}
          className="bg-sky-500 text-white font-bold px-5 py-2 rounded-full hover:bg-sky-600 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSending ? "Posting..." : "Tweet"}
        </button>
      </div>

      {error && <p className="text-red-600 text-sm">{error}</p>}
    </form>
  );
}