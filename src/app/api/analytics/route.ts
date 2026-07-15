import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { connectDatabase } from "@/lib/db";
import { Lease, Payment, Unit } from "@/models";
export async function GET() {
  const session = await requireApiSession([
    "super_admin",
    "admin",
    "property_manager",
  ]);
  if (isApiError(session)) return session;
  await connectDatabase();
  const now = new Date();
  const months = Array.from({ length: 12 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 11 + index, 1);
    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
      label: date.toLocaleString("en", { month: "short" }),
    };
  });
  const start = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const [revenue, statuses, expiries] = await Promise.all([
    Payment.aggregate([
      { $match: { status: "completed", paidAt: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Unit.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Lease.aggregate([
      { $match: { status: "active", endDate: { $gte: now } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$endDate" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 12 },
    ]),
  ]);
  return NextResponse.json({
    data: {
      revenue: months.map((m) => ({
        ...m,
        ...revenue.find((r) => r._id === m.key),
      })),
      unitStatuses: statuses,
      leaseExpiryForecast: expiries,
    },
  });
}
