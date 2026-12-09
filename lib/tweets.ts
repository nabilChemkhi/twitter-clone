import { isValidObjectId, type Types } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet, type ITweet } from "@/models/Tweet";
import type { TweetData, Vote } from "@/types/tweet";

type TweetDoc = ITweet & { _id: Types.ObjectId };

function toTweetData(doc: TweetDoc, username: string | null): TweetData {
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
    myVote,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function getTweets(): Promise<TweetData[]> {
  await makeSureDbIsReady();
  const authUser = await getAuthUser();
  const docs = await Tweet.find({}).sort({ createdAt: -1 }).lean<TweetDoc[]>();
  return docs.map((doc) => toTweetData(doc, authUser?.username ?? null));
}

export async function getTweetsByAuthor(author: string): Promise<TweetData[]> {
  await makeSureDbIsReady();
  const authUser = await getAuthUser();
  const docs = await Tweet.find({ author }).sort({ createdAt: -1 }).lean<TweetDoc[]>();
  return docs.map((doc) => toTweetData(doc, authUser?.username ?? null));
}

export async function getTweet(id: string): Promise<TweetData | null> {
  await makeSureDbIsReady();
  if (!isValidObjectId(id)) return null;
  const authUser = await getAuthUser();
  const doc = await Tweet.findById(id).lean<TweetDoc>();
  return doc ? toTweetData(doc, authUser?.username ?? null) : null;
}