const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const G = require('../grading.js');

const root = path.join(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(root, 'mazzi/indice.json'), 'utf8'));

for (const entry of index) {
  const deck = JSON.parse(fs.readFileSync(path.join(root, 'mazzi', entry.file), 'utf8'));

  test(`${entry.file}: struttura valida`, () => {
    assert.match(deck.id, /^[a-z0-9][a-z0-9-]{0,60}$/);
    assert.equal(deck.id + '.json', entry.file);
    assert.ok(deck.titolo);
    const ns = deck.domande.map(q => q.n);
    assert.equal(new Set(ns).size, ns.length, 'numeri ripetuti');
    for (const q of deck.domande) {
      assert.ok(q.domanda && typeof q.risposta === 'string' && q.risposta.length > 0, `domanda ${q.n}`);
      assert.ok(Array.isArray(q.concetti) && q.concetti.length > 0, `concetti ${q.n}`);
      if (q.essenziali) assert.deepEqual(G.essentialIndices(q), q.essenziali);
      if (q.argomento && deck.argomenti) assert.ok(deck.argomenti[q.argomento], `argomento ${q.n}`);
      if (q.materiale != null) assert.equal(typeof q.materiale, 'string');
      if (q.varianti) for (const v of q.varianti) assert.equal(typeof v.testo, 'string');
    }
  });

  test(`${entry.file}: le immagini citate esistono`, () => {
    for (const q of deck.domande) {
      const text = [q.materiale || '', q.risposta].join('\n');
      for (const m of text.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
        assert.ok(fs.existsSync(path.join(root, m[1])), `domanda ${q.n}: manca ${m[1]}`);
      }
    }
  });
}
