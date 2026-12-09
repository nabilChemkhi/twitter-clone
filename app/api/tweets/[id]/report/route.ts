import { isValidObjectId } from "mongoose";
import { getAuthUser } from "@/lib/auth";
import { makeSureDbIsReady } from "@/lib/db";
import { Tweet } from "@/models/Tweet";

type Context = { params: Promise<{ id: string }> };

// POST /api/tweets/<id>/report  (login required, not your own tweet)
export async function POST(_request: Request, { params }: Context) {
  const authUser = await getAuthUser();
  if (!authUser) {
    return Response.json({ error: "You must be logged in to report" }, { status: 401 });
  }

  await makeSureDbIsReady();
  const { id } = await params;

  if (!isValidObjectId(id)) {
    return Response.json({ error: "Invalid tweet id" }, { status: 400 });
  }

  const tweet = await Tweet.findById(id);
  if (!tweet) {
    return Response.json({ error: "Tweet not found" }, { status: 404 });
  }

  if (tweet.author === authUser.username) {
    return Response.json({ error: "You can't report your own tweet" }, { status: 400 });
  }

  await Tweet.updateOne({ _id: id }, { $addToSet: { reportedBy: authUser.username } });
  return Response.json({ message: "Tweet reported" });
}