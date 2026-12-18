// Lightweight tokenizer for the JavaScript snippets shown in the code panel.
const TOKEN_RE =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`[^`]*`?)|(\b\d+(?:\.\d+)?\b)|(\b(?:const|let|var|function|return|if|else|for|while|new|export|import|from|default|class|this|of|in)\b)|(\b[A-Za-z_$][\w$]*(?=\s*\())|(\b(?:Math|requestAnimationFrame|performance|ctx|canvas)\b)|([{}()[\];,.:+\-*/%=<>!&|?]+)/g;

const KINDS = ['comment', 'string', 'number', 'keyword', 'fn', 'builtin', 'punct'];

export function tokenizeLine(text) {
  const tokens = [];
  let last = 0;
  TOKEN_RE.lastIndex = 0;
  let match;
  while ((match = TOKEN_RE.exec(text)) !== null) {
    if (match[0].length === 0) {
      TOKEN_RE.lastIndex += 1;
      continue;
    }
    if (match.index > last) {
      tokens.push({ type: 'plain', value: text.slice(last, match.index) });
    }
    const groupIndex = match.slice(1).findIndex((group) => group !== undefined);
    tokens.push({ type: KINDS[groupIndex] ?? 'plain', value: match[0] });
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    tokens.push({ type: 'plain', value: text.slice(last) });
  }
  return tokens;
}
