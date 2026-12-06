import type { Metadata } from "next";
import Link from "next/link";
import type { Category } from "@/lib/domain/a3lam";
import { AdminProfileEditor } from "@/components/a3lam/AdminProfileEditor";
import { adminRepository } from "@/lib/data/adminRepository";
import { listAdminProfileOwners } from "@/lib/user/profileRepository";
import { defaultLocale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getAdminPageAccess } from "@/lib/admin/pageAuth";

export const metadata: Metadata = { title: "إنشاء ملف مهني | A3LAM", robots: { index: false, follow: false } };

export default async function NewAdminProfilePage() {
  const copy = getMessages(defaultLocale);
  const access = await getAdminPageAccess("profiles.moderate");
  if (!access.allowed) return <div className="admin-route"><p className="admin-alert" role="alert">{access.dependencyUnavailable ? copy.adminRequiresSchema : copy.adminUnauthorized}</p></div>;
  let categories: Category[] = [];
  let owners: Array<{ id: string; name: string; email: string }> = [];
  try { [categories, owners] = await Promise.all([adminRepository.listCategoryOptions(), listAdminProfileOwners()]); } catch { return <div className="admin-route"><p className="admin-alert" role="alert">{copy.adminDatabaseError}</p></div>; }
  return <div className="admin-route"><header className="admin-route-heading"><div><Link className="admin-back-link" href="/admin/profiles">الملفات المهنية</Link><p className="eyebrow">إدارة الملفات المهنية</p><h1>إنشاء ملف مهني</h1></div></header>{owners.length === 0 ? <p className="admin-alert" role="alert">لا توجد حسابات مستخدمين متاحة للربط بملف جديد.</p> : <AdminProfileEditor profile={null} categories={categories} copy={copy} owners={owners} />}</div>;
}
