import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { connectDatabase } from "@/lib/db";
import { Lease, Notification, Payment } from "@/models";
import { notifyUser } from "@/services/notification-service";
async function generateReminders() {
  await connectDatabase();
  const now = new Date(),
    period = now.toISOString().slice(0, 7);
  const leases = await Lease.find({ status: "active" })
    .populate({ path: "tenant", populate: { path: "user" } })
    .lean();
  let rentCreated = 0,
    leaseCreated = 0;
  for (const lease of leases) {
    const tenant = lease.tenant as unknown as {
      _id: unknown;
      user?: { _id: unknown };
    };
    if (!tenant?.user) continue;
    const userId = String(tenant.user._id);
    const paid = await Payment.exists({
      lease: lease._id,
      periodMonth: period,
      status: "completed",
    });
    if (!paid) {
      const key = `rent-${period}-${lease._id}`;
      if (!(await Notification.exists({ "metadata.key": key }))) {
        await notifyUser({
          userId,
          title: "Rent reminder",
          message: `Rent for ${period} is outstanding. Please make payment or contact management if you need assistance.`,
          type: "rent_reminder",
          channels: ["in_app", "email"],
          metadata: { key, leaseId: lease._id },
        });
        rentCreated++;
      }
    }
    const days = Math.ceil(
      (new Date(lease.endDate).getTime() - now.getTime()) / 864e5,
    );
    const bucket =
      days <= 7
        ? 7
        : days <= 30
          ? 30
          : days <= 60
            ? 60
            : days <= 90
              ? 90
              : null;
    if (bucket && days >= 0) {
      const key = `lease-${bucket}-${lease._id}`;
      if (!(await Notification.exists({ "metadata.key": key }))) {
        await notifyUser({
          userId,
          title: "Lease expiry notice",
          message: `Your current lease expires in ${days} day${days === 1 ? "" : "s"}. Contact management to discuss renewal.`,
          type: "lease_expiry",
          channels: ["in_app", "email"],
          metadata: { key, leaseId: lease._id, days },
        });
        leaseCreated++;
      }
    }
  }
  return { rentCreated, leaseCreated, period, processed: leases.length };
}
export async function POST() {
  const session = await requireApiSession([
    "super_admin",
    "admin",
    "property_manager",
  ]);
  if (isApiError(session)) return session;
  return NextResponse.json({ data: await generateReminders() });
}
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json(
      { message: "Invalid scheduler credentials." },
      { status: 401 },
    );
  return NextResponse.json({ data: await generateReminders() });
}
