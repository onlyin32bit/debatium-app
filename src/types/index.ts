export type RoleType = "Debater" | "Subsidized Adjudicator" | "Invited Adjudicator" | "Independent Adjudicator";
export type RankType = "Trainee" | "Panel" | "Chair";
export type JudgeLevelType = "Novice" | "Intermediate" | "Advanced" | "Expert";
export type RuleFormatType = "BP" | "WSDC";
export type AchievementType = "Participant" | "Octo Finalist" | "Quarter Finalist" | "Semi Finalist" | "Finalist" | "Champion" | "Runner-up";
export type CompetitorLevelType = "Novice" | "Open" | "Pro";

export interface BasicInfoData {
  userId?: string;
  fullName: string;
  email: string;
  username: string;
  institution?: string | null;
  avatarUrl?: string;
  judgeLevel?: JudgeLevelType;
  debaterLevel?: CompetitorLevelType;
  tournamentEntries?: TournamentEntry[];
}

export interface DebaterDetails {
  breakingRank?: number | null;
  achievement?: AchievementType;
}

export interface JudgeDetails {
  rounds: number;
  highestRank: RankType;
}

export interface TournamentEntry {
  id?: string;
  name: string;
  year: number;
  scale: number;
  rule: RuleFormatType;
  role: RoleType;
  debaterDetails?: DebaterDetails;
  judgeDetails?: JudgeDetails;
}

export interface FormState {
  basicInfo: BasicInfoData;
  experience: TournamentEntry[];
}

export interface ValidationErrors {
  basicInfo: Partial<Record<keyof BasicInfoData, string>>;
  experience: Record<string, Partial<Record<keyof TournamentEntry, string>>>;
}

export interface UpdateProfilePayload {
  fullName?: string;
  username?: string;
  email?: string;
  institution?: string | null;
  avatarURL?: string;
  password?: string;
  currentPassword?: string;
  tournamentEntries?: TournamentEntry[];
}
