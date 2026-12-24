interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders schema.org structured data safely inside a JSON-LD script tag.
 * Escapes "<" so serialized strings can never break out of the script element.
 */
export function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, '\\u003c');

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
