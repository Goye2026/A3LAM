import Link from "next/link";
import { PersonPortrait } from "@/components/a3lam/PersonPortrait";
import type { Category } from "@/lib/domain/a3lam";

export type ProfessionalHeroCopy = {
  publishedStatus: string;
  sourcesVerified: string;
  profileCategories: string;
};

type Props = {
  nameArabic: string;
  alternateName: string;
  imageUrl: string | null;
  professionalTitle: string;
  role: string;
  summary: string;
  city: string | null;
  country: string | null;
  categories: Category[];
  hasSource: boolean;
  copy: ProfessionalHeroCopy;
};

export function ProfessionalProfileHero({ nameArabic, alternateName, imageUrl, professionalTitle, role, summary, city, country, categories, hasSource, copy }: Props) {
  const location = [city, country].filter(Boolean).join("، ");
  return (
    <section className={`profile-hero professional-hero${imageUrl ? " has-professional-image" : " no-professional-image"}`} aria-labelledby="profile-title">
      {imageUrl ? <div className="professional-hero-media"><PersonPortrait className="profile-avatar" src={imageUrl} alt={nameArabic} initials={nameArabic.slice(0, 2)} tone="sand" /></div> : null}
      <div className="profile-heading professional-hero-content">
        <div className="professional-hero-kicker"><span className="status-badge status-published">{copy.publishedStatus}</span>{hasSource ? <span>{copy.sourcesVerified}</span> : null}</div>
        <h1 id="profile-title">{nameArabic}</h1>
        {alternateName && alternateName !== nameArabic ? <p className="profile-latin-name">{alternateName}</p> : null}
        {professionalTitle ? <p className="profile-role">{professionalTitle}</p> : null}
        {role && role !== professionalTitle ? <p className="professional-hero-field">{role}</p> : null}
        {location ? <p className="profile-meta">{location}</p> : null}
        {summary ? <p className="professional-hero-summary">{summary}</p> : null}
      </div>
      {categories.length > 0 ? <div className="profile-category-links professional-hero-categories" aria-label={copy.profileCategories}>{categories.map((category) => <Link key={category.id} href={`/categories/${category.slug}`}>{category.name}</Link>)}</div> : null}
      <div className="profile-status professional-hero-status"><strong>{copy.publishedStatus}</strong><span>{hasSource ? copy.sourcesVerified : "—"}</span></div>
    </section>
  );
}
