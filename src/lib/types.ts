import type { ContributionWeek } from "./contributions";

export type Position = "C" | "LW" | "RW" | "LD" | "RD" | "D" | "G";

export type Tier = "bronze" | "silver" | "gold" | "elite" | "legend";

export type GitHubLanguage = {
  name: string;
  count: number;
};

export type GitHubRepository = {
  name: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  url: string;
  updatedAt: string;
};

export type GitHubActivity = {
  label: string;
  detail: string;
  occurredAt: string;
};

/** `estimated` = REST fallback with synthesized calendar / guessed reviews. */
export type ScoutDataQuality = "live" | "estimated";

export interface RawGitHubStats {
  login: string;
  name: string | null;
  avatarUrl: string;
  bio: string | null;
  location: string | null;
  company: string | null;
  createdAt: string;
  followers: number;
  following: number;
  publicRepos: number;
  totalStars: number;
  commitsLastYear: number;
  pullRequests: number;
  issues: number;
  reviews: number;
  contributionsLifetime: number;
  languageCount: number;
  topLanguage: string | null;
  countryCode: string | null;
  contributionWeeks: ContributionWeek[];
  languages?: GitHubLanguage[];
  repositories?: GitHubRepository[];
  recentActivity?: GitHubActivity[];
  dataQuality?: ScoutDataQuality;
}

export interface PlayerStats {
  spd: number;
  sho: number;
  hnd: number;
  pas: number;
  def: number;
  str: number;
}

export interface ScoutCard {
  username: string;
  displayName: string;
  avatarUrl: string;
  bio: string | null;
  location: string | null;
  countryCode: string | null;
  topLanguage: string | null;
  ovr: number;
  position: Position;
  archetype: string;
  tier: Tier;
  stats: PlayerStats;
  contributionWeeks: ContributionWeek[];
  /** Live GraphQL calendar vs estimated REST fallback. */
  dataQuality: ScoutDataQuality;
  raw: {
    followers: number;
    stars: number;
    commitsLastYear: number;
    pullRequests: number;
    issues: number;
    reviews: number;
    contributionsLifetime: number;
    accountYears: number;
    languageCount: number;
    publicRepos: number;
    languages?: GitHubLanguage[];
    repositories?: GitHubRepository[];
    recentActivity?: GitHubActivity[];
  };
  scoutedAt: string;
}
