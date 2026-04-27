import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma";
import { requireAuth } from "@/lib/auth-guard";

// POST /api/calendar — create a new calendar event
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

    const b = body as Record<string, unknown>;

    if (!b.title || typeof b.title !== "string" || !(b.title as string).trim()) {
      return NextResponse.json(
        { error: "Field 'title' is required" },
        { status: 400 },
      );
    }

    if (!b.startTime || typeof b.startTime !== "string") {
      return NextResponse.json(
        { error: "Field 'startTime' is required (ISO 8601 string)" },
        { status: 400 },
      );
    }

    const startTime = new Date(b.startTime as string);
    if (isNaN(startTime.getTime())) {
      return NextResponse.json(
        { error: "Invalid 'startTime' date format" },
        { status: 400 },
      );
    }

    let endTime: Date | null = null;
    if (b.endTime) {
      endTime = new Date(b.endTime as string);
      if (isNaN(endTime.getTime())) {
        return NextResponse.json(
          { error: "Invalid 'endTime' date format" },
          { status: 400 },
        );
      }
    }

    const userId = session.user!.id!;
    const organisationId = b.organisationId as string | undefined;

    if (!organisationId) {
      return NextResponse.json(
        { error: "Field 'organisationId' is required" },
        { status: 400 },
      );
    }

    // Validate postId exists if provided
    if (b.postId) {
      const post = await prisma.post.findUnique({
        where: { id: b.postId as string },
      });
      if (!post) {
        return NextResponse.json(
          { error: `Post with id '${b.postId}' not found` },
          { status: 400 },
        );
      }
    }

    const event = await prisma.calendarEvent.create({
      data: {
        title: (b.title as string).trim(),
        description: (b.description as string | undefined)?.trim() ?? null,
        startTime,
        endTime,
        allDay: b.allDay === true,
        userId,
        organisationId,
        postId: (b.postId as string) ?? null,
      },
    });

    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      const err = error as Prisma.PrismaClientKnownRequestError;
      if (err.code === "P2002") {
        return NextResponse.json(
          { error: "A calendar event is already linked to this post" },
          { status: 409 },
        );
      }
      return NextResponse.json(
        { error: `Database error: ${err.message}` },
        { status: 400 },
      );
    }
    console.error("POST /api/calendar error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// GET /api/calendar — list calendar events with optional filters
export async function GET(request: NextRequest) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const { searchParams } = new URL(request.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const organisationId = searchParams.get("organisationId");

    if (!organisationId) {
      return NextResponse.json(
        { error: "Query parameter 'organisationId' is required" },
        { status: 400 },
      );
    }

    const where: Prisma.CalendarEventWhereInput = { organisationId };

    if (from || to) {
      where.startTime = {};
      if (from) {
        const fromDate = new Date(from);
        if (isNaN(fromDate.getTime())) {
          return NextResponse.json(
            { error: "Invalid 'from' date format" },
            { status: 400 },
          );
        }
        where.startTime.gte = fromDate;
      }
      if (to) {
        const toDate = new Date(to);
        if (isNaN(toDate.getTime())) {
          return NextResponse.json(
            { error: "Invalid 'to' date format" },
            { status: 400 },
          );
        }
        where.startTime.lte = toDate;
      }
    }

    const events = await prisma.calendarEvent.findMany({
      where,
      orderBy: { startTime: "asc" },
      include: {
        post: { select: { id: true, title: true, status: true, platforms: true } },
        user: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json(events);
  } catch (error) {
    console.error("GET /api/calendar error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
