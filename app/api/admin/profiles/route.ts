import { NextResponse } from "next/server";
import { requirePermission, requirePermissionPrincipal, adminErrorResponse } from "@/lib/admin/http";
import { getProfileForUser, listAdminProfiles, saveAdminProfile } from "@/lib/user/profileRepository";
import type { ProfileStatus } from "@/lib/domain/a3lam";
import { parseProfileInput, validateProfileForPublication } from "@/lib/user/profileValidation";
import { isSameOriginMutation } from "@/lib/user/requestSecurity";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const unauthorized = await requirePermission(request, "profiles.read");
  if (unauthorized) return unauthorized;
  try {
    const statusValue = new URL(request.url).searchParams.get("status");
    const status = statusValue && ["draft", "pending_review", "published", "archived"].includes(statusValue) ? statusValue as ProfileStatus : undefined;
    const profiles = await listAdminProfiles(status);
    return NextResponse.json({ profiles });
  } catch (error) {
    return adminErrorResponse(error);
  }
}

export async function POST(request: Request) {
  if (!isSameOriginMutation(request)) return NextResponse.json({ message: "The submitted value is invalid." }, { status: 400 });
  const gate = await requirePermissionPrincipal(request, "profiles.moderate");
  if (gate.response) return gate.response;
  try {
    const body = await request.json() as { userId?: unknown; action?: unknown; profile?: unknown };
    if (typeof body.userId !== "string" || !body.userId.trim()) return NextResponse.json({ message: "يجب اختيار مالك الحساب" }, { status: 400 });
    if (await getProfileForUser(body.userId)) return NextResponse.json({ message: "هذا الحساب يملك ملفًا مهنيًا بالفعل" }, { status: 409 });
    const input = parseProfileInput(body.profile);
    const action = body.action === "submit" ? "pending_review" : "draft";
    const issues = action === "pending_review" ? validateProfileForPublication(input) : [];
    if (issues.length > 0) return NextResponse.json({ message: "لا يمكن إرسال الملف للمراجعة", issues }, { status: 422 });
    const profile = await saveAdminProfile(body.userId, input, action, gate.principal.id);
    return NextResponse.json({ profile }, { status: 201 });
  } catch (error) {
    return adminErrorResponse(error);
  }
}
