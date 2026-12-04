import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "./auth";

export function apiSuccess<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function apiError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    { success: false, error: message, details },
    { status }
  );
}

export function handleApiError(err: unknown) {
  if (err instanceof AuthError) {
    return apiError(err.message, err.status);
  }
  if (err instanceof ZodError) {
    return apiError(
      err.errors[0]?.message || "Validation failed",
      400,
      err.flatten()
    );
  }
  if (err instanceof Error) {
    // Handle Mongo duplicate key error
    const mongoErr = err as Error & { code?: number };
    if (mongoErr.code === 11000) {
      return apiError("A record with this unique value already exists.", 409);
    }
    return apiError(err.message, 400);
  }
  return apiError("An unexpected internal error occurred.", 500);
}
