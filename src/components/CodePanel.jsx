import { useEffect, useRef, useState } from 'react';
import { CODE_SNIPPETS } from '../config/codeSnippets.js';
import { tokenizeLine } from '../utils/highlight.js';

const TYPE_TICK_MS = 22;
const CHARS_PER_TICK = 2;
const LINE_PAUSE_MS = 140;
const SNIPPET_PAUSE_MS = 1400;
const MAX_LINES = 60;

function renderTokens(text) {
  return tokenizeLine(text).map((token, index) => (
    <span key={index} className={`tok tok-${token.type}`}>
      {token.value}
    </span>
  ));
}

export default function CodePanel() {
  const [entries, setEntries] = useState([]);
  const [typing, setTyping] = useState('');
  const bodyRef = useRef(null);
  const idRef = useRef(0);

  useEffect(() => {
    const cursor = { snippet: 0, line: 0, char: 0 };
    let timer = 0;

    const step = () => {
      const snippet = CODE_SNIPPETS[cursor.snippet];

      if (cursor.line >= snippet.length) {
        cursor.snippet = (cursor.snippet + 1) % CODE_SNIPPETS.length;
        cursor.line = 0;
        cursor.char = 0;
        const id = ++idRef.current;
        setEntries((prev) => [...prev, { id, text: '' }].slice(-MAX_LINES));
        timer = window.setTimeout(step, SNIPPET_PAUSE_MS);
        return;
      }

      const line = snippet[cursor.line];

      if (cursor.char < line.length) {
        cursor.char = Math.min(line.length, cursor.char + CHARS_PER_TICK);
        setTyping(line.slice(0, cursor.char));
        timer = window.setTimeout(step, TYPE_TICK_MS);
      } else {
        const id = ++idRef.current;
        setEntries((prev) => [...prev, { id, text: line }].slice(-MAX_LINES));
        setTyping('');
        cursor.line += 1;
        cursor.char = 0;
        timer = window.setTimeout(step, LINE_PAUSE_MS);
      }
    };

    timer = window.setTimeout(step, 500);
    return () => window.clearTimeout(timer);
  }, []);

  // Keep the newest line in view.
  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries, typing]);

  return (
    <section className="code-panel" aria-label="Animation source code">
      <header className="code-panel__bar">
        <span className="code-panel__dot" aria-hidden="true" />
        <span>heart-engine.js</span>
      </header>
      <div className="code-panel__body" ref={bodyRef}>
        {entries.map((entry) => (
          <div key={entry.id} className="code-line">
            {renderTokens(entry.text)}
          </div>
        ))}
        <div className="code-line">
          {renderTokens(typing)}
          <span className="caret" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
