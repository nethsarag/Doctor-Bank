// Firestore data model (replaces prisma/schema.prisma).
//
//   users/{uid}
//   users/{uid}/applications/{appId}
//   users/{uid}/applications/{appId}/messages/{messageId}
//   payments/{paymentId}
//   adminLogs/{logId}
//
// Chat messages live in a subcollection (not an array on the application) so a long chat
// never hits Firestore's 1 MB document limit. The blank PDF is NOT stored on the server (Cloud
// Storage needs a paid plan): the browser keeps it in IndexedDB and sends it with each chat turn.

type Ts = Date | { toDate(): Date };

export type UserDoc = {
  email: string | null;
  name: string | null;
  image: string | null;
  plan: "FREE" | "PRO";
  planStatus: "NONE" | "ACTIVE" | "CANCELLED" | "PAST_DUE";
  planRenewsAt: Ts | null;
  payhereSubscriptionId: string | null;
  role: "USER" | "ADMIN";
  suspended: boolean;
  chatsStarted: number;
  createdAt: Ts;
};

export type ApplicationDoc = {
  pdfName: string;
  data: Record<string, string | number | boolean | null>; // extracted form answers
  messageCount: number; // user messages so far (drives the Free 10-message limit)
  createdAt: Ts;
  updatedAt: Ts;
};

export type MessageDoc = {
  role: "user" | "model";
  text: string;
  createdAt: Ts;
};

export type PaymentDoc = {
  userId: string;
  amount: number;
  currency: string;
  status: "PENDING" | "SUCCESS" | "FAILED";
  payherePaymentId: string | null;
  createdAt: Ts;
  updatedAt: Ts;
};

export type AdminLogDoc = {
  adminEmail: string;
  action: string;
  targetUserId: string | null;
  targetEmail: string | null;
  details: Record<string, unknown> | null;
  createdAt: Ts;
};
