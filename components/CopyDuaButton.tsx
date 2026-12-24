'use client';

import { useState } from 'react';

interface CopyDuaButtonProps {
  title: string;
  arabicText: string;
  transliteration: string;
  translation: string;
  sourceLabel: string;
}

export function CopyDuaButton({
  title,
  arabicText,
  transliteration,
  translation,
  sourceLabel,
}: CopyDuaButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (typeof navigator === 'undefined' || !navigator.clipboard) {
      return;
    }

    const lines = [
      title,
      '',
      arabicText,
      transliteration ? `\n${transliteration}` : '',
      `\n${translation}`,
      `\nSource: ${sourceLabel}`,
      'DeenAthar — Leave a trace of good.',
    ].filter((line, index, arr) => !(line === '' && arr[index - 1] === ''));

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button type="button" className="btn btn-secondary" onClick={handleCopy}>
      {copied ? 'Copied to clipboard' : "Copy du'a text"}
    </button>
  );
}
