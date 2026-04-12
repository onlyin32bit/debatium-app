import { request, handleResponse } from "./api-client";

export interface BallotSpeakerPayload {
  userId: string;
  score: number;
  reason?: string;
}

export interface SubmitBallotPayload {
  sparId: string;
  teams: Record<string, BallotSpeakerPayload[]>;
  replySpeeches?: Record<string, BallotSpeakerPayload>;
  teamFeedbacks?: Record<string, string>;
  rfd?: string;
}

export interface SubmitFeedbackPayload {
  sparId: string;
  rating: number;
  comment?: string;
  isAnonymous: boolean;
}

export interface EvaluationBallot {
  sparId: string;
  judgeId: string;
  resultsJson: {
    teams: Record<string, BallotSpeakerPayload[]>;
    replySpeeches?: Record<string, BallotSpeakerPayload>;
    teamFeedbacks?: Record<string, string>;
    rfd?: string;
  };
  placementsJson: { team: string; totalScore: number; rank: number }[];
  createdAt: string;
}

export interface FeedbackItem {
  sparId?: string;
  debaterId?: string;
  rating: number;
  comment: string | null;
  isAnonymous: boolean;
  createdAt: string;
}

export type EvaluationStatus = "pending" | "complete" | "draw" | "disabled" | "evaluating";

export interface EvaluationData {
  status: EvaluationStatus;
  message?: string;
  ballot?: EvaluationBallot;
  feedbackSubmitted?: boolean;
  feedbacks?: FeedbackItem[];
  ballotSubmitted?: boolean;
}

export async function getEvaluation(sparId: string): Promise<EvaluationData> {
  const res = await request("GET", `/evaluations?sparId=${encodeURIComponent(sparId)}`);
  return handleResponse<EvaluationData>(res);
}

export async function submitBallot(payload: SubmitBallotPayload): Promise<void> {
  const res = await request("POST", "/evaluations/ballot", payload);
  await handleResponse<{ message: string }>(res);
}

export async function submitFeedback(payload: SubmitFeedbackPayload): Promise<void> {
  const res = await request("POST", "/evaluations/feedback", payload);
  await handleResponse<{ message: string }>(res);
}
