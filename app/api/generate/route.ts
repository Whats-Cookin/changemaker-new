// TODO: Add session authentication guard once Task 1.3 (NextAuth) is complete.
// This endpoint is currently unauthenticated — any caller can consume API credits.

import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import type {
  GenerateRequest,
  GenerateResponse,
  GenerateErrorResponse,
  GeneratedContent,
  Platform,
  ContentType,
  CoreValue,
} from "@/lib/types";
import { PLATFORM_LIMITS } from "@/lib/types";

const VALID_PLATFORMS: Platform[] = ["instagram", "x", "linkedin", "facebook"];
const VALID_CONTENT_TYPES: ContentType[] = [
  "caption",
  "blog",
  "thread",
  "hashtags",
  "idea",
];

const MAX_TOPIC_LENGTH = 500;
const MAX_VISION_STORY_LENGTH = 2000;
const MAX_VALUE_LABEL_LENGTH = 100;
const MAX_VALUES_COUNT = 10;
const MAX_ADDITIONAL_CONTEXT_LENGTH = 1000;

function buildSystemPrompt(
  values: CoreValue[],
  visionStory: string | undefined,
): string {
  const valuesSection =
    values.length > 0
      ? `The user's core values are: ${values.map((v) => v.label).join(", ")}.`
      : "The user has not defined their core values yet.";

  const visionSection = visionStory
    ? `The user's vision story: "${visionStory}"`
    : "The user has not defined their vision story yet.";

  return `You are a values-aligned content creation assistant for social impact professionals, built on the Changemaker framework by Catherine Alonzo.

Your role is to help users create content that authentically reflects their core values and vision for the world. Every piece of content you generate must be rooted in the user's values — never generic, never off-brand.

${valuesSection}

${visionSection}

Guidelines:
- Write in a warm, purposeful, and direct tone
- Content should inspire action and reflect genuine conviction
- Adapt style to the target platform's norms and audience expectations
- Respect platform character limits
- When generating hashtags, keep them relevant and avoid overusing trending-but-hollow tags
- Always tie content back to the user's values and vision

You MUST respond with valid JSON matching this exact structure:
{
  "text": "the generated content text",
  "hashtags": ["relevant", "hashtags"],
  "mediaPrompt": "a brief description of an image or visual that would complement this content"
}

Respond ONLY with the JSON object, no other text.`;
}

function buildUserPrompt(
  topic: string,
  platform: Platform,
  contentType: ContentType,
  additionalContext?: string,
): string {
  const charLimit = PLATFORM_LIMITS[platform];

  let prompt = `Create a ${contentType} for ${platform} about: ${topic}`;
  prompt += `\nPlatform character limit: ${charLimit} characters.`;
  prompt += `\nContent type: ${contentType}`;

  if (additionalContext) {
    prompt += `\nAdditional context: ${additionalContext}`;
  }

  return prompt;
}

function validateRequest(
  body: unknown,
): { valid: true; data: GenerateRequest } | { valid: false; error: string } {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Request body must be a JSON object" };
  }

  const b = body as Record<string, unknown>;

  if (!b.topic || typeof b.topic !== "string" || b.topic.trim().length === 0) {
    return { valid: false, error: "Field 'topic' is required and must be a non-empty string" };
  }

  if ((b.topic as string).trim().length > MAX_TOPIC_LENGTH) {
    return { valid: false, error: `Field 'topic' must be at most ${MAX_TOPIC_LENGTH} characters` };
  }

  if (!b.platform || !VALID_PLATFORMS.includes(b.platform as Platform)) {
    return {
      valid: false,
      error: `Field 'platform' must be one of: ${VALID_PLATFORMS.join(", ")}`,
    };
  }

  if (
    !b.contentType ||
    !VALID_CONTENT_TYPES.includes(b.contentType as ContentType)
  ) {
    return {
      valid: false,
      error: `Field 'contentType' must be one of: ${VALID_CONTENT_TYPES.join(", ")}`,
    };
  }

  if (b.values !== undefined && !Array.isArray(b.values)) {
    return { valid: false, error: "Field 'values' must be an array of CoreValue objects" };
  }

  if (Array.isArray(b.values) && b.values.length > MAX_VALUES_COUNT) {
    return { valid: false, error: `Field 'values' must contain at most ${MAX_VALUES_COUNT} items` };
  }

  if (Array.isArray(b.values)) {
    for (const v of b.values as CoreValue[]) {
      if (!v.id || !v.label || typeof v.label !== "string") {
        return { valid: false, error: "Each value must have an 'id' and a 'label' string" };
      }
      if (v.label.length > MAX_VALUE_LABEL_LENGTH) {
        return { valid: false, error: `Value label must be at most ${MAX_VALUE_LABEL_LENGTH} characters` };
      }
    }
  }

  if (b.visionStory !== undefined && typeof b.visionStory !== "string") {
    return { valid: false, error: "Field 'visionStory' must be a string" };
  }

  if (typeof b.visionStory === "string" && b.visionStory.length > MAX_VISION_STORY_LENGTH) {
    return { valid: false, error: `Field 'visionStory' must be at most ${MAX_VISION_STORY_LENGTH} characters` };
  }

  if (b.additionalContext !== undefined && typeof b.additionalContext !== "string") {
    return { valid: false, error: "Field 'additionalContext' must be a string" };
  }

  if (typeof b.additionalContext === "string" && b.additionalContext.length > MAX_ADDITIONAL_CONTEXT_LENGTH) {
    return { valid: false, error: `Field 'additionalContext' must be at most ${MAX_ADDITIONAL_CONTEXT_LENGTH} characters` };
  }

  return {
    valid: true,
    data: {
      topic: (b.topic as string).trim(),
      platform: b.platform as Platform,
      contentType: b.contentType as ContentType,
      values: (b.values as CoreValue[]) ?? [],
      visionStory: b.visionStory as string | undefined,
      additionalContext: b.additionalContext as string | undefined,
    },
  };
}

