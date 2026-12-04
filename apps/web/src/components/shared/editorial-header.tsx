/**
 * Two-tone page heading: a thin grey small word above a huge bold word.
 * `eyebrow` is kept for compatibility but no longer rendered — the small word does that job.
 */
export function EditorialHeader({
  title,
  accent,
}: {
  eyebrow?: string;
  title: string;
  accent: string;
  /** No longer rendered: headers stay to a single heading. */
  description?: string;
}) {
  return (
    <header className="page-header rise-in">
      <h1 className="tt">
        <span className="tt__small">{title}</span>
        <span className="tt__big">{accent}</span>
      </h1>
    </header>
  );
}
