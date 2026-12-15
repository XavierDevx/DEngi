import type { ReactNode } from 'react';
import styles from './MarkdownText.module.css';

export interface MarkdownTextProps {
  content: string;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const regex = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let part = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      tokens.push(
        <a
          key={`${keyPrefix}-a-${part}`}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
        >
          {match[2]}
        </a>,
      );
    } else if (match[4]) {
      tokens.push(
        <code key={`${keyPrefix}-c-${part}`} className={styles.inlineCode}>
          {match[4]}
        </code>,
      );
    } else if (match[5]) {
      tokens.push(<strong key={`${keyPrefix}-b-${part}`}>{match[5]}</strong>);
    }

    lastIndex = regex.lastIndex;
    part += 1;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

export function MarkdownText({ content }: MarkdownTextProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? '';
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !(lines[i] ?? '').trim().startsWith('```')) {
        codeLines.push(lines[i] ?? '');
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre key={`code-${i}`} className={styles.codeBlock}>
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push(
        <h4 key={`h-${i}`} className={styles.heading}>
          {renderInline(trimmed.slice(4), `h-${i}`)}
        </h4>,
      );
      i += 1;
      continue;
    }

    if (trimmed.startsWith('- ')) {
      const items: string[] = [];
      const start = i;
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('- ')) {
        items.push((lines[i] ?? '').trim().slice(2));
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${start}`} className={styles.list}>
          {items.map((item, idx) => (
            <li key={`li-${start}-${idx}`}>{renderInline(item, `li-${start}-${idx}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }

    const paraLines: string[] = [];
    const start = i;
    while (
      i < lines.length &&
      (lines[i] ?? '').trim() !== '' &&
      !(lines[i] ?? '').trim().startsWith('```') &&
      !(lines[i] ?? '').trim().startsWith('### ') &&
      !(lines[i] ?? '').trim().startsWith('- ')
    ) {
      paraLines.push((lines[i] ?? '').trim());
      i += 1;
    }
    blocks.push(
      <p key={`p-${start}`} className={styles.paragraph}>
        {renderInline(paraLines.join(' '), `p-${start}`)}
      </p>,
    );
  }

  return <div className={styles.root}>{blocks}</div>;
}
