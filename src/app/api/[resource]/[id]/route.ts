import { NextResponse } from "next/server";
import { isApiError, requireApiSession } from "@/lib/api-auth";
import { errorResponse } from "@/lib/route-handler";
import {
  deleteResource,
  getResource,
  hasResource,
  updateResource,
} from "@/services/resource-service";

type Context = { params: Promise<{ resource: string; id: string }> };
export async function GET(_request: Request, { params }: Context) {
  try {
    const { resource, id } = await params;
    if (!hasResource(resource))
      return NextResponse.json(
        { message: "Unknown resource." },
        { status: 404 },
      );
    const session = await requireApiSession();
    if (isApiError(session)) return session;
    return NextResponse.json({
      data: await getResource(resource, id, session),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
export async function PATCH(request: Request, { params }: Context) {
  try {
    const { resource, id } = await params;
    if (!hasResource(resource))
      return NextResponse.json(
        { message: "Unknown resource." },
        { status: 404 },
      );
    const session = await requireApiSession();
    if (isApiError(session)) return session;
    return NextResponse.json({
      data: await updateResource(
        resource,
        id,
        session,
        await request.json(),
        request,
      ),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
export async function DELETE(request: Request, { params }: Context) {
  try {
    const { resource, id } = await params;
    if (!hasResource(resource))
      return NextResponse.json(
        { message: "Unknown resource." },
        { status: 404 },
      );
    const session = await requireApiSession();
    if (isApiError(session)) return session;
    return NextResponse.json(
      await deleteResource(resource, id, session, request),
    );
  } catch (error) {
    return errorResponse(error);
  }
}
