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
    <header className="poster-header">
      <div className="poster-header__meta">
        <p className="an-kicker">
          <span className="an-dot" /> {eyebrow}
        </p>
        <p className="an-kicker poster-header__mark" aria-hidden="true">
          AfroNile ✳ አፍሮናይል
        </p>
      </div>
      <h1>
        <span>{title}</span> <em>{accent}</em>
      </h1>
      <p className="poster-header__desc">{description}</p>
    </header>
  );
}
