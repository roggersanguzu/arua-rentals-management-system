import { NextResponse } from "next/server";
import { connectDatabase, databaseState } from "@/lib/db";
export async function GET() {
  try {
    await connectDatabase();
    return NextResponse.json({
      status: "ok",
      database: databaseState() === 1 ? "connected" : "connecting",
      cloudinaryConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
      mailConfigured: Boolean(
        process.env.SMTP_HOST || process.env.RESEND_API_KEY,
      ),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "degraded",
        database: "disconnected",
        message: error instanceof Error ? error.message : "Database error",
      },
      { status: 503 },
    );
  }
}
