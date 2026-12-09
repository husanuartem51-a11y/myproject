const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { formatSec, validateGoal, isValidState, formatExport } = require('../focuschain.js');

test('formatSec форматирует время и гасит мусорные значения', () => {
  assert.equal(formatSec(0), '00:00');
  assert.equal(formatSec(65.9), '01:05');
  assert.equal(formatSec(-10), '00:00');
  assert.equal(formatSec(Number.NaN), '00:00');
});

test('validateGoal отсекает пустую цель и длину > 50', () => {
  assert.equal(validateGoal('   ').ok, false);
  assert.equal(validateGoal('а'.repeat(51)).ok, false);
  assert.deepEqual(validateGoal('  Сдать практикум  '), {
    ok: true,
    goal: 'Сдать практикум',
  });
});

test('isValidState проверяет структуру сохранения', () => {
  assert.equal(isValidState({ count: 1, active: false, goal: '', history: [] }), true);
  assert.equal(isValidState({ count: -1, active: false, goal: '', history: [] }), false);
  assert.equal(isValidState(null), false);
});

test('formatExport формирует пустое состояние и список сессий', () => {
  assert.match(formatExport({ count: 0, history: [] }), /пока нет/i);
  const out = formatExport({ count: 1, history: [{ goal: 'Практикум 7', time: '00:25' }] });
  assert.match(out, /завершено сессий: 1/i);
  assert.match(out, /1\. Практикум 7 — 00:25/);
});

test('index.html содержит нужные элементы и валидный JS в inline-скриптах', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  for (const id of ['goalInput', 'errorBox', 'statusText', 'timerText', 'focusBtn', 'counterText', 'resetBtn', 'historyList', 'export-btn']) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
  }

  const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length > 0, 'В index.html должны быть теги <script>');
  scripts.forEach((match, idx) => {
    const code = match[1].trim();
    if (!code) return;
    new vm.Script(code, { filename: `index.html#script-${idx + 1}` });
  });
});
