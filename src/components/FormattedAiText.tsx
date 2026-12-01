import { Fragment } from 'react';

// Handles only bold, bullets and headings. Everything is rendered as React text,
// so HTML in a reply is shown, never run.
const withBold = (text: string) =>
  text.split(/\*\*(.+?)\*\*/g).map((part, index) =>
    index % 2 ? <strong key={index}>{part}</strong> : <Fragment key={index}>{part}</Fragment>,
  );

export default function FormattedAiText({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((line, index) => {
        const bullet = line.match(/^(\s*)[*•-]\s+(.*)$/);
        if (bullet) {
          return (
            <div key={index} dir="auto" className="flex gap-2" style={{ paddingInlineStart: bullet[1].length ? '1rem' : 0 }}>
              <span aria-hidden="true">•</span>
              <span>{withBold(bullet[2])}</span>
            </div>
          );
        }
        const heading = line.match(/^#{1,6}\s+(.*)$/);
        if (heading) return <div key={index} dir="auto" className="font-semibold">{withBold(heading[1])}</div>;
        // An empty line keeps the gap between paragraphs
        return <div key={index} dir="auto">{line.trim() ? withBold(line) : ' '}</div>;
      })}
    </>
  );
}
