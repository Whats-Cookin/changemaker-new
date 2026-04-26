import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PostStatus, Platform, Prisma } from "@/lib/generated/prisma";
import { requireAuth } from "@/lib/auth-guard";

const VALID_STATUSES = Object.values(PostStatus);
const VALID_PLATFORMS = Object.values(Platform);

// POST /api/posts — create a new post
export async function POST(request: NextRequest) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object" },
        { status: 400 },
      );
    }

    const { title, content, platforms, platformVariants, scheduledAt, status } = body as {
      title?: string;
      content?: string;
      platforms?: string[];
      platformVariants?: unknown;
      scheduledAt?: string;
      status?: string;
    };

    if (!title || typeof title !== "string" || !title.trim()) {
      return NextResponse.json(
        { error: "Field 'title' is required" },
        { status: 400 },
      );
    }

    if (!content || typeof content !== "string" || !content.trim()) {
      return NextResponse.json(
        { error: "Field 'content' is required" },
        { status: 400 },
      );
    }

    if (!Array.isArray(platforms) || platforms.length === 0) {
      return NextResponse.json(
        { error: "Field 'platforms' must be a non-empty array" },
        { status: 400 },
      );
    }

    const upperPlatforms = platforms.map((p: string) => p.toUpperCase());
    for (const p of upperPlatforms) {
      if (!VALID_PLATFORMS.includes(p as Platform)) {
        return NextResponse.json(
          { error: `Invalid platform: ${p}. Must be one of: ${VALID_PLATFORMS.join(", ")}` },
          { status: 400 },
        );
      }
    }

    const authorId = session.user!.id!;
    const organisationId = (body as Record<string, unknown>).organisationId as string | undefined;

    if (!organisationId) {
      return NextResponse.json(
        { error: "Field 'organisationId' is required" },
        { status: 400 },
      );
    }

    // Default to DRAFT if no status provided
    let postStatus: PostStatus = "DRAFT";
    if (status) {
      const upper = status.toUpperCase();
      if (!VALID_STATUSES.includes(upper as PostStatus)) {
        return NextResponse.json(
          { error: `Invalid status: ${status}. Must be one of: ${VALID_STATUSES.join(", ")}` },
          { status: 400 },
        );
      }
      postStatus = upper as PostStatus;
    }

    const post = await prisma.post.create({
      data: {
        title: title.trim(),
        content: content.trim(),
        platforms: upperPlatforms as Platform[],
        platformVariants: platformVariants ?? [],
        scheduledAt: scheduledAt ? new Date(scheduledAt) : null,
        status: postStatus,
        authorId,
        organisationId,
      },
    });

    return NextResponse.json(post, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      return NextResponse.json(
        { error: `Database error: ${(error as Error).message}` },
        { status: 400 },
      );
    }
    console.error("POST /api/posts error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// GET /api/posts — list posts with optional filters
export async function GET(request: NextRequest) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(request.url);

    const status = searchParams.get("status");
    const platform = searchParams.get("platform");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const organisationId = searchParams.get("organisationId");

    if (!organisationId) {
      return NextResponse.json(
        { error: "Query parameter 'organisationId' is required" },
        { status: 400 },
      );
    }

    const where: Prisma.PostWhereInput = { organisationId };

    if (status) {
      const upper = status.toUpperCase();
      if (!VALID_STATUSES.includes(upper as PostStatus)) {
        return NextResponse.json(
          { error: `Invalid status: ${status}. Must be one of: ${VALID_STATUSES.join(", ")}` },
          { status: 400 },
        );
      }
      where.status = upper as PostStatus;
    }

    if (platform) {
      const upper = platform.toUpperCase();
      if (!VALID_PLATFORMS.includes(upper as Platform)) {
        return NextResponse.json(
          { error: `Invalid platform: ${platform}. Must be one of: ${VALID_PLATFORMS.join(", ")}` },
          { status: 400 },
        );
      }
      where.platforms = { has: upper as Platform };
    }

    if (from || to) {
      where.scheduledAt = {};
      if (from) {
        const fromDate = new Date(from);
        if (isNaN(fromDate.getTime())) {
          return NextResponse.json(
            { error: "Invalid 'from' date format" },
            { status: 400 },
          );
        }
        where.scheduledAt.gte = fromDate;
      }
      if (to) {
        const toDate = new Date(to);
        if (isNaN(toDate.getTime())) {
          return NextResponse.json(
            { error: "Invalid 'to' date format" },
            { status: 400 },
          );
        }
        where.scheduledAt.lte = toDate;
      }
    }

    const posts = await prisma.post.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { author: { select: { id: true, name: true, email: true } } },
    });

    return NextResponse.json(posts);
  } catch (error) {
    console.error("GET /api/posts error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
