import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

/**
 * Get the authenticated session or return a 401 response.
 * Usage in route handlers:
 *   const session = await requireAuth();
 *   if (session instanceof NextResponse) return session;
 *   // session.user.id is available
 */
export async function requireAuth() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}
