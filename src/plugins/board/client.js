// ```board
// # To do
// - Write the announcement @Mia
// # Done
// - Pick a name
// ```
/** Finds #tags and @names. The names are the people in the wiki, so "@Mia Lee" is marked as a whole. */
export function splitCardParts(text, names = []) {
  const people = [...names].sort((a, b) => b.length - a.length);
  const parts = [];
  let end = 0;
  for (const match of text.matchAll(/(?<![\p{L}\p{N}._%+-])@[\p{L}\p{N}_-]+|(?<![\p{L}\p{N}_])#[\p{L}\p{N}_-]+/gu)) {
    const start = match.index;
    let size = match[0].length;
    if (match[0][0] === '@') {
      const rest = text.slice(start + 1).toLowerCase();
      const name = people.find((n) => rest.startsWith(n.toLowerCase()) && !/^[\p{L}\p{N}_-]/u.test(rest.slice(n.length)));
      if (name) size = name.length + 1;
    }
    if (start > end) parts.push({ text: text.slice(end, start), marked: false });
    parts.push({ text: text.slice(start, start + size), marked: true });
    end = start + size;
  }
  if (end < text.length) parts.push({ text: text.slice(end), marked: false });
  return parts;
}

let people;
/** Readers of a public link may not see the people, so they get an empty list. */
const loadPeople = () => people ??= fetch('/api/people').then((r) => (r.ok ? r.json() : [])).then((all) => all.map((p) => p.name)).catch(() => []);

function draw(el, text, names) {
  let column = null;
  for (const line of text.split('\n')) {
    const head = /^#+\s+(.+)$/.exec(line);
    const card = /^\s*[-*]\s+(?:\[([ xX])\]\s+)?(.+)$/.exec(line);
    if (head) {
      column = document.createElement('section');
      const h = document.createElement('h4');
      h.textContent = head[1];
      column.append(h);
      el.append(column);
    } else if (card) {
      if (!column) throw new Error('Start with a column, like "# To do".');
      const c = document.createElement('div');
      c.className = `card${/x/i.test(card[1] ?? '') ? ' done' : ''}`;
      for (const part of splitCardParts(card[2], names)) {
        if (part.marked) {
          const s = document.createElement('small');
          s.textContent = part.text;
          c.append(s);
        } else {
          c.append(part.text);
        }
      }
      column.append(c);
    }
  }
  if (!el.children.length) throw new Error('Start with a column, like "# To do".');
  for (const s of el.children) { const n = document.createElement('span'); n.textContent = s.querySelectorAll('.card').length; s.querySelector('h4').append(' ', n); }
}
function show(el, text) {
  draw(el, text);
  if (/@\S+\s/.test(text)) void loadPeople().then((names) => { if (names.length) { el.replaceChildren(); draw(el, text, names); } });
}

export default (wikeep) => wikeep.block('board', { title: 'Board', detail: 'Columns of cards', sample: '# To do\n- First card\n- Second card @someone\n# Doing\n# Done\n- [x] Finished card', draw: show });
