import { isValidObjectId, type Types } from "mongoose";
import { makeSureDbIsReady } from "@/lib/db";
import { Comment, type IComment } from "@/models/Comment";
import type { CommentData } from "@/types/comment";

type CommentDoc = IComment & { _id: Types.ObjectId };

export async function getComments(tweetId: string): Promise<CommentData[]> {
  await makeSureDbIsReady();
  if (!isValidObjectId(tweetId)) return [];
  const docs = await Comment.find({ tweetId }).sort({ createdAt: 1 }).lean<CommentDoc[]>();
  return docs.map((doc) => ({
    id: doc._id.toString(),
    author: doc.author,
    content: doc.content,
    createdAt: doc.createdAt.toISOString(),
  }));
}