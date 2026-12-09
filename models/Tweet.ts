import { Schema, model, models, type Model } from "mongoose";

export interface ITweet {
  content: string;
  author: string;
  upvotedBy: string[];
  downvotedBy: string[];
  reportedBy: string[];
  createdAt: Date;
  updatedAt: Date;
}

const TweetSchema = new Schema<ITweet>(
  {
    content: {
      type: String,
      required: true,
      maxlength: [280, "Tweet cannot be more than 280 characters"],
    },
    author: { type: String, required: true, trim: true },
    upvotedBy: { type: [String], default: [] },
    downvotedBy: { type: [String], default: [] },
    reportedBy: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const Tweet: Model<ITweet> =
  (models.Tweet as Model<ITweet>) ?? model<ITweet>("Tweet", TweetSchema);