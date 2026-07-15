import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { connectDatabase } from "@/lib/db";
import { Lease, Tenant, Unit } from "@/models";

export async function GET() {
  const session = await requireApiSession([
    "super_admin",
    "admin",
    "property_manager",
  ]);
  if (isApiError(session)) return session;
  await connectDatabase();
  const committed = await Lease.find({
    status: { $in: ["draft", "active", "renewed"] },
  })
    .select("unit tenant")
    .lean();
  const leasedUnits = committed.map((lease) => lease.unit),
    leasedTenants = committed.map((lease) => lease.tenant);
  const [candidateUnits, tenants] = await Promise.all([
    Unit.find({ status: "vacant", _id: { $nin: leasedUnits } })
      .populate({ path: "property", match: { status: "active" } })
      .sort({ unitNumber: 1 })
      .lean(),
    Tenant.find({
      status: { $in: ["active", "applicant"] },
      _id: { $nin: leasedTenants },
    })
      .populate("user unit")
      .sort({ createdAt: -1 })
      .lean(),
  ]);
  const units = candidateUnits.filter((unit) => unit.property);
  const propertyMap = new Map<string, unknown>();
  for (const unit of units) {
    const property = unit.property as { _id?: unknown };
    if (property?._id) propertyMap.set(String(property._id), property);
  }
  return NextResponse.json({
    data: { properties: [...propertyMap.values()], units, tenants },
    meta: {
      eligibleProperties: propertyMap.size,
      eligibleUnits: units.length,
      eligibleTenants: tenants.length,
    },
  });
}
