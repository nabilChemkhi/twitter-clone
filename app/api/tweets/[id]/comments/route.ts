import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Comment } from "@/models/Comment";
import { Tweet } from "@/models/Tweet";

type Context = { params: Promise<{ id: string }> };

// POST /api/tweets/<id>/comments  body: { "content": "..." }  (login required)
export async function POST(request: Request, { params }: Context) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "You must be logged in to reply" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;

  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  const { content }: { content?: unknown } = await request.json();
  if (typeof content !== "string" || content.trim() === "") {
    return Response.json({ error: "Content is required" }, { status: 400 });
  }

  const tweetExists = await Tweet.exists({ _id: id });
  if (!tweetExists) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  try {
    const comment = await Comment.create({
      tweetId: id,
      author: authUser.username,
      content: content.trim(),
    });
    return Response.json({ id: comment._id.toString() }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create comment";
    return Response.json({ error: message }, { status: 400 });
  }
}