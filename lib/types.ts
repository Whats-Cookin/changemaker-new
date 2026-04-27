// --- Enums ---

export type OnboardingStep = "welcome" | "values" | "reflection" | "vision" | "summary";

export type Platform = "instagram" | "x" | "linkedin" | "facebook";

export type PostStatus = "draft" | "review" | "approved" | "published" | "failed";

export type RoleType = "admin" | "editor" | "reviewer" | "member";

export type ContentType = "caption" | "blog" | "thread" | "hashtags" | "idea";

// --- Frontend types (used by UI components and demo data) ---

export interface CoreValue {
  id: string;
  label: string;
  description?: string;
}

export interface VisionStory {
  text: string;
}

export interface OnboardingData {
  values: CoreValue[];
  vision: VisionStory;
}

export interface PlatformVariant {
  platform: Platform;
  content: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  platformVariants: PlatformVariant[];
  platforms: Platform[];
  status: PostStatus;
  scheduledAt: string | null;
  alignmentScore: number;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  onboardingComplete: boolean;
  values: CoreValue[];
  vision: VisionStory;
}

// --- DB-aligned types (used by API routes) ---
// For full Prisma model types, import directly from "@/lib/generated/prisma"

export interface DbPost extends Omit<Post, "alignmentScore"> {
  authorId: string;
  organisationId: string;
  alignmentScore: number | null;
  updatedAt: string;
}

export interface DbCalendarEvent {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string | null;
  allDay: boolean;
  userId: string;
  organisationId: string;
  postId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DbCoreValues {
  id: string;
  values: CoreValue[];
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbVisionStory {
  id: string;
  text: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbBrandVoice {
  id: string;
  tone: string | null;
  style: string | null;
  vocabulary: string[];
  examples: string[];
  summary: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbOrganisation {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DbMembership {
  id: string;
  role: RoleType;
  userId: string;
  organisationId: string;
  createdAt: string;
  updatedAt: string;
}

export interface DbPostStatusChange {
  id: string;
  fromStatus: PostStatus;
  toStatus: PostStatus;
  comment: string | null;
  postId: string;
  actorId: string;
  createdAt: string;
}

// --- Platform constants ---

export const PLATFORM_LIMITS: Record<Platform, number> = {
  x: 280,
  instagram: 2200,
  linkedin: 3000,
  facebook: 63206,
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  instagram: "Instagram",
  x: "X (Twitter)",
  linkedin: "LinkedIn",
  facebook: "Facebook",
};

// --- Generate endpoint types ---

export interface GenerateRequest {
  topic: string;
  platform: Platform;
  contentType: ContentType;
  values?: CoreValue[];
  visionStory?: string;
  additionalContext?: string;
}

export interface GeneratedContent {
  text: string;
  platform: Platform;
  contentType: ContentType;
  hashtags?: string[];
  mediaPrompt?: string;
}

export interface GenerateResponse {
  content: GeneratedContent;
  model: string;
}

export interface GenerateErrorResponse {
  error: string;
  code: "MISSING_API_KEY" | "RATE_LIMITED" | "MALFORMED_INPUT" | "AI_ERROR" | "UNKNOWN";
}

// --- API route types ---

export interface ApiError {
  error: string;
  message: string;
}

export interface AlignmentBreakdownItem {
  valueId: string;
  valueLabel: string;
  score: number;
}

export interface ScoreRequest {
  postId: string;
}

export interface ScoreResponse {
  postId: string;
  overallScore: number;
  breakdown: AlignmentBreakdownItem[];
  visionScore?: number;
}

export interface ContentSource {
  id: string;
  sourceType?: string;
  title: string;
  content?: string | null | undefined;
  sourceUrl?: string | null;
  platform?: string | null;
  status?: string;
  ameboContentId?: string | null;
  errorMessage?: string | null;
  metadata?: Record<string, unknown> | null;
  userId: string;
  organisationId: string;
  createdAt: string;
  updatedAt: string;
}

// --- Ingest endpoint types ---

export type SourceType = "url" | "paste" | "upload" | "social_post";

export interface IngestRequest {
  sourceType: SourceType;
  content?: string;
  sourceUrl?: string;
  platform?: string;
}

export interface IngestResponse {
  source: ContentSource;
}
