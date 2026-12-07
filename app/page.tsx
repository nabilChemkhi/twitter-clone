import TweetCard from "@/components/TweetCard";
import { getTweets } from "@/lib/tweets";
import TweetForm from "@/components/TweetForm";

export default async function Home() {
  const tweets = await getTweets();

  return (
    <main className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold p-4">Latest Tweets</h1>
      <TweetForm />
      {tweets.length === 0 ? (
        <p className="p-4 text-gray-500">No tweets yet. Be the first!</p>
      ) : (
        <section className="border-x border-t border-gray-200">
          {tweets.map((tweet) => (
            <TweetCard key={tweet.id} tweet={tweet} />
          ))}
        </section>
      )}
    </main>
  );
}