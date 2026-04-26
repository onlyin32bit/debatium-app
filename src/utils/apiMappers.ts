import type {
  RuleFormatType, RoleType, AchievementType, RankType,
  JudgeLevelType, CompetitorLevelType, TournamentEntry, BasicInfoData,
} from "../types";

export const AVATAR_PRESETS = [
  "/1.webp", "/2.webp", "/3.webp", "/4.webp", "/5.webp",
  "/6.webp", "/7.webp", "/8.webp", "/9.webp", "/10.webp",
];

export const avatarUrlFromApi = (v: number | string | null | undefined): string | undefined => {
  if (v == null) return undefined;
  const idx = Number(v) - 1;
  return idx >= 0 && idx < AVATAR_PRESETS.length ? AVATAR_PRESETS[idx] : undefined;
};

export const avatarUrlToApi = (url: string | undefined): string | undefined => {
  if (!url) return undefined;
  const idx = AVATAR_PRESETS.indexOf(url);
  return idx >= 0 ? String(idx + 1) : undefined;
};

const RULE_TO_API: Record<RuleFormatType, string> = { BP: "bp", WSDC: "wsdc" };
const RULE_FROM_API: Record<string, RuleFormatType> = { bp: "BP", wsdc: "WSDC" };
export const ruleToApi = (r: RuleFormatType) => RULE_TO_API[r] ?? r.toLowerCase();
export const ruleFromApi = (r: string): RuleFormatType => RULE_FROM_API[r] ?? "BP";

const ROLE_TO_API: Record<RoleType, string> = { Debater: "debater", "Independent Adjudicator": "independentAdjudicator", "Subsidized Adjudicator": "subsidizedAdjudicator", "Invited Adjudicator": "invitedAdjudicator" };
const ROLE_FROM_API: Record<string, RoleType> = { debater: "Debater", independentAdjudicator: "Independent Adjudicator", subsidizedAdjudicator: "Subsidized Adjudicator", invitedAdjudicator: "Invited Adjudicator" };
export const roleToApi = (r: RoleType) => ROLE_TO_API[r] ?? r;
export const roleFromApi = (r: string): RoleType => ROLE_FROM_API[r] ?? "Debater";

const ACH_TO_API: Record<AchievementType, string> = { Participant: "participant", "Octo Finalist": "octoFinalist", "Quarter Finalist": "quarterFinalist", "Semi Finalist": "semiFinalist", Finalist: "finalist", Champion: "champion", "Runner-up": "runnerUp" };
const ACH_FROM_API: Record<string, AchievementType> = { participant: "Participant", octoFinalist: "Octo Finalist", quarterFinalist: "Quarter Finalist", semiFinalist: "Semi Finalist", finalist: "Finalist", champion: "Champion", runnerUp: "Runner-up" };
export const achievementToApi = (a: AchievementType) => ACH_TO_API[a] ?? a;
export const achievementFromApi = (a: string): AchievementType => ACH_FROM_API[a] ?? "Participant";

const RANK_TO_API: Record<RankType, string> = { Trainee: "trainee", Panel: "panel", Chair: "chair" };
export const rankToApi = (r: RankType) => RANK_TO_API[r] ?? r.toLowerCase();
export const rankFromApi = (r: string): RankType => ({ trainee: "Trainee" as const, panel: "Panel" as const, chair: "Chair" as const })[r] ?? "Trainee";

export const judgeLevelFromApi = (l: string): JudgeLevelType => ({ novice: "Novice" as const, intermediate: "Intermediate" as const, advanced: "Advanced" as const, expert: "Expert" as const })[l] ?? "Novice";
export const debaterLevelFromApi = (l: string): CompetitorLevelType => ({ novice: "Novice" as const, open: "Open" as const, pro: "Pro" as const })[l] ?? "Novice";

export const tournamentEntryToApi = (entry: TournamentEntry): Record<string, unknown> => {
  const r: Record<string, unknown> = { name: entry.name, year: String(entry.year), scale: String(entry.scale), rule: ruleToApi(entry.rule), role: roleToApi(entry.role) };
  if (entry.id) r.id = entry.id;
  if (entry.debaterDetails) r.debaterDetails = { breakingRank: entry.debaterDetails.breakingRank != null ? String(entry.debaterDetails.breakingRank) : null, ...(entry.debaterDetails.achievement && { achievement: achievementToApi(entry.debaterDetails.achievement) }) };
  if (entry.judgeDetails) r.judgeDetails = { rounds: String(entry.judgeDetails.rounds), highestRank: rankToApi(entry.judgeDetails.highestRank) };
  return r;
};

const tournamentEntryFromApi = (e: Record<string, unknown>): TournamentEntry => {
  const r: TournamentEntry = { id: e.id as string | undefined, name: e.name as string, year: Number(e.year), scale: Number(e.scale), rule: ruleFromApi(e.rule as string), role: roleFromApi(e.role as string) };
  const dd = e.debaterDetails as Record<string, unknown> | undefined;
  if (dd) r.debaterDetails = { breakingRank: dd.breakingRank != null ? Number(dd.breakingRank) : null, ...(dd.achievement ? { achievement: achievementFromApi(dd.achievement as string) } : {}) };
  const jd = e.judgeDetails as Record<string, unknown> | undefined;
  if (jd) r.judgeDetails = { rounds: Number(jd.rounds), highestRank: rankFromApi(jd.highestRank as string) };
  return r;
};

export const profileFromApi = (data: Record<string, unknown>): BasicInfoData & { tournamentEntries: TournamentEntry[] } => ({
  userId: (data.userId as string) || (data.id as string),
  fullName: data.fullName as string, email: (data.email as string) || "", username: data.username as string,
  institution: (data.institution as string | null) ?? undefined,
  avatarUrl: avatarUrlFromApi(data.avatarURL as string | number | undefined),
  debaterLevel: data.debaterLevel ? debaterLevelFromApi(data.debaterLevel as string) : undefined,
  judgeLevel: data.judgeLevel ? judgeLevelFromApi(data.judgeLevel as string) : undefined,
  tournamentEntries: Array.isArray(data.tournamentEntries) ? (data.tournamentEntries as Record<string, unknown>[]).map(tournamentEntryFromApi) : [],
});

export const profileToApi = (data: BasicInfoData & { tournamentEntries: TournamentEntry[] }): Record<string, unknown> => ({
  fullName: data.fullName,
  username: data.username,
  institution: data.institution || "",
  avatarURL: avatarUrlToApi(data.avatarUrl),
  tournamentEntries: data.tournamentEntries.map(tournamentEntryToApi),
});
