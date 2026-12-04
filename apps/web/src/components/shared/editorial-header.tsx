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
    <header className="page-header">
      <p className="an-eyebrow">{eyebrow}</p>
      <h1>
        {title} <span>{accent}</span>
      </h1>
      <p className="page-header__desc">{description}</p>
    </header>
  );
}
