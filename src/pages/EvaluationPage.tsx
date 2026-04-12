import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Clock, AlertCircle, CheckCircle2, Star, MessageSquare, Lock, ArrowLeft, ClipboardList, TrendingUp, Users, CheckSquare } from "lucide-react";
import { useUser } from "../hooks/useUser";
import { getMySpars, getSparHistory, completeSpar } from "../services/spars-api";
import { getEvaluation, submitBallot, submitFeedback } from "../services/evaluation-api";
import { BallotFormBP } from "../components/ballot/BallotFormBP";
import { BallotFormWSDC } from "../components/ballot/BallotFormWSDC";
import { BallotSuccess } from "../components/ballot/BallotSuccess";
import { OfficialBallot } from "../components/ballot/OfficialBallot";
import { FeedbackModal } from "../components/FeedbackModal";
import { avatarUrlFromApi } from "../utils/apiMappers";
import type { SubmitBallotPayload } from "../services/evaluation-api";

type BallotPlacement = { team: string; totalScore: number; rank: number };

function LoadingSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50/30">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin mx-auto" />
        <p className="text-sm font-bold text-primary-400">Loading evaluation...</p>
      </div>
    </div>
  );
}

function ErrorState({ message, onBack }: { message: string; onBack: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-primary-50/30 px-6">
      <div className="text-center space-y-4 max-w-sm">
        <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto">
          <AlertCircle size={24} className="text-red-400" />
        </div>
        <div>
          <h2 className="font-black text-primary-600 text-lg">Something went wrong</h2>
          <p className="text-sm text-primary-400 mt-1">{message}</p>
        </div>
        <button onClick={onBack} className="flex items-center gap-2 text-primary-600 font-bold text-sm hover:text-primary-400 transition-colors mx-auto">
          <ArrowLeft size={14} /> Back to Dashboard
        </button>
      </div>
    </div>
  );
}

