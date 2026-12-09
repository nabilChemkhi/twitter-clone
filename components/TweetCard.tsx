import Link from "next/link";
import type { TweetData } from "@/types/tweet";
import TweetActions from "@/components/TweetActions";

interface TweetCardProps {
  tweet: TweetData;
}

export default function TweetCard({ tweet }: TweetCardProps) {
  const initial = tweet.author.charAt(0).toUpperCase();
  const date = new Date(tweet.createdAt).toLocaleString("de-DE", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Berlin",
  });

  return (
    <article className="flex gap-3 p-4 border-b border-gray-200 hover:bg-gray-50 transition-colors">
      <div className="w-10 h-10 shrink-0 rounded-full bg-sky-500 text-white flex items-center justify-center font-bold">
        {initial}
      </div>

      <div className="flex-1 min-w-0">
        <p className="font-bold">
          {tweet.author}{" "}
          <span className="font-normal text-gray-500 text-sm">· {date}</span>
        </p>

        <Link href={`/tweet/${tweet.id}`} className="block mt-1">
          <p className="text-gray-800 break-words">{tweet.content}</p>
        </Link>

        <TweetActions
          id={tweet.id}
          author={tweet.author}
          upvotes={tweet.upvotes}
          downvotes={tweet.downvotes}
          myVote={tweet.myVote}
        />
      </div>
    </article>
  );
}