import type { Metadata } from "next";
import Link from "next/link";
import type { Category } from "@/lib/domain/a3lam";
import { AdminProfileEditor } from "@/components/a3lam/AdminProfileEditor";
import { adminRepository } from "@/lib/data/adminRepository";
import { getAdminProfile } from "@/lib/user/profileRepository";
import { defaultLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getAdminPageAccess } from "@/lib/admin/pageAuth";

export const metadata: Metadata = { title: "تحرير الملف المهني | A3LAM", robots: { index: false, follow: false } };
type Props = { params: Promise<{ id: string }> };

export default async function EditAdminProfilePage({ params }: Props) {
  const copy = getMessages(defaultLocale);
  const access = await getAdminPageAccess("profiles.moderate");
  const { id } = await params;
  if (!access.allowed) return <div className="admin-route"><p className="admin-alert" role="alert">{access.dependencyUnavailable ? copy.adminRequiresSchema : copy.adminUnauthorized}</p></div>;
  let profile = null;
  let categories: Category[] = [];
  try { [profile, categories] = await Promise.all([getAdminProfile(id), adminRepository.listCategoryOptions()]); } catch { return <div className="admin-route"><p className="admin-alert" role="alert">{copy.adminDatabaseError}</p></div>; }
  if (!profile) return <div className="admin-route"><p className="admin-alert" role="alert">الملف غير موجود</p></div>;
  return <div className="admin-route"><header className="admin-route-heading"><div><Link className="admin-back-link" href={`/admin/profiles/${encodeURIComponent(id)}`}>العودة إلى المراجعة</Link><p className="eyebrow">إدارة الملفات المهنية</p><h1>تحرير {profile.profile.nameArabic}</h1></div></header><AdminProfileEditor profile={profile} categories={categories} copy={copy} /></div>;
}
