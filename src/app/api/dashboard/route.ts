import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { connectDatabase } from "@/lib/db";
import {
  Document,
  Lease,
  MaintenanceRequest,
  Notification,
  Payment,
  Property,
  ReportedIssue,
  Tenant,
  Unit,
} from "@/models";

export async function GET() {
  try {
    const session = await requireApiSession();
    if (isApiError(session)) return session;
    await connectDatabase();
    const dashboard =
      session.role === "tenant"
        ? await tenantDashboard(session.userId)
        : await adminDashboard(session.userId);
    return NextResponse.json({
      data: {
        ...dashboard,
        viewer: {
          name: session.name,
          email: session.email,
          role: session.role,
        },
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        message:
          error instanceof Error ? error.message : "Dashboard unavailable.",
      },
      { status: 503 },
    );
  }
}
async function adminDashboard(userId: string) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  const in30 = new Date(now.getTime() + 30 * 864e5),
    in60 = new Date(now.getTime() + 60 * 864e5),
    in90 = new Date(now.getTime() + 90 * 864e5);
  const [
    properties,
    units,
    occupied,
    tenants,
    openMaintenance,
    revenue,
    exp30,
    exp60,
    exp90,
    maintenanceByStatus,
    recentPayments,
    unreadNotifications,
  ] = await Promise.all([
    Property.countDocuments({ status: "active" }),
    Unit.countDocuments(),
    Unit.countDocuments({ status: "occupied" }),
    Tenant.countDocuments({ status: "active" }),
    MaintenanceRequest.countDocuments({ status: { $ne: "completed" } }),
    Payment.aggregate([
      { $match: { status: "completed", paidAt: { $gte: start } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Lease.countDocuments({
      status: "active",
      endDate: { $gte: now, $lte: in30 },
    }),
    Lease.countDocuments({
      status: "active",
      endDate: { $gt: in30, $lte: in60 },
    }),
    Lease.countDocuments({
      status: "active",
      endDate: { $gt: in60, $lte: in90 },
    }),
    MaintenanceRequest.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Payment.find({ status: "completed" })
      .sort({ paidAt: -1 })
      .limit(5)
      .populate("tenant")
      .lean(),
    Notification.countDocuments({ user: userId, readAt: { $exists: false } }),
  ]);
  return {
    properties,
    units,
    occupied,
    vacant: Math.max(units - occupied, 0),
    occupancyRate: units ? Number(((occupied / units) * 100).toFixed(1)) : 0,
    tenants,
    openMaintenance,
    monthlyRevenue: revenue[0]?.total || 0,
    leaseExpiries: { days30: exp30, days60: exp60, days90: exp90 },
    maintenanceByStatus,
    recentPayments,
    unreadNotifications,
  };
}
async function tenantDashboard(userId: string) {
  const tenant = await Tenant.findOne({ user: userId }).populate("unit").lean();
  if (!tenant) return { profileMissing: true };
  const now = new Date(),
    in90 = new Date(now.getTime() + 90 * 864e5);
  const [
    lease,
    payments,
    requests,
    notifications,
    unreadNotifications,
    openIssues,
    expiringDocuments,
  ] = await Promise.all([
    Lease.findOne({
      tenant: tenant._id,
      status: { $in: ["active", "draft", "renewed"] },
    })
      .sort({ createdAt: -1 })
      .populate("property unit")
      .lean(),
    Payment.find({ tenant: tenant._id }).sort({ paidAt: -1 }).limit(6).lean(),
    MaintenanceRequest.find({ tenant: tenant._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Notification.find({ user: userId }).sort({ createdAt: -1 }).limit(6).lean(),
    Notification.countDocuments({ user: userId, readAt: { $exists: false } }),
    ReportedIssue.countDocuments({
      tenant: tenant._id,
      status: { $nin: ["resolved", "closed"] },
    }),
    Document.countDocuments({
      ownerId: tenant._id,
      visibility: { $in: ["tenant", "both"] },
      expiresAt: { $gte: now, $lte: in90 },
    }),
  ]);
  return {
    tenant,
    lease,
    payments,
    requests,
    notifications,
    unreadNotifications,
    openIssues,
    expiringDocuments,
  };
}
