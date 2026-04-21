export type OnboardingStep = "welcome" | "values" | "vision" | "summary";

export interface CoreValue {
  id: string;
  label: string;
}

export interface VisionStory {
  text: string;
}

export interface OnboardingData {
  values: CoreValue[];
  vision: VisionStory;
}

export type Platform = "instagram" | "x" | "linkedin" | "facebook";

export type PostStatus = "draft" | "review" | "approved" | "published";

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

export type ContentType = "caption" | "blog" | "thread" | "hashtags" | "idea";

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
