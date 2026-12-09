export type Vote = "up" | "down" | null;

export interface TweetData {
  id: string;
  content: string;
  author: string;
  upvotes: number;
  downvotes: number;
    commentCount: number;
  myVote: Vote;
  createdAt: string;
}