"use server";

import { prisma } from "@/lib/prisma";
import { getSession, hashPassword, verifyPassword } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateProfileAction(name: string) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  if (!name || name.trim().length < 2) {
    return { error: "Name must be at least 2 characters" };
  }

  await prisma.user.update({
    where: { id: session.userId },
    data: { name: name.trim() },
  });

  revalidatePath("/", "layout");
  return { success: true };
}

export async function updatePasswordAction(
  currentPassword: string,
  newPassword: string
) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  if (!newPassword || newPassword.length < 6) {
    return { error: "New password must be at least 6 characters" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
  });

  if (!user) return { error: "User not found" };

  const isValid = await verifyPassword(currentPassword, user.passwordHash);
  if (!isValid) {
    return { error: "Current password is incorrect" };
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return { success: true };
}

export async function updateSettingsAction(data: {
  theme?: string;
  coachingStyle?: string;
  notificationsEnabled?: boolean;
}) {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");

  await prisma.userSettings.upsert({
    where: { userId: session.userId },
    update: {
      theme: data.theme !== undefined ? data.theme : undefined,
      coachingStyle: data.coachingStyle !== undefined ? data.coachingStyle : undefined,
      notificationsEnabled:
        data.notificationsEnabled !== undefined ? data.notificationsEnabled : undefined,
    },
    create: {
      userId: session.userId,
      theme: data.theme || "dark",
      coachingStyle: data.coachingStyle || "normal",
      notificationsEnabled:
        data.notificationsEnabled !== undefined ? data.notificationsEnabled : true,
    },
  });

  revalidatePath("/", "layout");
  return { success: true };
}

