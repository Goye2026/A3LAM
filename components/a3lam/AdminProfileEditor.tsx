"use client";

import { useState } from "react";
import type { Category } from "@/lib/domain/a3lam";
import type { FoundationMessages } from "@/lib/i18n/messages";
import type { ProfileRecord } from "@/lib/user/profileRepository";
import { ProfileEditor } from "@/components/a3lam/ProfileEditor";

type Owner = { id: string; name: string; email: string };

export function AdminProfileEditor({ profile, categories, copy, owners = [] }: { profile: ProfileRecord | null; categories: Category[]; copy: FoundationMessages; owners?: Owner[] }) {
  const [ownerId, setOwnerId] = useState(owners[0]?.id ?? profile?.profile.userId ?? "");
  return <div>
    {!profile ? <section className="admin-panel" aria-labelledby="profile-owner-title"><h2 id="profile-owner-title">مالك الملف</h2><p className="section-help">يجب ربط الملف بحساب مستخدم موجود؛ لا ينشئ النظام حسابات تلقائية.</p><label><span>الحساب المالك</span><select className="admin-input" value={ownerId} onChange={(event) => setOwnerId(event.target.value)} required><option value="">اختر حسابًا</option>{owners.map((owner) => <option value={owner.id} key={owner.id}>{owner.name} — {owner.email}</option>)}</select></label></section> : null}
    <ProfileEditor profile={profile} categories={categories} copy={copy} adminMode ownerId={profile?.profile.userId ?? ownerId} saveUrl={profile ? `/api/admin/profiles/${encodeURIComponent(profile.profile.id)}` : "/api/admin/profiles"} />
  </div>;
}
