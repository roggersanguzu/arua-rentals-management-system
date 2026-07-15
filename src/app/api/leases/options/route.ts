import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { connectDatabase } from "@/lib/db";
import { Tenant, Unit } from "@/models";

export async function GET() {
  const session = await requireApiSession([
    "super_admin",
    "admin",
    "property_manager",
  ]);
  if (isApiError(session)) return session;
  await connectDatabase();
  const [candidateUnits, tenants] = await Promise.all([
    Unit.find({})
      .populate({ path: "property", match: { status: "active" } })
      .sort({ unitNumber: 1 })
      .lean(),
    Tenant.find({
      status: { $in: ["active", "applicant"] },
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
      dateAware: true,
    },
  });
}
