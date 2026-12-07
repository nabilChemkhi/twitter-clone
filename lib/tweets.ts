import { isValidObjectId, type Types } from "mongoose";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet, type ITweet } from "@/models/Tweet";
import type { TweetData } from "@/types/tweet";

type TweetDoc = ITweet & { _id: Types.ObjectId };

function toTweetData(doc: TweetDoc): TweetData {
  return {
    id: doc._id.toString(),
    content: doc.content,
    author: doc.author,
    upvotes: doc.upvotes,
    downvotes: doc.downvotes,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function getTweets(): Promise<TweetData[]> {
  await makeSureDbIsReady();
  const docs = await Tweet.find({}).sort({ createdAt: -1 }).lean<TweetDoc[]>();
  return docs.map(toTweetData);
}

export async function getTweet(id: string): Promise<TweetData | null> {
  await makeSureDbIsReady();
  if (!isValidObjectId(id)) return null;
  const doc = await Tweet.findById(id).lean<TweetDoc>();
  return doc ? toTweetData(doc) : null;
}