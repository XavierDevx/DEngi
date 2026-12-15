import { useEffect, useRef } from 'react';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { sql } from '@codemirror/lang-sql';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { EditorState } from '@codemirror/state';
import { EditorView, highlightActiveLine, keymap, lineNumbers, placeholder } from '@codemirror/view';
import { tags } from '@lezer/highlight';
import styles from './SqlCodeEditor.module.css';

export interface SqlCodeEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  onRunShortcut?: () => void;
}

const dengiTheme = EditorView.theme({
  '&': {
    backgroundColor: 'var(--bg-canvas)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.88rem',
    minHeight: '150px',
  },
  '.cm-content': {
    padding: '0.75rem 0',
    caretColor: 'var(--accent-secondary)',
    fontVariantLigatures: 'contextual',
  },
  '.cm-gutters': {
    backgroundColor: 'var(--bg-surface)',
    color: 'var(--text-muted)',
    borderRight: '1px solid var(--border-subtle)',
  },
  '.cm-activeLine': {
    backgroundColor: 'color-mix(in srgb, var(--accent-secondary) 7%, transparent)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'var(--bg-elevated)',
    color: 'var(--text-primary)',
  },
  '&.cm-focused': {
    outline: 'none',
  },
});

const dengiHighlight = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--accent-secondary)', fontWeight: '700' },
  { tag: tags.string, color: 'var(--accent-primary)' },
  { tag: tags.number, color: 'var(--brand-amber)' },
  { tag: tags.comment, color: 'var(--text-muted)', fontStyle: 'italic' },
  { tag: tags.operator, color: 'var(--accent-ai)' },
]);

export function SqlCodeEditor({ value, onChange, onRunShortcut }: SqlCodeEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  const onRunRef = useRef(onRunShortcut);

  onChangeRef.current = onChange;
  onRunRef.current = onRunShortcut;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const runShortcut = keymap.of([
      {
        key: 'Mod-Enter',
        run: () => {
          onRunRef.current?.();
          return true;
        },
      },
    ]);

    const state = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        history(),
        sql(),
        dengiTheme,
        syntaxHighlighting(dengiHighlight),
        placeholder('-- Escribe tu consulta SQL aquí (Ctrl/Cmd + Enter para ejecutar)'),
        runShortcut,
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent: host });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div className={styles.editorWrapper} aria-label="Editor SQL">
      <div ref={hostRef} className={styles.editorMount} />
    </div>
  );
}
