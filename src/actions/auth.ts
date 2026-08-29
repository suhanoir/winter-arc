"use server";

import { prisma } from "@/lib/prisma";
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  setSessionCookie,
  removeSessionCookie,
  getSession,
} from "@/lib/auth";
import { loginSchema, registerSchema } from "@/lib/validations";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function loginAction(prevState: any, formData: FormData) {
  const rawEmail = formData.get("email") as string;
  const rawPassword = formData.get("password") as string;

  const result = loginSchema.safeParse({ email: rawEmail, password: rawPassword });
  if (!result.success) {
    return { error: result.error.errors[0]?.message || "Invalid input" };
  }

  const { email, password } = result.data;

  try {
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      return { error: "Invalid email or password" };
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      return { error: "Invalid email or password" };
    }

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    await setSessionCookie(token);
  } catch (error) {
    console.error("Login error:", error);
    return { error: "An unexpected error occurred during login." };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function registerAction(prevState: any, formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  const result = registerSchema.safeParse({ name, email, password, confirmPassword });
  if (!result.success) {
    return { error: result.error.errors[0]?.message || "Validation error" };
  }

  try {
    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (existing) {
      return { error: "An account with this email already exists" };
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        settings: {
          create: {
            theme: "dark",
            coachingStyle: "normal",
            notificationsEnabled: true,
          },
        },
      },
    });

    const token = await createSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
    });

    await setSessionCookie(token);
  } catch (error) {
    console.error("Registration error:", error);
    return { error: "An error occurred while creating your account." };
  }

  revalidatePath("/", "layout");
  redirect("/onboarding");
}

export async function logoutAction() {
  await removeSessionCookie();
  redirect("/login");
}

export async function quickDemoLogin() {
  try {
    // Check if demo user exists
    let demoUser = await prisma.user.findUnique({
      where: { email: "demo@winterarc.com" },
    });

    if (!demoUser) {
      const passwordHash = await hashPassword("password123");
      demoUser = await prisma.user.create({
        data: {
          name: "Alex Cyber",
          email: "demo@winterarc.com",
          passwordHash,
          settings: {
            create: {
              theme: "dark",
              coachingStyle: "direct",
              notificationsEnabled: true,
            },
          },
        },
      });
    }

    const token = await createSessionToken({
      userId: demoUser.id,
      email: demoUser.email,
      name: demoUser.name,
    });

    await setSessionCookie(token);
  } catch (error) {
    console.error("Demo login error:", error);
    return { error: "Failed to login as demo user" };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

