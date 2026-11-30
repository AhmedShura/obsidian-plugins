import {test} from 'node:test';
import assert from 'node:assert/strict';
import {EditorState, Transaction} from '@codemirror/state';
import {history, undo, redo} from '@codemirror/commands';
import {sortTransactions} from '../src/sort';
import {defaultOptInMarker, optInMarker} from '../src/opt-in-marker';

const marked = (tasks: string) => `#check-stages\n${tasks}`;

function editor(doc: string, marker = defaultOptInMarker) {
  let state = EditorState.create({doc, extensions: [sortTransactions, history(), optInMarker.of(marker)]});
  return {
    get state() {return state;},
    dispatch(tr: Transaction) {state = tr.state;},
    toggle(label: string, userEvent: string | undefined = 'input', wholeLine = false) {
      const line = [...Array(state.doc.lines)].map((_, i) => state.doc.line(i + 1)).find(l => l.text.endsWith(label))!;
      const at = line.from + line.text.indexOf('[') + 1;
      const insert = state.doc.sliceString(at, at + 1) === ' ' ? 'x' : ' ';
      state = state.update({changes: wholeLine ? {from: line.from, to: line.to, insert: line.text.slice(0, at - line.from) + insert + line.text.slice(at - line.from + 1)} : {from: at, to: at + 1, insert}, selection: {anchor: line.to}, userEvent}).state;
    },
    text() {return state.doc.toString();}
  };
}

test('completed and reopened tasks go first in their destination sections', () => {
  const e = editor(marked('- [ ] Alpha\n- [ ] Beta\n- [x] Done'));
  e.toggle('Alpha');
  assert.equal(e.text(), marked('- [ ] Beta\n- [x] Alpha\n- [x] Done'));
  assert.equal(e.state.selection.main.head, e.state.doc.line(3).to);
  e.toggle('Alpha');
  assert.equal(e.text(), marked('- [ ] Alpha\n- [ ] Beta\n- [x] Done'));
  assert.equal(e.state.selection.main.head, e.state.doc.line(2).to);
});

test('single Undo and Redo restore both status and order without re-sorting', () => {
  const original = marked('- [ ] Alpha\n- [ ] Beta');
  const e = editor(original);
  e.toggle('Alpha');
  const sorted = e.text();
  assert.equal(undo(e as any), true);
  assert.equal(e.text(), original);
  assert.equal(redo(e as any), true);
  assert.equal(e.text(), sorted);
  assert.equal(redo(e as any), false);
});

test('already-last and single items only change checkbox; trailing newline retained', () => {
  for (const doc of ['- [ ] Alpha', '- [ ] Beta\n- [ ] Alpha\n']) {
    const e = editor(marked(doc)); e.toggle('Alpha');
    assert.equal(e.text(), marked(doc.replace('[ ] Alpha', '[x] Alpha')));
  }
});

test('whole-line toggle works, headings and blank lines separate lists', () => {
  const e = editor('# Top\n' + marked('- [ ] Alpha\n- [ ] Beta\n\n- [ ] Other\n# End\n- [ ] Last'));
  e.toggle('Alpha', 'input', true);
  assert.equal(e.text(), '# Top\n' + marked('- [ ] Beta\n- [x] Alpha\n\n- [ ] Other\n# End\n- [ ] Last'));
});

test('nested peers sort, then parent carries entire subtree and attached text', () => {
  const e = editor(marked('- [ ] Parent\n  description\n  - [ ] Child A\n    child detail\n  - [ ] Child B\n- [ ] Next'));
  e.toggle('Child A');
  assert.equal(e.text(), marked('- [ ] Parent\n  description\n  - [ ] Child B\n  - [x] Child A\n    child detail\n- [ ] Next'));
  e.toggle('Parent');
  assert.equal(e.text(), marked('- [ ] Next\n- [x] Parent\n  description\n  - [ ] Child B\n  - [x] Child A\n    child detail'));
});

test('blank paragraphs attached to a task move with it', () => {
  const e = editor(marked('- [ ] Alpha\n  details\n\n  more details\n- [ ] Beta'));
  e.toggle('Alpha');
  assert.equal(e.text(), marked('- [ ] Beta\n- [x] Alpha\n  details\n\n  more details'));
});

test('non-task and custom-status siblings separate groups', () => {
  for (const separator of ['- plain item', '- [?] Question', 'paragraph', '## Heading']) {
    const e = editor(marked(`- [ ] Alpha\n${separator}\n- [ ] Beta\n- [ ] Gamma`));
    e.toggle('Alpha');
    e.toggle('Beta');
    assert.equal(e.text(), marked(`- [x] Alpha\n${separator}\n- [x] Beta\n- [ ] Gamma`));
  }
});

test('stage markers in code, frontmatter, comments, callouts and quotes are ignored', () => {
  const list = marked('- [ ] Alpha\n- [ ] Beta');
  for (const doc of ['```md\n' + list + '\n```', `~~~\n${list}\n~~~`, `---\n${list}\n---`, `<!--\n${list}\n-->`,
    `%%\n${list}\n%%`, `> [!todo]\n${list.replace(/^/gm, '> ')}`, list.replace(/^/gm, '    ')]) {
    const e = editor(doc); e.toggle('Alpha');
    assert.equal(e.text(), doc.replace('[ ] Alpha', '[x] Alpha'));
  }
});

