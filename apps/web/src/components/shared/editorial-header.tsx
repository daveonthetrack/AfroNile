export function EditorialHeader({
  eyebrow,
  title,
  accent,
  description,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
}) {
  return (
    <header className="editorial-page-header">
      <p className="chapter-label">{eyebrow}</p>
      <h1>
        {title} <em>{accent}</em>
      </h1>
      <p className="editorial-description">{description}</p>
    </header>
  );
}
