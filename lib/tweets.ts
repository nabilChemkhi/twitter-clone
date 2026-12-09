import { isValidObjectId, type Types } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { getCommentCounts } from "@/lib/comments";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet, type ITweet } from "@/models/Tweet";
import type { TweetData, Vote } from "@/types/tweet";

type TweetDoc = ITweet & { _id: Types.ObjectId };

function toTweetData(doc: TweetDoc, username: string | null, commentCount: number): TweetData {
  const upvotedBy = doc.upvotedBy ?? [];
  const downvotedBy = doc.downvotedBy ?? [];

  let myVote: Vote = null;
  if (username && upvotedBy.includes(username)) myVote = "up";
  if (username && downvotedBy.includes(username)) myVote = "down";

  return {
    id: doc._id.toString(),
    content: doc.content,
    author: doc.author,
    upvotes: upvotedBy.length,
    downvotes: downvotedBy.length,
    commentCount,
    myVote,
    createdAt: doc.createdAt.toISOString(),
  };
}

async function toTweetList(docs: TweetDoc[]): Promise<TweetData[]> {
  const authUser = await getAuthUser();
  const counts = await getCommentCounts(docs.map((doc) => doc._id));
  return docs.map((doc) =>
    toTweetData(doc, authUser?.username ?? null, counts.get(doc._id.toString()) ?? 0)
  );
}

export async function getTweets(): Promise<TweetData[]> {
  await makeSureDbIsReady();
  const docs = await Tweet.find({}).sort({ createdAt: -1 }).lean<TweetDoc[]>();
  return toTweetList(docs);
}

export async function getTweetsByAuthor(author: string): Promise<TweetData[]> {
  await makeSureDbIsReady();
  const docs = await Tweet.find({ author }).sort({ createdAt: -1 }).lean<TweetDoc[]>();
  return toTweetList(docs);
}

export async function getTweet(id: string): Promise<TweetData | null> {
  await makeSureDbIsReady();
  if (!isValidObjectId(id)) return null;
  const doc = await Tweet.findById(id).lean<TweetDoc>();
  if (!doc) return null;
  const [tweet] = await toTweetList([doc]);
  return tweet;
}