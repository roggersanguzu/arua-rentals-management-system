import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { connectDatabase } from "@/lib/db";
import { Notification } from "@/models/Notification";

export async function GET(request: Request) {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  await connectDatabase();
  const limit = Math.min(
    50,
    Math.max(5, Number(new URL(request.url).searchParams.get("limit") || 8)),
  );
  const filter = { user: session.userId };
  const [notifications, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).limit(limit).lean(),
    Notification.countDocuments({ ...filter, readAt: { $exists: false } }),
  ]);
  return NextResponse.json({
    data: notifications,
    meta: { unread, total: notifications.length },
  });
}

export async function PATCH(request: Request) {
  const session = await requireApiSession();
  if (isApiError(session)) return session;
  await connectDatabase();
  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    all?: boolean;
  };
  if (body.all)
    await Notification.updateMany(
      { user: session.userId, readAt: { $exists: false } },
      { $set: { readAt: new Date() } },
    );
  else if (body.id)
    await Notification.updateOne(
      { _id: body.id, user: session.userId },
      { $set: { readAt: new Date() } },
    );
  else
    return NextResponse.json(
      { message: "Choose a notification to update." },
      { status: 400 },
    );
  const unread = await Notification.countDocuments({
    user: session.userId,
    readAt: { $exists: false },
  });
  return NextResponse.json({ ok: true, unread });
}
