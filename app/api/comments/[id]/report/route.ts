import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Comment } from "@/models/Comment";

type Context = { params: Promise<{ id: string }> };

// POST /api/comments/<id>/report  (login required, not your own comment)
export async function POST(_request: Request, { params }: Context) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "You must be logged in to report" }, { status: 401 });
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

  if (comment.author === authUser.username) {
    return Response.json({ error: "You can't report your own comment" }, { status: 400 });
  }

  await Comment.updateOne({ _id: id }, { $addToSet: { reportedBy: authUser.username } });
  return Response.json({ message: "Comment reported" });
}