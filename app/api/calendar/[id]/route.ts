import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma";
import { requireAuth } from "@/lib/auth-guard";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/calendar/[id] — get a single calendar event
export async function GET(request: NextRequest, context: RouteContext) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const { id } = await context.params;

    const event = await prisma.calendarEvent.findUnique({
      where: { id },
      include: {
        post: { select: { id: true, title: true, status: true, platforms: true } },
        user: { select: { id: true, name: true } },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Calendar event not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error("GET /api/calendar/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// PUT /api/calendar/[id] — update a calendar event
export async function PUT(request: NextRequest, context: RouteContext) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const { id } = await context.params;

    const existing = await prisma.calendarEvent.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Calendar event not found" },
        { status: 404 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Request body must be a JSON object" },
        { status: 400 },
      );
    }

    const b = body as Record<string, unknown>;
    const updates: Prisma.CalendarEventUpdateInput = {};

    if (b.title !== undefined) {
      if (typeof b.title !== "string" || !b.title.trim()) {
        return NextResponse.json(
          { error: "Field 'title' must be a non-empty string" },
          { status: 400 },
        );
      }
      updates.title = b.title.trim();
    }

    if (b.description !== undefined) {
      updates.description =
        b.description === null ? null : String(b.description).trim();
    }

    if (b.startTime !== undefined) {
      const startTime = new Date(b.startTime as string);
      if (isNaN(startTime.getTime())) {
        return NextResponse.json(
          { error: "Invalid 'startTime' date format" },
          { status: 400 },
        );
      }
      updates.startTime = startTime;
    }

    if (b.endTime !== undefined) {
      if (b.endTime === null) {
        updates.endTime = null;
      } else {
        const endTime = new Date(b.endTime as string);
        if (isNaN(endTime.getTime())) {
          return NextResponse.json(
            { error: "Invalid 'endTime' date format" },
            { status: 400 },
          );
        }
        updates.endTime = endTime;
      }
    }

    if (b.allDay !== undefined) {
      updates.allDay = b.allDay === true;
    }

    if (b.postId !== undefined) {
      if (b.postId === null) {
        updates.post = { disconnect: true };
      } else {
        const post = await prisma.post.findUnique({
          where: { id: b.postId as string },
        });
        if (!post) {
          return NextResponse.json(
            { error: `Post with id '${b.postId}' not found` },
            { status: 400 },
          );
        }
        updates.post = { connect: { id: b.postId as string } };
      }
    }

    const event = await prisma.calendarEvent.update({
      where: { id },
      data: updates,
    });

    return NextResponse.json(event);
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
    console.error("PUT /api/calendar/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// DELETE /api/calendar/[id] — delete a calendar event
export async function DELETE(request: NextRequest, context: RouteContext) {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const { id } = await context.params;

    const existing = await prisma.calendarEvent.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Calendar event not found" },
        { status: 404 },
      );
    }

    await prisma.calendarEvent.delete({ where: { id } });

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      const err = error as Prisma.PrismaClientKnownRequestError;
      return NextResponse.json(
        { error: `Database error: ${err.message}` },
        { status: 400 },
      );
    }
    console.error("DELETE /api/calendar/[id] error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
