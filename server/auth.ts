import { cookies } from "next/headers";

import { DEMO_USER_EMAIL, DEMO_USER_PASSWORD } from "@/lib/demo-user";
import { SESSION_COOKIE } from "@/lib/session";
import { prisma } from "@/server/db";

export async function validateDemoCredentials(email: string, password: string) {
  if (email !== DEMO_USER_EMAIL || password !== DEMO_USER_PASSWORD) {
    return null;
  }

  return prisma.user.findUnique({
    where: { email }
  });
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const email = cookieStore.get(SESSION_COOKIE)?.value;

  if (!email) {
    return null;
  }

  return prisma.user.findUnique({
    where: { email }
  });
}

export async function requireSessionUser() {
  const user = await getSessionUser();

  if (!user) {
    throw new Error("Unauthenticated");
  }

  return user;
}
