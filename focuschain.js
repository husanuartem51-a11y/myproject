(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.FocusChain = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const MAX_LEN = 50;

  function formatSec(sec) {
    const safeSec = Number.isFinite(sec) && sec > 0 ? Math.floor(sec) : 0;
    const m = String(Math.floor(safeSec / 60)).padStart(2, '0');
    const s = String(safeSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function validateGoal(raw) {
    const text = String(raw ?? '').trim();
    if (!text) return { ok: false, error: 'Ошибка: введите цель сессии перед запуском.' };
    if (text.length > MAX_LEN) {
      return { ok: false, error: `Ошибка: цель слишком длинная (максимум ${MAX_LEN} символов).` };
    }
    return { ok: true, goal: text };
  }

  function isValidState(data) {
    return Boolean(
      data &&
      typeof data.count === 'number' &&
      data.count >= 0 &&
      typeof data.active === 'boolean' &&
      typeof data.goal === 'string' &&
      Array.isArray(data.history)
    );
  }

  function formatExport(currentState) {
    const history = Array.isArray(currentState?.history) ? currentState.history : [];
    if (history.length === 0) {
      return 'FocusChain: завершённых сессий пока нет.';
    }
    const lines = history.map((item, idx) => `${idx + 1}. ${item.goal} — ${item.time}`);
    return `FocusChain — завершено сессий: ${currentState.count ?? history.length}\n` + lines.join('\n');
  }

  return { MAX_LEN, formatSec, validateGoal, isValidState, formatExport };
});
