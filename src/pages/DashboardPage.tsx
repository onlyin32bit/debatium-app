import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dashboard } from "../components/Dashboard";
import { EditSparModal } from "../components/EditSparModal";
import { CreateSparModal } from "../components/CreateSparModal";
import type { MatchData } from "../components/MatchCard";
import { useUser } from "../hooks/useUser";
import {
  getAvailableSpars, getMySpars, getSparHistory,
  requestJoinSpar, leaveSpar, cancelSpar,
  acceptSparRequest, declineSparRequest, kickSparMember,
  inviteUserToSpar, startDebate, startEvaluation,
} from "../services/spars-api";
import { sparFromApi } from "../utils/sparMappers";

export function DashboardPage() {
  const user = useUser();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editingSpar, setEditingSpar] = useState<MatchData | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const { data: discoverRaw = [], isLoading: loadingDiscover } = useQuery({
    queryKey: ["spars", "discover"],
    queryFn: getAvailableSpars,
  });

  const { data: myRaw = [], isLoading: loadingMy } = useQuery({
    queryKey: ["spars", "my"],
    queryFn: getMySpars,
  });

  const { data: historyRaw = [], isLoading: loadingHistory } = useQuery({
    queryKey: ["spars", "history"],
    queryFn: getSparHistory,
  });

  const discoverMatches = discoverRaw.map((s) => sparFromApi(s, user?.id));
  const myMatches = myRaw.map((s) => sparFromApi(s, user?.id));
  const historyMatches = historyRaw.map((s) => sparFromApi(s, user?.id));

  const isLoading = loadingDiscover || loadingMy || loadingHistory;

  const invalidateSpars = () => {
    queryClient.invalidateQueries({ queryKey: ["spars"] });
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const joinMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) => requestJoinSpar(id, role),
    onSuccess: invalidateSpars,
  });

  const leaveMutation = useMutation({
    mutationFn: (sparId: string) => leaveSpar(sparId),
    onSuccess: invalidateSpars,
  });

  const cancelMutation = useMutation({
    mutationFn: (sparId: string) => cancelSpar(sparId),
    onSuccess: invalidateSpars,
  });

  const acceptMutation = useMutation({
    mutationFn: ({ sparId, targetUserId }: { sparId: string; targetUserId: string }) =>
      acceptSparRequest(sparId, targetUserId),
    onSuccess: invalidateSpars,
  });

  const declineMutation = useMutation({
    mutationFn: ({ sparId, targetUserId }: { sparId: string; targetUserId: string }) =>
      declineSparRequest(sparId, targetUserId),
    onSuccess: invalidateSpars,
  });

  const kickMutation = useMutation({
    mutationFn: ({ sparId, targetUserId }: { sparId: string; targetUserId: string }) =>
      kickSparMember(sparId, targetUserId),
    onSuccess: invalidateSpars,
  });

  const inviteMutation = useMutation({
    mutationFn: ({ sparId, userId, role }: { sparId: string; userId: string; role: string }) =>
      inviteUserToSpar(sparId, userId, role),
    onSuccess: invalidateSpars,
  });

  const startDebateMutation = useMutation({
    mutationFn: (sparId: string) => startDebate(sparId),
    onSuccess: invalidateSpars,
  });

  const startEvaluationMutation = useMutation({
    mutationFn: (sparId: string) => startEvaluation(sparId),
    onSuccess: invalidateSpars,
  });

  return (
    <>
      <Dashboard
        discoverMatches={discoverMatches}
        myMatches={myMatches}
        historyMatches={historyMatches}
        currentUsername={user?.username}
        isLoading={isLoading}
        onRefresh={invalidateSpars}
        onHostSpar={() => setShowCreate(true)}
        onRequestJoin={(id, role) => joinMutation.mutate({ id, role: role === "Judge" ? "judge" : "debater" })}
        onQuit={(id) => leaveMutation.mutate(id)}
        onCancel={(id) => cancelMutation.mutate(id)}
        onEdit={(matchId) => {
          const match = myMatches.find(m => m.id === matchId);
          if (match) setEditingSpar(match);
        }}
        onInvite={(sparId, userId, role) => inviteMutation.mutate({ sparId, userId, role })}
        onAcceptRequest={(sparId, targetUserId) => acceptMutation.mutate({ sparId, targetUserId })}
        onDeclineRequest={(sparId, targetUserId) => declineMutation.mutate({ sparId, targetUserId })}
        onKick={(sparId, targetUserId) => kickMutation.mutate({ sparId, targetUserId })}
        onEvaluate={(sparId) => navigate(`/evaluation/${sparId}`)}
        onStartDebate={(sparId) => startDebateMutation.mutate(sparId)}
        onStartEvaluation={(sparId) => startEvaluationMutation.mutate(sparId)}
      />

      {editingSpar && (
        <EditSparModal
          match={editingSpar}
          onClose={() => setEditingSpar(null)}
          onUpdated={() => { setEditingSpar(null); invalidateSpars(); }}
        />
      )}

      {showCreate && (
        <CreateSparModal
          onClose={() => setShowCreate(false)}
          onCreated={() => { setShowCreate(false); invalidateSpars(); }}
          userName={user?.fullName || "User"}
        />
      )}
    </>
  );
}
