import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Confirm password is required"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const onboardingSchema = z.object({
  objective: z.string().min(5, "Objective must be at least 5 characters"),
  focusAreas: z.array(z.string()).min(1, "Select at least 1 focus area"),
  goals: z.array(
    z.object({
      title: z.string().min(2, "Goal title is required"),
      description: z.string().optional(),
      category: z.string(),
      targetValue: z.number().optional(),
      unit: z.string().optional(),
    })
  ).min(1, "Add at least 1 goal"),
  tasks: z.array(
    z.object({
      title: z.string().min(2, "Task title is required"),
      description: z.string().optional(),
      category: z.string(),
      target: z.number().min(0.1, "Target must be greater than 0"),
      unit: z.string().min(1, "Unit is required"),
      minTarget: z.number().min(0.01, "Minimum target must be greater than 0"),
    })
  ).min(1, "Add at least 1 daily task"),
});

export const goalSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  targetValue: z.number().optional().nullable(),
  currentValue: z.number().default(0),
  unit: z.string().optional().nullable(),
});

export const taskSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  target: z.number().min(0.1, "Target must be greater than 0"),
  unit: z.string().min(1, "Unit is required"),
  minTarget: z.number().min(0.01, "Minimum target must be greater than 0"),
  isActive: z.boolean().default(true),
});

export const checkInSchema = z.object({
  dayNumber: z.number().min(1).max(120),
  mood: z.number().min(1).max(5),
  energy: z.number().min(1).max(5),
  focus: z.number().min(1).max(5),
  stress: z.number().min(1).max(5),
  notes: z.string().optional().nullable(),
});

export const weeklyReviewSchema = z.object({
  weekNumber: z.number().min(1).max(17),
  whatWentWell: z.string().min(3, "Please write what went well"),
  whatWentWrong: z.string().min(3, "Please write what went wrong"),
  improvements: z.string().min(3, "Please write your improvement plan"),
});

export const metricSchema = z.object({
  title: z.string().min(2, "Metric title is required"),
  category: z.string().default("General"),
  unit: z.string().min(1, "Unit is required"),
  beforeValue: z.number(),
  currentValue: z.number(),
});

export const metricLogSchema = z.object({
  metricId: z.string(),
  dayNumber: z.number().min(1).max(120),
  value: z.number(),
  notes: z.string().optional(),
});

