import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const scripts = ['differentiation-problems.js', 'rule-builder.js'].map(name =>
    readFileSync(new URL('../calculus/' + name, import.meta.url), 'utf8'));
const getProblems = runInNewContext([...scripts, 'getRuleBuilderProblems'].join('\n'));

test('Regelbygger offers 60 distinct, playable problems per rule', () => {
    const all = getProblems('both');
    assert.equal(all.length, 300);
    assert.equal(new Set(all.map(p => p.expression)).size, 300);
    const integration = getProblems('integration');
    const differentiation = getProblems('differentiation');
    for (const rule of ['substitution', 'chain', 'product', 'quotient', 'power']) {
        const mode = rule === 'substitution' ? integration : differentiation;
        assert.equal(mode.filter(p => p.correctRule === rule).length, 60, rule);
    }
    assert.equal(integration.length, 60);
    assert.equal(differentiation.length, 240);
    for (const p of all) {
        assert.ok(p.rules.includes(p.correctRule));
        for (const stage of [p.elements, p.skeleton]) {
            for (const slot of stage.slots.filter(s => !s.fixed)) {
                assert.ok(stage.tiles.includes(slot.correct), p.expression + ': ' + slot.id);
            }
        }
    }
});
