import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Comment } from "@/models/Comment";
import { Tweet } from "@/models/Tweet";

type Context = { params: Promise<{ id: string }> };

// PUT /api/comments/<id>  body: { "content": "..." }  (only the comment author)
export async function PUT(request: Request, { params }: Context) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "You must be logged in" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;

  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid comment id" }, { status: 400 });
  }

  const { content }: { content?: unknown } = await request.json();
  if (typeof content !== "string" || content.trim() === "") {
    return Response.json({ error: "Content is required" }, { status: 400 });
  }

  const comment = await Comment.findById(id);
  if (!comment) {
    return Response.json({ error: "Comment not found" }, { status: 404 });
  }

  if (comment.author !== authUser.username) {
    return Response.json({ error: "You can only edit your own comments" }, { status: 403 });
  }

  comment.content = content.trim();
  try {
    await comment.save();
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not update comment";
    return Response.json({ error: message }, { status: 400 });
  }

  return Response.json({ message: "Comment updated" });
}

// DELETE /api/comments/<id>  (the comment author OR the tweet author)
export async function DELETE(_request: Request, { params }: Context) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "You must be logged in" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;

  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid comment id" }, { status: 400 });
  }

  const comment = await Comment.findById(id);
  if (!comment) {
    return Response.json({ error: "Comment not found" }, { status: 404 });
  }

  const tweet = await Tweet.findById(comment.tweetId).select("author");
  const isCommentAuthor = comment.author === authUser.username;
  const isTweetAuthor = tweet?.author === authUser.username;

  if (!isCommentAuthor && !isTweetAuthor) {
    return Response.json({ error: "You can't delete this comment" }, { status: 403 });
  }

  await comment.deleteOne();
  return Response.json({ message: "Comment deleted" });
}