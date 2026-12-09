import Link from "next/link";
import Avatar from "@/components/Avatar";
import TweetActions from "@/components/TweetActions";
import { timeAgo } from "@/lib/time";
import type { TweetData } from "@/types/tweet";

interface TweetCardProps {
  tweet: TweetData;
}

export default function TweetCard({ tweet }: TweetCardProps) {
  

  return (
    <article className="flex gap-3 p-4 border-b border-gray-200 hover:bg-gray-50 transition-colors">
            <Avatar name={tweet.author} />

      <div className="flex-1 min-w-0">
        <p className="truncate">
          <span className="font-bold">{tweet.author}</span>{" "}
          <span className="text-gray-500">
            @{tweet.author} · {timeAgo(tweet.createdAt)}
          </span>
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