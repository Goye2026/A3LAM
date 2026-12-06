import { NextResponse } from "next/server";
import { requirePermission, adminErrorResponse } from "@/lib/admin/http";
import { listAdminProfileOwners } from "@/lib/user/profileRepository";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const unauthorized = await requirePermission(request, "profiles.moderate");
  if (unauthorized) return unauthorized;
  try {
    return NextResponse.json({ owners: await listAdminProfileOwners() });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
