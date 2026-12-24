'use strict';

function normalizeHex(value) {
  let s = String(value == null ? '' : value).trim().replace(/^0x/i, '');
  s = s.replace(/[-:\s]/g, '').toLowerCase();
  return /^[0-9a-f]+$/.test(s) ? s : '';
}

// يقبل: كائن {kid:key} أو مصفوفة [{kid,key}] أو نص "kid:key" (عدة مفاتيح بفواصل/أسطر)
// يعيد كائن { kidHex32: keyHex32 }.
function normalizeClearKeys(input) {
  const out = {};
  function add(kidRaw, keyRaw) {
    const kid = normalizeHex(kidRaw);
    const key = normalizeHex(keyRaw);
    if (kid.length === 32 && key.length === 32) out[kid] = key;
  }
  function addString(text) {
    String(text || '').split(/[\s,;]+/).forEach((pair) => {
      if (!pair) return;
      const m = pair.match(/^([^:=]+)[:=]([^:=]+)$/);
      if (m) add(m[1], m[2]);
    });
  }
  if (!input) return out;
  if (typeof input === 'string') addString(input);
  else if (Array.isArray(input)) {
    input.forEach((item) => {
      if (typeof item === 'string') { addString(item); return; }
      if (!item || typeof item !== 'object') return;
      add(item.kid || item.keyId || item.key_id || item.id, item.key || item.k || item.value);
    });
  } else if (typeof input === 'object') {
    Object.keys(input).forEach((kid) => add(kid, input[kid]));
  }
  return out;
}

function keyPairs(clearKey) {
  const map = normalizeClearKeys(clearKey);
  return Object.keys(map).map((kid) => ({ kid, key: map[kid] }));
}

function normalizeUuidHex(kid) {
  return normalizeHex(kid);
}

module.exports = { normalizeHex, normalizeClearKeys, keyPairs, normalizeUuidHex };
