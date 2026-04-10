import type { MatchData } from "../components/MatchCard";
import { avatarUrlFromApi } from "./apiMappers";

const STATUS_MAP: Record<string, MatchData["status"]> = {
  created: "Seeking",
  matching: "Matching",
  ready: "Ready",
  debating: "Live",
  evaluating: "Evaluating",
  done: "Completed",
  cancelled: "Cancelled",
};

const FORMAT_MAP: Record<string, string> = { bp: "BP", wsdc: "WSDC" };
const LEVEL_MAP: Record<string, string> = { novice: "Novice", open: "Open", pro: "Pro" };

export function sparFromApi(
  raw: Record<string, unknown>,
  currentUserId?: string,
): MatchData {
  const members = (raw.members as Record<string, unknown>[]) || [];

  const host = members.find((m) => m.isHost);
  const participants = members
    .filter((m) => m.role === "debater" && m.status === "accepted")
    .map((m) => ({
      id: m.userId as string,
      username: m.username as string,
      name: m.fullName as string,
      avatarUrl: avatarUrlFromApi(m.avatarURL as string | number),
      rank: LEVEL_MAP[(m.debaterLevel as string) || ""] || "Novice",
    }));

  const judges = members
    .filter((m) => m.role === "judge" && m.status === "accepted")
    .map((m) => ({
      id: m.userId as string,
      username: m.username as string,
      name: m.fullName as string,
      avatarUrl: avatarUrlFromApi(m.avatarURL as string | number),
      level: (m.judgeLevel as string) || "Novice",
    }));

  const requests = members
    .filter((m) => m.status === "pending")
    .map((m) => ({
      id: m.userId as string,
      userId: m.userId as string,
      userName: m.fullName as string,
      username: m.username as string,
      role: m.role === "judge" ? "Judge" : "Debater",
      status: "Pending",
      avatarUrl: avatarUrlFromApi(m.avatarURL as string | number),
      rank: LEVEL_MAP[(m.debaterLevel as string) || ""],
      level: (m.judgeLevel as string) || undefined,
    }));

  // Determine current user's role
  let role: MatchData["role"] = "None";
  const me = currentUserId ? members.find((m) => m.userId === currentUserId) : undefined;
  if (me) {
    if (me.isHost) role = "Host";
    else if (me.role === "debater" && me.status === "accepted") role = "Debater";
    else if (me.role === "judge" && me.status === "accepted") role = "Adjudicator";
  }

  const isPending = me?.status === "pending";
  const isInvited = me?.status === "invited";

  // Parse time "DD/MM/YYYY HH:MM" into date + startTime
  const timeStr = raw.time as string;
  let date: string | undefined;
  let startTime: string | undefined;
  if (timeStr && timeStr.includes(" ")) {
    const [datePart, timePart] = timeStr.split(" ");
    const [d, m, y] = datePart.split("/");
    date = `${y}-${m}-${d}`;
    startTime = timePart;
  }

  const format = FORMAT_MAP[(raw.rule as string) || ""] || (raw.rule as string) || "BP";
  const maxSlots = format === "WSDC" ? 10 : 8;

  return {
    id: raw.id as string,
    tournamentName: raw.name as string,
    status: STATUS_MAP[(raw.status as string) || ""] || "Seeking",
    date,
    startTime,
    format,
    motion: raw.motion as string | undefined,
    competitorLevel: LEVEL_MAP[(raw.expectedDebaterLevel as string) || ""] || "Open",
    currentSlots: (raw.memberCount as number) ?? participants.length + judges.length,
    maxSlots,
    hostUser: host ? (host.userId as string) : undefined,
    hostAvatarUrl: host ? avatarUrlFromApi(host.avatarURL as string | number) : undefined,
    meetingLink: raw.meetLink as string | undefined,
    role,
    isPending,
    isInvited,
    expectedJudgeLevel: raw.expectedJudgeLevel as string | undefined,
    expectingJudge: raw.expectingJudge as boolean | undefined,
    participants,
    judges,
    requests,
  };
}