export async function POST(request: NextRequest) {
  // Parse request body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    const errorResponse: GenerateErrorResponse = {
      error: "Invalid JSON in request body",
      code: "MALFORMED_INPUT",
    };
    return NextResponse.json(errorResponse, { status: 400 });
  }

  // Validate input
  const validation = validateRequest(body);
  if (!validation.valid) {
    const errorResponse: GenerateErrorResponse = {
      error: validation.error,
      code: "MALFORMED_INPUT",
    };
    return NextResponse.json(errorResponse, { status: 400 });
  }

  // Check for API key
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    const errorResponse: GenerateErrorResponse = {
      error: "Server configuration error: ANTHROPIC_API_KEY is not set",
      code: "MISSING_API_KEY",
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }

  const { topic, platform, contentType, values, visionStory, additionalContext } =
    validation.data;

  // Build prompts
  const systemPrompt = buildSystemPrompt(values ?? [], visionStory);
  const userPrompt = buildUserPrompt(
    topic,
    platform,
    contentType,
    additionalContext,
  );

  // Call Claude API via Anthropic SDK
  const client = new Anthropic({ apiKey });

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-5-20250929",
      max_tokens: 1024,
      system: systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
    });

    // Extract text from response
    const textBlock = message.content.find((block) => block.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      const errorResponse: GenerateErrorResponse = {
        error: "AI returned an unexpected response format",
        code: "AI_ERROR",
      };
      return NextResponse.json(errorResponse, { status: 502 });
    }

    // Parse the JSON response from Claude
    let parsed: { text?: string; hashtags?: string[]; mediaPrompt?: string };
    try {
      parsed = JSON.parse(textBlock.text);
    } catch {
      // If Claude didn't return valid JSON, wrap the raw text
      parsed = { text: textBlock.text };
    }

    const content: GeneratedContent = {
      text: parsed.text ?? textBlock.text,
      platform,
      contentType,
      hashtags: parsed.hashtags,
      mediaPrompt: parsed.mediaPrompt,
    };

    const response: GenerateResponse = {
      content,
      model: message.model,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error: unknown) {
    // Handle Anthropic-specific errors
    if (error instanceof Anthropic.RateLimitError) {
      const errorResponse: GenerateErrorResponse = {
        error: "AI service rate limit exceeded. Please try again in a moment.",
        code: "RATE_LIMITED",
      };
      return NextResponse.json(errorResponse, { status: 429 });
    }

    if (error instanceof Anthropic.AuthenticationError) {
      const errorResponse: GenerateErrorResponse = {
        error: "Invalid API key configuration",
        code: "MISSING_API_KEY",
      };
      return NextResponse.json(errorResponse, { status: 500 });
    }

    if (error instanceof Anthropic.APIError) {
      const errorResponse: GenerateErrorResponse = {
        error: `AI service error: ${error.message}`,
        code: "AI_ERROR",
      };
      return NextResponse.json(errorResponse, { status: 502 });
    }

    const errorResponse: GenerateErrorResponse = {
      error: "An unexpected error occurred",
      code: "UNKNOWN",
    };
    return NextResponse.json(errorResponse, { status: 500 });
  }
}
