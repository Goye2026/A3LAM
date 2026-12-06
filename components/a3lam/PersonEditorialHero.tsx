import Link from "next/link";
import { PersonPortrait } from "@/components/a3lam/PersonPortrait";
import type { FoundationMessages } from "@/lib/i18n/messages";

type CategoryLink = { id: string; slug: string; name: string };

type Props = {
  name: string;
  portraitUrl: string | null;
  role: string;
  summary: string;
  categories: CategoryLink[];
  sourceCount: number;
  copy: Pick<FoundationMessages, "publishedProfileStatus" | "sourcesLabel" | "profileRelatedCategories">;
};

export function PersonEditorialHero({ name, portraitUrl, role, summary, categories, sourceCount, copy }: Props) {
  return (
    <section className="profile-hero editorial-person-hero" aria-labelledby="profile-title">
      <PersonPortrait className="profile-avatar" src={portraitUrl} alt={name} initials={name.slice(0, 2)} tone="teal" />
      <div className="profile-heading editorial-person-heading">
        <div className="editorial-person-primary">
          <div className="profile-hero-kicker"><span className="status-badge status-published">{copy.publishedProfileStatus}</span><span>{sourceCount} {copy.sourcesLabel}</span></div>
          <h1 id="profile-title">{name}</h1>
          {role ? <p className="profile-role">{role}</p> : null}
          {summary ? <p className="profile-lead">{summary}</p> : null}
        </div>
        {categories.length > 0 ? <div className="profile-category-links editorial-person-categories" aria-label={copy.profileRelatedCategories}>{categories.map((category) => <Link key={category.id} href={`/categories/${category.slug}`}>{category.name}</Link>)}</div> : null}
      </div>
      <div className="profile-status editorial-person-status"><strong>{copy.publishedProfileStatus}</strong><span>{sourceCount > 0 ? copy.sourcesLabel : "—"}</span></div>
    </section>
  );
}
