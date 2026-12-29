// node tests/history-records.cjs — replay the release review's deterministic sample offline.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', name + '.js'), 'utf8');
const app = vm.createContext({
  console, localStorage: {getItem(){}, setItem(){}},
  document: {documentElement:{}, getElementById(){return null}, querySelectorAll(){return []},
    addEventListener(){}, dispatchEvent(){}},
  Event: class {}, matchMedia: () => ({addEventListener(){}})
});
app.window = app;
const run = code => vm.runInContext(code, app);
for (const file of ['translations','i18n','config','question-visuals','curriculum','question-variants',
  'worksheet-extensions','worksheet-skills','practice-skills','labs-early','labs-upper','labs-middle',
  'practice-labs','math-desk','answer-play','questions','game']) run(read(file));
run(read('ui').split('function cleanUsername')[0]);
const client = read('firebase');
const start = client.indexOf('function packHistory(');
const end = client.indexOf('function retryProgress(', start);
assert.ok(start >= 0 && end > start, 'Missing history codec');
run(client.slice(start, end));

// Inspect the actual payload BEFORE any JSON conversion can silently drop
// unsupported values. The real SDK and Firestore emulator are separate checks.
function validate(value, label, insideArray = false) {
  if (value === null || typeof value === 'string' || typeof value === 'boolean' || Number.isFinite(value)) return;
  if (Array.isArray(value)) {
    assert.ok(!insideArray, label + ' contains a nested array');
    for (const [i, item] of value.entries()) validate(item, label + '[' + i + ']', true);
    return;
  }
  assert.equal(typeof value, 'object', label);
  assert.equal(Object.prototype.toString.call(value), '[object Object]', label);
  for (const [key, item] of Object.entries(value)) validate(item, label + '.' + key);
}

// Capture the buttons created by the production renderer and invoke its click
// listeners. Both the displayed labels and the per-term explanations must replay.
function checkAlgebra(visual, label) {
  const buttons = [], output = {};
  const board = {
    querySelector(selector) {
      assert.equal(selector, 'output');
      return output;
    },
    querySelectorAll(selector) {
      assert.equal(selector, '[data-term]');
      for (const [, text] of this.innerHTML.matchAll(/<button [^>]*data-term="[^"]*"[^>]*>(.*?)<\/button>/g)) {
        buttons.push({
          text,
          addEventListener(event, handler) {
            assert.equal(event, 'click');
            this.click = handler;
          },
          setAttribute(name, value) { this[name] = value; }
        });
      }
      return buttons;
    }
  };
  function render(data) {
    buttons.length = 0;
    app.mountAlgebra(board, data);
    assert.equal(buttons.length, visual.terms.length, label);
    assert.ok(board.innerHTML.includes(visual.note), label);
    for (const [i, term] of visual.terms.entries()) {
      assert.ok(term.label && term.explanation, label);
      assert.equal(buttons[i].text, term.label, label);
      output.textContent = '';
      buttons[i].click();
      assert.equal(output.textContent, term.explanation, label);
      buttons.forEach((button, j) => assert.equal(button['aria-pressed'], String(i === j), label));
    }
    return board.innerHTML;
  }
  const terms = visual.terms.map(term => ({bsTuple: [term.label, term.explanation]}));
  const old = app.unpackHistory([{qObj: {visual: {...visual, terms}}}])[0];
  assert.equal(render(visual), render(old.qObj.visual), label + ' legacy replay');
}

// Stub the DOM boundary only. Use the same replay and board selection as the game.
let replayed;
app.save = () => {};
app.show = screen => assert.equal(screen, 'q-scr');
app.loadQ = q => { replayed = q; };
const plan = run('AnswerPlay.plan');
const rows = [];
let algebra = 0;
for (let n = 1; n <= 7; n++) {
  run(read('grade' + n));
  const grade = app.GRADE_CONFIG.gradeId;
  const topics = run('Object.keys(worksheetGrades[GRADE_CONFIG.gradeId] || curriculum[GRADE_CONFIG.gradeId])');
  const row = {grade: n, types: 0, records: 0, visuals: 0, interactive: 0};
  for (const cat of topics) {
    for (const {key, diff, make} of app.practiceChoices(grade, cat).filter(c => c.make)) {
      row.types++;
      const pool = app.seededPractice(cat + key + '0', () => app.genPool(cat, diff, 10, [], make));
      assert.equal(pool.length, 10, grade + '/' + cat + '/' + key);
      for (const [i, q] of pool.entries()) {
        const label = [grade, cat, key, i].join('/');
        const correct = i % 2 === 0;
        const submitted = correct ? q.answer : q.answer + 1;
        app.recordHistory(q, submitted, correct);
        const record = app.st.history.at(-1);
        validate([record], label + ' raw');
        const expected = JSON.parse(JSON.stringify(record));
        const packed = app.packHistory([record]);
        validate(packed, label + ' packed');
        const [entry] = app.unpackHistory(structuredClone(packed));
        assert.deepEqual(structuredClone(entry), expected, label);
        assert.equal(entry.qObj.grade, grade, label);
        assert.equal(entry.q, q.text, label);
        assert.equal(entry.answer, q.answer, label);
        assert.equal(entry.userAns, submitted, label);
        assert.equal(entry.correct, correct, label);
        app.st.history[app.st.history.length - 1] = entry;
        replayed = null;
        app.retryFromHistory(entry);
        assert.equal(replayed, entry.qObj, label);
        const mode = plan(q);
        assert.equal(plan(replayed), mode, label);
        const prompt = app.questionPrompt(q, {playing:true});
        assert.equal(app.questionPrompt(replayed, {playing:true}), prompt, label);
        assert.equal((prompt.match(/class="question-language"/g) || []).length, 6, label);
        row.records++;
        if (q.visual) {
          assert.deepEqual(structuredClone(replayed.visual), JSON.parse(JSON.stringify(q.visual)), label);
          if (q.visual.kind === 'algebra') {
            checkAlgebra(replayed.visual, label);
            algebra++;
          }
          row.visuals++;
        }
        if (mode !== 'number') row.interactive++;
      }
    }
  }
  // A save contains the entire rolling window, including older questions.
  assert.equal(app.st.history.length, 200);
  const batch = app.packHistory(app.st.history);
  validate(batch, 'grade ' + n + ' history');
  assert.deepEqual(structuredClone(app.unpackHistory(batch)), structuredClone(app.st.history));
  assert.ok(row.types >= [56,103,107,103,92,103,155][n-1], 'Lost grade ' + n + ' coverage');
  rows.push(row);
}
assert.ok(algebra > 0, 'No saved algebra questions were replayed');
console.table(rows);
console.log('PASS', rows.reduce((sum, row) => sum + row.records, 0), 'raw and packed history records,',
  algebra, 'algebra boards in both current and legacy formats');
