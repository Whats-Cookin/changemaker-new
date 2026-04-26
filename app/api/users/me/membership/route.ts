import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-guard";

// GET /api/users/me/membership — return the authenticated user's org membership
export async function GET() {
  const session = await requireAuth();
  if (session instanceof NextResponse) return session;

  try {
    const userId = session.user!.id!;

    // Find the first membership (user belongs to one org for now)
    const membership = await prisma.membership.findFirst({
      where: { userId },
      select: { id: true, role: true, organisationId: true },
    });

    if (!membership) {
      return NextResponse.json(
        { error: "No organisation membership found for this user" },
        { status: 404 },
      );
    }

    return NextResponse.json(membership);
  } catch (error) {
    console.error("GET /api/users/me/membership error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