test('only the exact tag on its own line or at the end of a heading opts in', () => {
  for (const prefix of ['#check-stages/later', '## Heading #check-stages-other', '## #check-stages heading',
    'Ordinary paragraph #check-stages', '## Heading `#check-stages`', '%% stages %%', '#check-stages\nText']) {
    const e = editor(`${prefix}\n- [ ] Alpha\n- [ ] Beta`);
    e.toggle('Alpha');
    assert.equal(e.text(), `${prefix}\n- [x] Alpha\n- [ ] Beta`);
  }
});

test('a custom marker opts in only where it matches the whole line', () => {
  const checklist = '- [ ] Alpha\n- [ ] Beta';
  for (const marker of ['Stages', '→ Work review', '%% stages %%', '<!-- stages -->']) {
    const active = editor(`${marker}\n${checklist}`, marker);
    active.toggle('Alpha');
    assert.equal(active.text(), `${marker}\n- [ ] Beta\n- [x] Alpha`);

    for (const prefix of [`## Heading ${marker}`, `${marker} today`, marker.toUpperCase(), `${marker}\nText`]) {
      const inactive = editor(`${prefix}\n${checklist}`, marker);
      inactive.toggle('Alpha');
      assert.equal(inactive.text(), `${prefix}\n- [x] Alpha\n- [ ] Beta`);
    }
  }
});

test('fenced content stays attached when its parent moves', () => {
  const e = editor(marked('- [ ] Parent\n  ```\n  - [ ] Example\n  ```\n- [ ] Next'));
  e.toggle('Parent');
  assert.equal(e.text(), marked('- [ ] Next\n- [x] Parent\n  ```\n  - [ ] Example\n  ```'));
});

test('unlabelled reloads, paste and remote edits never sort', () => {
  const doc = marked('- [ ] Alpha\n- [ ] Beta');
  const from = doc.indexOf('[ ]') + 1;
  const changes = {from, to: from + 1, insert: 'x'};
  const expected = marked('- [x] Alpha\n- [ ] Beta');
  for (const event of [undefined, 'input.paste', 'input.drop']) {
    const e = editor(doc);
    const tr = e.state.update({changes, userEvent: event});
    e.dispatch(tr);
    assert.equal(e.text(), expected);
  }
  const e = editor(doc);
  e.dispatch(e.state.update({changes, userEvent: 'input', annotations: Transaction.remote.of(true)}));
  assert.equal(e.text(), expected);
});

test('the checkbox filter ignores ordinary typing and custom status changes', () => {
  const e = editor(marked('- [x] Alpha\n- [ ] Beta'));
  const from = e.state.doc.line(2).from;
  e.dispatch(e.state.update({changes: {from: from + 6, to: from + 7, insert: 'a'}, userEvent: 'input.type'}));
  assert.equal(e.text(), marked('- [x] alpha\n- [ ] Beta'));
  e.dispatch(e.state.update({changes: {from: from + 3, to: from + 4, insert: '?'}, userEvent: 'input.type'}));
  assert.equal(e.text(), marked('- [?] alpha\n- [ ] Beta'));
});

test('uppercase, alternate bullets, tabs and EOF supported', () => {
  const e = editor(marked('* [ ] Parent\n\t+ [X] Child A\n\t+ [ ] Child B\n* [ ] Next\n'));
  e.toggle('Child B');
  assert.equal(e.text(), marked('* [ ] Parent\n\t+ [x] Child B\n\t+ [X] Child A\n* [ ] Next\n'));
  e.toggle('Child A');
  assert.equal(e.text(), marked('* [ ] Parent\n\t+ [ ] Child A\n\t+ [x] Child B\n* [ ] Next\n'));
});

test('a checkbox toggle groups only the affected list and puts the toggled task first in its section', () => {
  const original = marked('- [x] Done A\n- [ ] Open A\n- [x] Done B\n- [ ] Open B\n\n- [x] Separate\n- [ ] List');
  const e = editor(original);
  e.toggle('Open A');
  assert.equal(e.text(), marked('- [ ] Open B\n- [x] Open A\n- [x] Done A\n- [x] Done B\n\n- [x] Separate\n- [ ] List'));
  assert.equal(undo(e as any), true);
  assert.equal(e.text(), original);
  e.toggle('Done A');
  assert.equal(e.text(), marked('- [ ] Done A\n- [ ] Open A\n- [ ] Open B\n- [x] Done B\n\n- [x] Separate\n- [ ] List'));
});

test('an indented marker opts in only the next sibling group at that indentation', () => {
  const start = '- [ ] Parent\n  #check-stages\n\n';
  const end = '\n\n  - [ ] Other\n  - [ ] Last\n- [ ] Peer';
  const e = editor(start + '  - [ ] Alpha\n  - [ ] Beta' + end);
  e.toggle('Alpha');
  e.toggle('Other');
  e.toggle('Parent');
  assert.equal(e.text(), start.replace('[ ] Parent', '[x] Parent') + '  - [ ] Beta\n  - [x] Alpha' +
    end.replace('[ ] Other', '[x] Other'));
});
