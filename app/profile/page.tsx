import { redirect } from "next/navigation";
import TweetCard from "@/components/TweetCard";
import { getAuthUser } from "@/lib/auth";
import { getTweetsByAuthor } from "@/lib/tweets";
import { getJoinedDate } from "@/lib/users";

export default async function ProfilePage() {
  const authUser = await getAuthUser();
  if (!authUser) redirect("/login");

  const [tweets, joined] = await Promise.all([
    getTweetsByAuthor(authUser.username),
    getJoinedDate(authUser.username),
  ]);

  const upvotesReceived = tweets.reduce((sum, tweet) => sum + tweet.upvotes, 0);
  const joinedText = joined
    ? new Date(joined).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : null;

  return (
    <main className="max-w-2xl mx-auto">
      <div className="h-32 bg-gradient-to-r from-sky-400 to-sky-600" />

      <div className="px-4 pb-4 border-b border-gray-200">
        <div className="w-24 h-24 -mt-12 rounded-full border-4 border-white bg-sky-500 text-white flex items-center justify-center text-4xl font-bold">
          {authUser.username.charAt(0).toUpperCase()}
        </div>

        <h1 className="text-2xl font-extrabold mt-3">@{authUser.username}</h1>
        {joinedText && <p className="text-gray-500 mt-1">📅 Joined {joinedText}</p>}

        <p className="mt-3 text-gray-600">
          <span className="font-bold text-black">{tweets.length}</span> Tweets ·{" "}
          <span className="font-bold text-black">{upvotesReceived}</span> upvotes received
        </p>
      </div>

      {tweets.length === 0 ? (
        <p className="p-4 text-gray-500">You haven&apos;t tweeted yet.</p>
      ) : (
        <section>
          {tweets.map((tweet) => (
            <TweetCard key={tweet.id} tweet={tweet} />
          ))}
        </section>
      )}
    </main>
  );
}