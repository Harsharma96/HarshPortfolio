import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_AUTH_TOKEN, ADMIN_PASSWORD, isAdminAuthenticated } from "@/lib/adminAuth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json(
        { success: false, message: "Password is required" },
        { status: 400 }
      );
    }

    if (password === ADMIN_PASSWORD) {
      // Set secure HTTP-only cookie
      const cookieStore = await cookies();
      cookieStore.set("admin_session", ADMIN_AUTH_TOKEN, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });

      return NextResponse.json({
        success: true,
        token: ADMIN_AUTH_TOKEN,
        message: "Authenticated successfully",
      });
    }

    return NextResponse.json(
      { success: false, message: "Access Denied: Invalid Security Key" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { success: false, message: "Authentication failed" },
      { status: 500 }
    );
  }
}

export async function GET() {
  if (await isAdminAuthenticated()) {
    return NextResponse.json({ authenticated: true, token: ADMIN_AUTH_TOKEN });
  }

  return NextResponse.json({ authenticated: false }, { status: 401 });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("admin_session");
  return NextResponse.json({ success: true, message: "Logged out successfully" });
}
