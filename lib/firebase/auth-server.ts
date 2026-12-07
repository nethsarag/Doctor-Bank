// Replaces getServerSession(authOptions). Call at the top of every API route.
import "server-only";
import type { DocumentReference } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "./admin";
import type { UserDoc } from "@/types/firestore";

export class AuthError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export type AuthedUser = { uid: string; ref: DocumentReference; user: UserDoc };

// Verifies the Bearer ID token, creates the user doc on first login, blocks suspended users.
export async function requireUser(req: Request): Promise<AuthedUser> {
  const header = req.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) throw new AuthError(401, "Please log in to continue.");

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(token);
  } catch {
    throw new AuthError(401, "Your session expired. Please log in again.");
  }

  const ref = adminDb.collection("users").doc(decoded.uid);
  const snap = await ref.get();
  let user: UserDoc;
  if (snap.exists) {
    user = snap.data() as UserDoc;
  } else {
    user = {
      email: decoded.email ?? null,
      name: decoded.name ?? null,
      image: decoded.picture ?? null,
      plan: "FREE",
      planStatus: "NONE",
      planRenewsAt: null,
      payhereSubscriptionId: null,
      role: "USER",
      suspended: false,
      chatsStarted: 0,
      createdAt: new Date(),
    };
    await ref.set(user);
  }

  if (user.suspended) throw new AuthError(403, "Your account has been suspended. Please contact support.");
  return { uid: decoded.uid, ref, user };
}

export async function requireAdmin(req: Request): Promise<AuthedUser> {
  const authed = await requireUser(req);
  if (authed.user.role !== "ADMIN") throw new AuthError(403, "Admins only.");
  return authed;
}

// Usage in a route:
//   try { const { uid, user } = await requireUser(req); ... }
//   catch (e) { if (e instanceof AuthError) return NextResponse.json({ text: e.message }, { status: e.status }); throw e; }
