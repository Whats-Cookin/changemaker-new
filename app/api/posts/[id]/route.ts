import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { PostStatus, Platform, Prisma } from "@/lib/generated/prisma";
import { requireAuth } from "@/lib/auth-guard";

const VALID_STATUSES = Object.values(PostStatus);
const VALID_PLATFORMS = Object.values(Platform);

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/posts/[id] — get a single post
export async function GET(request: NextRequest, context: RouteContext) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const { id } = await context.params;

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true, email: true } },
        calendarEvent: true,
        statusChanges: {
          orderBy: { createdAt: "desc" },
          include: { actor: { select: { id: true, name: true } } },
        },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    return NextResponse.json(post);
  } catch (error) {
    console.error("GET /api/posts/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// PUT /api/posts/[id] — update a post
export async function PUT(request: NextRequest, context: RouteContext) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const { id } = await context.params;

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object" },
        { status: 400 },
      );
    }

    const updates: Prisma.PostUpdateInput = {};
    const b = body as Record<string, unknown>;

    if (b.title !== undefined) {
      if (typeof b.title !== "string" || !b.title.trim()) {
        return NextResponse.json(
          { error: "Field 'title' must be a non-empty string" },
          { status: 400 },
        );
      }
      updates.title = (b.title as string).trim();
    }

    if (b.content !== undefined) {
      if (typeof b.content !== "string" || !b.content.trim()) {
        return NextResponse.json(
          { error: "Field 'content' must be a non-empty string" },
          { status: 400 },
        );
      }
      updates.content = (b.content as string).trim();
    }

    if (b.platforms !== undefined) {
      if (!Array.isArray(b.platforms) || b.platforms.length === 0) {
        return NextResponse.json(
          { error: "Field 'platforms' must be a non-empty array" },
          { status: 400 },
        );
      }
      const upperPlatforms = (b.platforms as string[]).map((p) =>
        p.toUpperCase(),
      );
      for (const p of upperPlatforms) {
        if (!VALID_PLATFORMS.includes(p as Platform)) {
          return NextResponse.json(
            { error: `Invalid platform: ${p}` },
            { status: 400 },
          );
        }
      }
      updates.platforms = upperPlatforms as Platform[];
    }

    if (b.platformVariants !== undefined) {
      updates.platformVariants = b.platformVariants as Prisma.InputJsonValue;
    }

    if (b.status !== undefined) {
      const upper = (b.status as string).toUpperCase();
      if (!VALID_STATUSES.includes(upper as PostStatus)) {
        return NextResponse.json(
          { error: `Invalid status: ${b.status}. Must be one of: ${VALID_STATUSES.join(", ")}` },
          { status: 400 },
        );
      }
      updates.status = upper as PostStatus;
    }

    if (b.scheduledAt !== undefined) {
      updates.scheduledAt = b.scheduledAt ? new Date(b.scheduledAt as string) : null;
    }

    if (b.alignmentScore !== undefined) {
      updates.alignmentScore =
        b.alignmentScore === null ? null : Number(b.alignmentScore);
    }

    const post = await prisma.post.update({
      where: { id },
      data: updates,
    });

    return NextResponse.json(post);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      const err = error as Prisma.PrismaClientKnownRequestError;
      return NextResponse.json(
        { error: `Database error: ${err.message}` },
        { status: 400 },
      );
    }
    console.error("PUT /api/posts/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// DELETE /api/posts/[id] — delete a post
export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const { id } = await context.params;

    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    await prisma.post.delete({ where: { id } });

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      const err = error as Prisma.PrismaClientKnownRequestError;
      return NextResponse.json(
        { error: `Database error: ${err.message}` },
        { status: 400 },
      );
    }
    console.error("DELETE /api/posts/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
