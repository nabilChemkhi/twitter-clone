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
    <article className="relative flex gap-3 p-4 border-b border-gray-200 hover:bg-gray-50 transition-colors">
      <Avatar name={tweet.author} />

      <div className="flex-1 min-w-0">
        <p className="truncate pr-8">
          <span className="font-bold">{tweet.author}</span>{" "}
          <span className="text-gray-500">· {timeAgo(tweet.createdAt)}</span>
        </p>

        <Link href={`/tweet/${tweet.id}`} className="block mt-1">
          <p className="text-gray-800 break-words">{tweet.content}</p>
        </Link>

        <TweetActions
          id={tweet.id}
          author={tweet.author}
          content={tweet.content}
          upvotes={tweet.upvotes}
          downvotes={tweet.downvotes}
          commentCount={tweet.commentCount}
          myVote={tweet.myVote}
        />
      </div>
    </article>
  );
}