export function EvaluationPage() {
  const { sparId } = useParams<{ sparId: string }>();
  const navigate = useNavigate();
  const user = useUser();
  const queryClient = useQueryClient();

  const [submitted, setSubmitted] = useState(false);
  const [submittedPlacements, setSubmittedPlacements] = useState<BallotPlacement[]>([]);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Fetch spar data from my spars + history to find this spar
  const { data: myRaw = [], isLoading: loadingMy } = useQuery({ queryKey: ["spars", "my"], queryFn: getMySpars });
  const { data: historyRaw = [], isLoading: loadingHistory } = useQuery({ queryKey: ["spars", "history"], queryFn: getSparHistory });
  const sparDataLoading = loadingMy || loadingHistory;

  const allSpars = [...myRaw, ...historyRaw];
  const sparRaw = allSpars.find((s: any) => s.id === sparId);

  const { data: evalData, isLoading: evalLoading, error: evalError, refetch: refetchEval } = useQuery({
    queryKey: ["evaluation", sparId],
    queryFn: () => getEvaluation(sparId!),
    enabled: !!sparId,
  });

  const ballotMutation = useMutation({
    mutationFn: (payload: SubmitBallotPayload) => submitBallot(payload),
    onSuccess: async (_data, _payload) => {
      await refetchEval();
      const fresh = await getEvaluation(sparId!);
      if (fresh.ballot?.placementsJson) {
        setSubmittedPlacements(fresh.ballot.placementsJson);
      }
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["spars"] });
    },
  });

  const feedbackMutation = useMutation({
    mutationFn: ({ rating, comment, isAnonymous }: { rating: number; comment?: string; isAnonymous: boolean }) =>
      submitFeedback({ sparId: sparId!, rating, comment, isAnonymous }),
    onSuccess: () => {
      setShowFeedbackModal(false);
      refetchEval();
    },
  });

  const completeSparMutation = useMutation({
    mutationFn: () => completeSpar(sparId!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spars"] });
      refetchEval();
    },
  });

  const handleBack = () => navigate("/dashboard");
  const handleViewBallot = () => navigate(`/ballot/${sparId}`);
  const handleBackToHistory = () => navigate("/dashboard");

  if (!sparId) return <ErrorState message="No spar ID provided." onBack={handleBack} />;
  if (evalLoading || sparDataLoading) return <LoadingSpinner />;
  if (evalError) return <ErrorState message={(evalError as Error)?.message || "Failed to load evaluation."} onBack={handleBack} />;

  // Determine user role from spar members
  const spar = sparRaw as Record<string, any> | undefined;
  const members: any[] = spar?.members || [];
  const me = members.find((m: any) => m.userId === user?.id);
  const isHost = !!me?.isHost;
  const userRole: "host" | "judge" | "debater" | "unknown" = isHost ? "host" : me?.role === "judge" ? "judge" : me?.role === "debater" ? "debater" : "unknown";

  const format: "BP" | "WSDC" = spar?.rule === "wsdc" ? "WSDC" : "BP";
  const motion: string | undefined = spar?.motion;
  const sparName: string = spar?.name || "Spar";

  const debaters = members
    .filter((m: any) => m.role === "debater" && m.status === "accepted")
    .map((m: any) => ({
      userId: m.userId as string,
      name: m.fullName as string,
      avatarUrl: avatarUrlFromApi(m.avatarURL as string | number),
    }));

  const allMembers = members.map((m: any) => ({
    userId: m.userId as string,
    name: m.fullName as string,
    avatarUrl: avatarUrlFromApi(m.avatarURL as string | number),
    role: m.role as string,
    judgeLevel: m.judgeLevel as string | undefined,
  }));

  // Show success screen after ballot submission
  if (submitted && submittedPlacements.length > 0) {
    return (
      <BallotSuccess
        sparId={sparId}
        motion={motion}
        placements={submittedPlacements}
        format={format}
        onViewFullBallot={handleViewBallot}
        onBackToHistory={handleBackToHistory}
      />
    );
  }

  // If ballot is complete and we're viewing it
  if (evalData?.status === "complete" && evalData.ballot && userRole === "debater") {
    return (
      <>
        <OfficialBallot
          ballot={evalData.ballot}
          format={format}
          motion={motion}
          sparName={sparName}
          members={allMembers}
          onBackToHistory={handleBackToHistory}
        />
        {/* Feedback floating button if not yet submitted */}
        {!evalData.feedbackSubmitted && (
          <div className="fixed bottom-6 right-6 z-50">
            <button
              onClick={() => setShowFeedbackModal(true)}
              className="flex items-center gap-2 px-5 py-3.5 bg-primary-600 text-white rounded-2xl font-bold text-sm shadow-2xl hover:bg-primary-500 transition-all"
            >
              <Star size={16} /> Rate Judge
            </button>
          </div>
        )}
        {evalData.feedbackSubmitted && (
          <div className="fixed bottom-6 right-6 z-50">
            <div className="flex items-center gap-2 px-5 py-3.5 bg-accent-50 text-accent-600 rounded-2xl font-bold text-sm border border-accent-100 shadow-md">
              <CheckCircle2 size={16} /> Feedback Submitted
            </div>
          </div>
        )}
        {showFeedbackModal && (
          <FeedbackModal
            sparName={sparName}
            onClose={() => setShowFeedbackModal(false)}
            onSubmit={(rating, comment, isAnonymous) => feedbackMutation.mutateAsync({ rating, comment, isAnonymous })}
            isSubmitting={feedbackMutation.isPending}
          />
        )}
      </>
    );
  }

  // HOST BRANCH
  if (userRole === "host") {
    const ballotSubmitted = evalData?.ballotSubmitted ?? (evalData?.status === "complete" && !!evalData.ballot);
    const judge = members.find((m: any) => m.role === "judge" && m.status === "accepted");

    return (
      <div className="min-h-screen bg-primary-50/30">
        <div className="bg-white border-b border-neutral-100 sticky top-0 z-10">
          <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-3">
            <button onClick={handleBack} className="p-2 hover:bg-primary-50 rounded-xl transition-colors text-primary-400">
              <ArrowLeft size={16} />
            </button>
            <h1 className="font-black text-primary-600">Evaluation</h1>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-6 py-6 space-y-5">
          {/* Spar info header */}
          <div className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-sm">
            <p className="text-xs font-bold text-primary-400/60 uppercase tracking-wider mb-1">
              {format} · {sparName}
            </p>
            {motion && <p className="text-sm text-primary-500 font-medium leading-snug">"{motion}"</p>}
          </div>

          {/* Evaluation status card */}
          {evalData?.status === "evaluating" && (
            <div className={`rounded-2xl p-6 border shadow-sm space-y-4 ${ballotSubmitted ? "bg-accent-50/30 border-accent-100" : "bg-amber-50/40 border-amber-100"}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${ballotSubmitted ? "bg-accent-100" : "bg-amber-100"}`}>
                  {ballotSubmitted ? <CheckSquare size={18} className="text-accent-500" /> : <Clock size={18} className="text-amber-500" />}
                </div>
                <div>
                  <h3 className="font-black text-primary-700 text-sm">
                    {ballotSubmitted ? "Ballot Submitted" : "Awaiting Ballot"}
                  </h3>
                  <p className="text-xs text-primary-400 mt-0.5">
                    {ballotSubmitted ? "The judge has submitted their ballot." : "Waiting for the judge to submit their ballot."}
                  </p>
                </div>
              </div>

              {/* Judge info */}
              {judge && (
                <div className="flex items-center gap-3 pt-3 border-t border-primary-100">
                  <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center overflow-hidden">
                    {judge.avatarURL ? (
                      <img src={avatarUrlFromApi(judge.avatarURL)} alt={judge.fullName} className="w-full h-full object-cover" />
                    ) : (
                      <Users size={14} className="text-primary-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-xs font-black text-primary-600">{judge.fullName}</p>
                    <p className="text-[10px] text-primary-400/60">Adjudicator · {judge.judgeLevel || "Novice"}</p>
                  </div>
                  <div className={`text-[10px] font-black px-2.5 py-1 rounded-full ${ballotSubmitted ? "bg-accent-100 text-accent-600" : "bg-amber-100 text-amber-600"}`}>
                    {ballotSubmitted ? "Submitted" : "Pending"}
                  </div>
                </div>
              )}
            </div>
          )}

          {evalData?.status === "complete" && (
            <>
              <div className="bg-accent-50/30 rounded-2xl p-6 border border-accent-100 shadow-sm flex items-center gap-4">
                <div className="w-10 h-10 bg-accent-100 rounded-xl flex items-center justify-center shrink-0">
                  <CheckSquare size={18} className="text-accent-500" />
                </div>
                <div>
                  <h3 className="font-black text-primary-700 text-sm">Evaluation Complete</h3>
                  <p className="text-xs text-primary-400 mt-0.5">Ballot has been submitted and the spar is finalized.</p>
                </div>
              </div>

              {/* Debater feedback for the judge */}
              {evalData.feedbacks && evalData.feedbacks.length > 0 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="font-black text-primary-600 text-sm">Debater Feedback for Judge</h3>
                    <span className="text-xs font-bold text-primary-400/60 bg-primary-50 px-2.5 py-1 rounded-full">
                      {evalData.feedbacks.length} {evalData.feedbacks.length === 1 ? "response" : "responses"}
                    </span>
                  </div>
                  {(() => {
                    const avg = evalData.feedbacks!.reduce((s, fb) => s + fb.rating, 0) / evalData.feedbacks!.length;
                    return (
                      <div className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-sm flex items-center gap-4">
                        <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center shrink-0">
                          <TrendingUp size={20} className="text-amber-500" />
                        </div>
                        <div className="flex-1">
                          <p className="text-xs font-bold text-primary-400/60 uppercase tracking-wider">Judge Avg. Rating</p>
                          <div className="flex items-end gap-2 mt-0.5">
                            <span className="text-3xl font-black text-primary-700 leading-none">{avg.toFixed(1)}</span>
                            <span className="text-sm text-primary-400 mb-0.5">/ 10</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 flex-wrap max-w-[120px]">
                          {Array.from({ length: 10 }, (_, n) => (
                            <Star key={n} size={13} className={n < Math.round(avg) ? "text-amber-400 fill-amber-400" : "text-neutral-200 fill-neutral-200"} />
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                  {evalData.feedbacks.map((fb, i) => (
                    <div key={i} className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-sm space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 10 }, (_, n) => (
                            <Star key={n} size={14} className={n < fb.rating ? "text-amber-400 fill-amber-400" : "text-neutral-200 fill-neutral-200"} />
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-base font-black text-primary-700">{fb.rating}<span className="text-xs font-bold text-primary-400">/10</span></span>
                          {fb.isAnonymous && (
                            <span className="text-[9px] font-black text-primary-300 uppercase tracking-widest bg-primary-50 px-2 py-0.5 rounded-full">Anon</span>
                          )}
                        </div>
                      </div>
                      {fb.comment && (
                        <p className="text-sm text-primary-500 leading-relaxed border-t border-neutral-100 pt-3">"{fb.comment}"</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl p-6 border border-neutral-100 shadow-sm flex items-center gap-4">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center shrink-0">
                    <MessageSquare size={18} className="text-primary-200" />
                  </div>
                  <div>
                    <p className="text-sm font-black text-primary-500">No debater feedback</p>
                    <p className="text-xs text-primary-400/60 mt-0.5">Debaters did not submit feedback for the judge.</p>
                  </div>
                </div>
              )}
            </>
          )}

          {evalData?.status === "pending" && (
            <div className="bg-white rounded-2xl p-6 border border-neutral-100 shadow-sm text-center space-y-2">
              <Clock size={24} className="text-primary-200 mx-auto" />
              <p className="text-sm font-black text-primary-500">No ballot yet</p>
              <p className="text-xs text-primary-400/60">{evalData.message}</p>
            </div>
          )}

          {/* Complete Spar CTA */}
          {evalData?.status === "evaluating" && (
            <div className="space-y-3">
              {completeSparMutation.isError && (
                <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-xs font-bold text-red-600">
                  {(completeSparMutation.error as Error)?.message || "Failed to complete spar. Try again."}
                </div>
              )}
              {completeSparMutation.isSuccess && (
                <div className="bg-accent-50 border border-accent-100 rounded-xl p-3 text-xs font-bold text-accent-600 flex items-center gap-2">
                  <CheckCircle2 size={14} /> Spar marked as complete!
                </div>
              )}
              <button
                onClick={() => completeSparMutation.mutate()}
                disabled={!ballotSubmitted || completeSparMutation.isPending || completeSparMutation.isSuccess}
                className="w-full py-3.5 bg-accent-500 text-white rounded-xl text-sm font-black hover:bg-accent-400 transition-colors shadow-lg disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {completeSparMutation.isPending ? (
                  <><div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Completing...</>
                ) : (
                  <><CheckSquare size={15} /> Complete Spar</>
                )}
              </button>
              {!ballotSubmitted && (
                <p className="text-xs text-center text-primary-400/60">Complete is available once the judge submits their ballot.</p>
              )}
            </div>
          )}

          {/* Bottom CTAs */}
          <div className="space-y-3">
            {(evalData?.status === "complete" || ballotSubmitted) && (
              <button
                onClick={handleViewBallot}
                className="w-full py-3.5 bg-primary-600 text-white rounded-xl text-sm font-black hover:bg-primary-500 transition-colors shadow-lg flex items-center justify-center gap-2"
              >
                <ClipboardList size={15} /> View Full Ballot
              </button>
            )}
            <button onClick={handleBack} className="w-full py-3 border-2 border-primary-100 text-primary-500 rounded-xl text-sm font-bold hover:bg-primary-50 transition-colors">
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Judge view: pending ballot
  if (userRole === "judge" && (evalData?.status === "pending" || !evalData?.status)) {
    if (format === "WSDC") {
      return (
        <BallotFormWSDC
          sparId={sparId}
          motion={motion}
          debaters={debaters}
          judgeRole="Chairing Adjudicator"
          onSubmit={async (payload) => { await ballotMutation.mutateAsync(payload); }}
          isSubmitting={ballotMutation.isPending}
        />
      );
    }
    return (
      <BallotFormBP
        sparId={sparId}
        motion={motion}
        debaters={debaters}
        judgeRole="Chairing Adjudicator"
        onSubmit={async (payload) => { await ballotMutation.mutateAsync(payload); }}
        isSubmitting={ballotMutation.isPending}
      />
    );
  }

  // Judge: ballot already submitted → show feedbacks received
  if (userRole === "judge" && evalData?.status === "complete") {
    const feedbacks = evalData.feedbacks || [];
    const avgRating = feedbacks.length > 0
      ? (feedbacks.reduce((sum, fb) => sum + fb.rating, 0) / feedbacks.length)
      : null;

    return (
      <div className="min-h-screen bg-primary-50/30">
        <div className="bg-white border-b border-neutral-100 sticky top-0 z-10">
          <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-3">
            <button onClick={handleBack} className="p-2 hover:bg-primary-50 rounded-xl transition-colors text-primary-400">
              <ArrowLeft size={16} />
            </button>
            <h1 className="font-black text-primary-600">Ballot Submitted</h1>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-6 py-6 space-y-5">
          {/* Success hero banner */}
          <div className="bg-primary-600 rounded-3xl p-7 text-white flex items-center gap-5 shadow-lg">
            <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center shrink-0">
              <Lock size={26} className="text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white/60 uppercase tracking-wider mb-0.5">Adjudication Complete</p>
              <h2 className="font-black text-xl leading-tight">Your ballot is locked</h2>
              <p className="text-sm text-white/70 mt-1 leading-snug">Results have been recorded. Debaters have been notified.</p>
            </div>
          </div>

          {/* Avg rating card — only shown when there is at least one feedback */}
          {avgRating !== null && (
            <div className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center shrink-0">
                <TrendingUp size={20} className="text-amber-500" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-primary-400/60 uppercase tracking-wider">Your Avg. Rating</p>
                <div className="flex items-end gap-2 mt-0.5">
                  <span className="text-3xl font-black text-primary-700 leading-none">{avgRating.toFixed(1)}</span>
                  <span className="text-sm text-primary-400 mb-0.5">/ 10</span>
                </div>
              </div>
              <div className="flex items-center gap-0.5">
                {Array.from({ length: 10 }, (_, n) => (
                  <Star
                    key={n}
                    size={13}
                    className={n < Math.round(avgRating) ? "text-amber-400 fill-amber-400" : "text-neutral-200 fill-neutral-200"}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Feedback list */}
          {feedbacks.length > 0 ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="font-black text-primary-600 text-sm">Debater Feedback</h3>
                <span className="text-xs font-bold text-primary-400/60 bg-primary-50 px-2.5 py-1 rounded-full">
                  {feedbacks.length} {feedbacks.length === 1 ? "response" : "responses"}
                </span>
              </div>
              {feedbacks.map((fb, i) => (
                <div key={i} className="bg-white rounded-2xl p-5 border border-neutral-100 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 10 }, (_, n) => (
                        <Star
                          key={n}
                          size={14}
                          className={n < fb.rating ? "text-amber-400 fill-amber-400" : "text-neutral-200 fill-neutral-200"}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-black text-primary-700">{fb.rating}<span className="text-xs font-bold text-primary-400">/10</span></span>
                      {fb.isAnonymous && (
                        <span className="text-[9px] font-black text-primary-300 uppercase tracking-widest bg-primary-50 px-2 py-0.5 rounded-full">Anon</span>
                      )}
                    </div>
                  </div>
                  {fb.comment && (
                    <p className="text-sm text-primary-500 leading-relaxed border-t border-neutral-100 pt-3">
                      "{fb.comment}"
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 border border-neutral-100 shadow-sm text-center space-y-3">
              <div className="w-12 h-12 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto">
                <MessageSquare size={20} className="text-primary-200" />
              </div>
              <div>
                <p className="text-sm font-black text-primary-500">No feedback yet</p>
                <p className="text-xs text-primary-400/60 mt-1">Debaters can rate this adjudication once your ballot is locked.</p>
              </div>
            </div>
          )}

          {/* Bottom CTAs */}
          <div className="space-y-3">
            <button
              onClick={handleViewBallot}
              className="w-full py-3.5 bg-primary-600 text-white rounded-xl text-sm font-black hover:bg-primary-500 transition-colors shadow-lg flex items-center justify-center gap-2"
            >
              <ClipboardList size={15} /> View Full Ballot
            </button>
            <button
              onClick={handleBack}
              className="w-full py-3 border-2 border-primary-100 text-primary-500 rounded-xl text-sm font-bold hover:bg-primary-50 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Debater waiting states
  if (userRole === "debater") {
    const isPending = evalData?.status === "pending";
    const isDraw = evalData?.status === "draw";
    const feedbackSubmitted = evalData?.feedbackSubmitted;

    return (
      <>
        <div className="min-h-screen bg-primary-50/30">
          <div className="bg-white border-b border-neutral-100 sticky top-0 z-10">
            <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-3">
              <button onClick={handleBack} className="p-2 hover:bg-primary-50 rounded-xl transition-colors text-primary-400">
                <ArrowLeft size={16} />
              </button>
              <h1 className="font-black text-primary-600">Evaluation</h1>
            </div>
          </div>

          <div className="max-w-2xl mx-auto px-6 py-8 space-y-4">
            {isDraw && (
              <div className="bg-white rounded-3xl p-8 border border-amber-200 shadow-sm text-center space-y-3">
                <AlertCircle size={32} className="text-amber-400 mx-auto" />
                <div>
                  <h2 className="font-black text-primary-600 text-xl">No Ballot Submitted</h2>
                  <p className="text-sm text-primary-400 mt-1">{evalData?.message || "The evaluation window has closed. This match is scored as a draw."}</p>
                </div>
              </div>
            )}

            {isPending && (
              <div className="bg-white rounded-3xl p-8 border border-neutral-100 shadow-sm text-center space-y-3">
                <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto">
                  <Clock size={24} className="text-primary-300 animate-pulse" />
                </div>
                <div>
                  <h2 className="font-black text-primary-600 text-xl">Awaiting Ballot</h2>
                  <p className="text-sm text-primary-400 mt-1">{evalData?.message || "Waiting for the judge to submit the ballot."}</p>
                </div>
              </div>
            )}

            {/* Feedback section */}
            <div className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Star size={16} className="text-primary-300" />
                  <h3 className="font-black text-primary-600 text-sm">Rate Your Judge</h3>
                </div>
                {feedbackSubmitted && (
                  <span className="flex items-center gap-1.5 text-xs font-bold text-accent-500 bg-accent-50/30 px-3 py-1.5 rounded-full border border-accent-50">
                    <CheckCircle2 size={12} /> Submitted
                  </span>
                )}
              </div>
              {feedbackSubmitted ? (
                <p className="text-sm text-primary-400">You have already submitted your feedback. Thank you!</p>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-primary-400">Share your experience with the judge. Your feedback helps them improve.</p>
                  <button
                    onClick={() => setShowFeedbackModal(true)}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-primary-600 text-white rounded-2xl text-sm font-bold hover:bg-primary-500 transition-all shadow-lg"
                  >
                    <Star size={14} /> Submit Feedback
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {showFeedbackModal && (
          <FeedbackModal
            sparName={sparName}
            onClose={() => setShowFeedbackModal(false)}
            onSubmit={(rating, comment, isAnonymous) => feedbackMutation.mutateAsync({ rating, comment, isAnonymous })}
            isSubmitting={feedbackMutation.isPending}
          />
        )}
      </>
    );
  }

  // Fallback: unknown role or disabled
  return (
    <div className="min-h-screen bg-primary-50/30 flex items-center justify-center px-6">
      <div className="text-center space-y-4 max-w-sm">
        <AlertCircle size={32} className="text-primary-200 mx-auto" />
        <div>
          <h2 className="font-black text-primary-600 text-lg">Evaluation Unavailable</h2>
          <p className="text-sm text-primary-400 mt-1">
            {evalData?.status === "disabled"
              ? "This spar does not have a judge assigned."
              : evalData?.message || "You do not have access to this evaluation."}
          </p>
        </div>
        <button onClick={handleBack} className="flex items-center gap-2 text-primary-600 font-bold text-sm hover:text-primary-400 transition-colors mx-auto">
          <ArrowLeft size={14} /> Back to Dashboard
        </button>
      </div>
    </div>
  );
}
