import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { SESSION_COOKIE } from "@/lib/session";
import { loginSchema } from "@/lib/validators";
import { validateDemoCredentials } from "@/server/auth";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid login details." }, { status: 400 });
  }

  const user = await validateDemoCredentials(parsed.data.email, parsed.data.password);

  if (!user) {
    return NextResponse.json({ error: "Demo login not recognised." }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, user.email, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/"
  });

  return NextResponse.json({ ok: true });
}
