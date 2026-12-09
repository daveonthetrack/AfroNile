import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { JsonLd } from './json-ld';
import { NextSteps } from './next-steps';
import { articleSchema, breadcrumbSchema, faqSchema } from '@/lib/structured-data';

export interface GuideFaq {
  q: string;
  a: string;
}

/**
 * Layout for the long-form guide (pillar) pages: heading, contents, body, FAQ and the
 * listen/shop block. The FAQ markup is built from the same list that is shown on the page.
 */
export function GuideLayout({
  title,
  description,
  path,
  eyebrow,
  lead,
  sections,
  faqs,
  datePublished,
  dateModified,
  guide,
  children,
}: {
  title: string;
  description: string;
  path: string;
  eyebrow: string;
  lead: React.ReactNode;
  sections: { id: string; label: string }[];
  faqs: GuideFaq[];
  datePublished: string;
  dateModified?: string;
  guide: 'ethiopian' | 'east-african';
  children: React.ReactNode;
}) {
  return (
    <div className="article guide-page">
      <JsonLd
        data={[
          articleSchema({ title, description, path, datePublished, dateModified }),
          faqSchema(faqs),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: title, path },
          ]),
        ]}
      />
      <Link href="/" className="an-link an-link--back">
        <ArrowLeft className="h-4 w-4" />
        AfroNile
      </Link>

      <p className="article__meta" style={{ marginTop: '1.5rem' }}>
        {eyebrow}
      </p>
      <h1>{title}</h1>
      <div className="guide-lead">{lead}</div>

      <nav className="guide-toc" aria-label="In this guide">
        <strong>In this guide</strong>
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.label}</a>
            </li>
          ))}
          <li>
            <a href="#faq">Questions people ask</a>
          </li>
        </ol>
      </nav>

      <div className="article__body">
        {children}

        <h2 id="faq">Questions people ask</h2>
        <dl>
          {faqs.map((f) => (
            <div key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>

      <NextSteps guide={guide === 'ethiopian' ? 'east-african' : 'ethiopian'} />
    </div>
  );
}
