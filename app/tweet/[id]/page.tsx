import Link from "next/link";
import { notFound } from "next/navigation";
import CommentForm from "@/components/CommentForm";
import CommentItem from "@/components/CommentItem";
import TweetCard from "@/components/TweetCard";
import { getComments } from "@/lib/comments";
import { getTweet } from "@/lib/tweets";

export default async function TweetPage({ params }: PageProps<"/tweet/[id]">) {
  const { id } = await params;
  const [tweet, comments] = await Promise.all([getTweet(id), getComments(id)]);

  if (!tweet) notFound();

  return (
    <main className="max-w-2xl mx-auto p-4">
      <Link href="/" className="text-sky-600 hover:underline">← Back</Link>
      <h1 className="text-xl font-bold my-4">Tweet</h1>

      <section className="border border-gray-200">
        <TweetCard tweet={tweet} />
        <CommentForm tweetId={tweet.id} />

        <h2 className="px-4 pt-4 pb-2 font-bold">
          Replies <span className="text-gray-500 font-normal">({comments.length})</span>
        </h2>

        {comments.length === 0 ? (
          <p className="px-4 pb-4 text-gray-500">No replies yet.</p>
        ) : (
          comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} tweetAuthor={tweet.author} />
          ))
        )}
      </section>
    </main>
  );
}