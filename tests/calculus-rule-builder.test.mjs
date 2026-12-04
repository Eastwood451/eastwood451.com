import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const scripts = ['differentiation-problems.js', 'integration-problems.js', 'rule-builder.js'].map(name =>
    readFileSync(new URL('../calculus/' + name, import.meta.url), 'utf8'));
const getProblems = runInNewContext([...scripts, 'getRuleBuilderProblems'].join('\n'));

test('Regelbygger offers 60 distinct, playable problems per rule', () => {
    const all = getProblems('both');
    const integrationRules = [
        'integralPower', 'standard', 'logIntegral', 'factor', 'linearity', 'substitution',
        'byParts', 'partialFractions', 'division', 'completeSquare', 'trigIdentity',
        'trigSub', 'boundedSub', 'definite', 'intervals', 'improper', 'midpoint', 'trapezoid', 'simpson'
    ];
    const modes = { integration: integrationRules, differentiation: ['chain', 'product', 'quotient', 'power'] };
    for (const [mode, rules] of Object.entries(modes)) {
        const pool = getProblems(mode);
        assert.equal(pool.length, 60 * rules.length);
        for (const rule of rules) {
            const focused = getProblems(mode, rule);
            assert.equal(focused.length, 60, rule);
            assert.ok(focused.every(p => p.correctRule === rule));
        }
    }
    assert.equal(all.length, 1380);
    assert.equal(new Set(all.map(p => p.expression)).size, all.length);
    for (const p of all) {
        assert.ok(p.rules.includes(p.correctRule));
        assert.equal(new Set(p.rules).size, p.rules.length);
        for (const stage of [p.elements, p.skeleton]) {
            for (const slot of stage.slots.filter(s => !s.fixed)) {
                assert.ok(stage.tiles.includes(slot.correct), p.expression + ': ' + slot.id);
            }
        }
    }
});
