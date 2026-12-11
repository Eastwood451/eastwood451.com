// Typed formula answers. The parser supports only arithmetic and named math functions.
const FORMULA_MATH = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    sec: x => 1 / Math.cos(x), ln: Math.log, log: Math.log10,
    log10: Math.log10, exp: Math.exp, sqrt: Math.sqrt, abs: Math.abs
};

function compileFormulaAnswer(source) {
    if (source.length > 300) throw Error('Udtrykket er for langt');
    let t = source.trim().toLowerCase()
        .replace(/^(?:f['′]?\(x\)\s*=\s*)/, '')
        .replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/')
        .replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'pi')
        .replace(/(\d),(?=\d)/g, '$1.').replace(/\s+/g, '')
        .replace(/\\(?:left|right|,|!)/g, '')
        .replace(/\\(?:cdot|times)/g, '*')
        .replace(/\\(?:dfrac|tfrac|frac)/g, '@')
        .replace(/\\([a-z]+)/g, '$1')
        .replace(/\{/g, '(').replace(/\}/g, ')');
    // Math notation like sin^2(x) and ln|x|.
    t = t.replace(/\|([^|]+)\|/g, 'abs($1)');
    const tokens = t.match(/\d+(?:\.\d*)?|\.\d+|sqrt|log10|sin|cos|tan|sec|ln|log|exp|abs|pi|[a-ce-kqx]|[+\-*/^()@]/g) || [];
    if (!t || tokens.join('') !== t || tokens.length > 150) throw Error('Ukendt notation');
    let p = 0;
    const take = x => tokens[p] === x && (++p > 0);
    const need = x => { if (!take(x)) throw Error('Mangler ' + x); };
    const number = x => /^\d|^\.\d/.test(x || '');
    const functionName = x => Object.hasOwn(FORMULA_MATH, x);
    const variable = x => /^(?:[abcxqke]|pi)$/.test(x || '');
    const beginsAtom = x => x === '(' || x === '@' || number(x) || functionName(x) || variable(x);
    function sum() {
        let f = product();
        while (tokens[p] === '+' || tokens[p] === '-') {
            const op = tokens[p++], left = f, right = product();
            f = env => op === '+' ? left(env) + right(env) : left(env) - right(env);
        }
        return f;
    }
    function product() {
        let f = unary();
        while (tokens[p] === '*' || tokens[p] === '/' || beginsAtom(tokens[p])) {
            const op = tokens[p] === '*' || tokens[p] === '/' ? tokens[p++] : '*';
            const left = f, right = unary();
            f = env => op === '/' ? left(env) / right(env) : left(env) * right(env);
        }
        return f;
    }
    function unary() {
        if (take('+')) return unary();
        if (take('-')) { const f = unary(); return env => -f(env); }
        const f = atom();
        if (!take('^')) return f;
        const exponent = unary();
        return env => f(env) ** exponent(env);
    }
    function group() {
        need('(');
        const f = sum();
        need(')');
        return f;
    }
    function atom() {
        if (tokens[p] === '(') return group();
        if (take('@')) {
            const numerator = group(), denominator = group();
            return env => numerator(env) / denominator(env);
        }
        const token = tokens[p++];
        if (number(token)) return () => Number(token);
        if (variable(token)) {
            if (token === 'pi') return () => Math.PI;
            if (token === 'e') return () => Math.E;
            return env => env[token];
        }
        if (functionName(token)) {
            // Accept textbook powers such as cos^2(x), distinct from cos(x)^2.
            let exponent;
            if (take('^')) {
                if (tokens[p] === '(') exponent = group();
                else {
                    const value = tokens[p++];
                    if (!number(value)) throw Error('Skriv eksponenten i parentes');
                    exponent = () => Number(value);
                }
            }
            const arg = tokens[p] === '(' ? group() : atom();
            const fn = FORMULA_MATH[token];
            return env => exponent ? fn(arg(env)) ** exponent(env) : fn(arg(env));
        }
        throw Error('Ufuldstændigt udtryk');
    }
    const result = sum();
    if (p !== tokens.length) throw Error('Ufuldstændigt udtryk');
    return result;
}

function formulaAnswersEquivalent(answer, expected, isDerivative) {
    const actual = compileFormulaAnswer(answer);
    const reference = compileFormulaAnswer(expected);
    const samples = [-1.23, -0.84, -0.31, 0.18, 0.42, 0.7, 0.91, 1.16, 1.48, 1.81, 2.26];
    const close = (u, v) => Math.abs(u - v) <= 1e-8 * Math.max(1, Math.abs(u), Math.abs(v));
    for (const constants of [{a: 2, b: 1.7, c: 1.2, q: 1.5, k: 0.6}, {a: 3, b: 2.3, c: 0.8, q: 2.2, k: 2.9}]) {
        let offset;
        let matched = 0;
        for (const x of samples) {
            const env = {...constants, x};
            const want = reference(env);
            if (!Number.isFinite(want)) continue;
            const got = actual(env);
            if (!Number.isFinite(got)) return false;
            if (isDerivative) {
                if (!close(got, want)) return false;
            } else {
                // A particular stamfunktion may differ by an additive constant.
                offset ??= got - want;
                if (!close(got - want, offset)) return false;
            }
            matched++;
        }
        if (matched < 5) return false;
    }
    return true;
}

function renderFormulaInputs(questions) {
    const root = document.getElementById('formula-inputs');
    const action = document.getElementById('continue-btn');
    root.replaceChildren();
    root.classList.remove('hidden');
    const inputs = [];
    for (const q of questions) {
        const derivative = q.label === "FIND DEN AFLEDTE";
        const row = document.createElement('label');
        row.className = 'formula-answer-row';
        row.append(derivative ? "Afledte · f′(x)" : "Stamfunktion · F(x)");
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 200;
        input.autocomplete = 'off';
        input.autocapitalize = 'off';
        input.spellcheck = false;
        input.setAttribute('aria-describedby', 'formula-input-note');
        input.placeholder = derivative ? 'Skriv den afledte' : 'Skriv en stamfunktion';
        row.append(input);
        root.append(row);
        inputs.push(input);
    }
    const note = document.createElement('p');
    note.id = 'formula-input-note';
    note.setAttribute('aria-live', 'polite');
    note.textContent = 'Skriv fx 3x^2, 1/x eller sin(x). Brug + C for en vilkårlig konstant.';
    root.append(note);
    formulaState.typedAnswers = questions.map((q, i) => ({q, input: inputs[i]}));
    inputs.forEach((input, i) => {
        input.addEventListener('input', () => {
            input.removeAttribute('aria-invalid');
            note.textContent = 'Skriv fx 3x^2, 1/x eller sin(x). Brug + C for en vilkårlig konstant.';
            action.disabled = !inputs.every(field => field.value.trim());
        });
        input.addEventListener('keydown', event => {
            if (event.key !== 'Enter' || event.isComposing || formulaState.phase !== 'choosing') return;
            event.preventDefault();
            if (action.disabled) {
                const empty = inputs.slice(i + 1).concat(inputs).find(field => !field.value.trim());
                empty?.focus();
            } else {
                checkTypedFormulaAnswers();
            }
        });
    });
}

function checkTypedFormulaAnswers() {
    if (formulaState.phase !== 'choosing') return;
    const entries = formulaState.typedAnswers;
    if (!entries?.every(({input}) => input.value.trim())) return;
    const results = [];
    for (const {q, input} of entries) {
        const d = q.label === "FIND DEN AFLEDTE";
        const correct = formulaState.currentConstantMap
            ? replaceLaTeXVars(q.correct, formulaState.currentConstantMap) : q.correct;
        let ok;
        try {
            // C is the integration constant; lowercase c remains the coefficient in the exercise.
            const answer = input.value.replace(/\bC\b/g, 'k');
            ok = formulaAnswersEquivalent(answer, correct, d);
        } catch {
            input.setAttribute('aria-invalid', 'true');
            document.getElementById('formula-input-note').textContent = 'Kan ikke læse svaret. Prøv parenteser, fx sin(x) eller x^(a+1).';
            input.focus();
            return;
        }
        results.push({q, input, d, correct, ok});
    }
    formulaState.phase = 'feedback';
    const allCorrect = results.every(r => r.ok);
    for (const {q, input, d, ok} of results) {
        input.dataset.result = ok ? 'correct' : 'incorrect';
        input.readOnly = true;
        updateQuestionPerformance(q.formulaId, d, ok);
        const perf = formulaState.sessionPerf[getQuestionKey(q)];
        if (ok) perf.streak = Math.min(3, perf.streak + 1);
        else { perf.streak = 0; perf.wrongCount++; }
    }
    document.querySelectorAll('#choices-grid button').forEach(button => { button.disabled = true; });
    const details = results.map(({d, correct, ok}) =>
        '<strong>' + (d ? 'Afledte' : 'Stamfunktion') + ': ' + (ok ? 'korrekt' : 'forkert') +
        '</strong> · $' + correct + '$').join('<br>');
    showFormulaFeedback(allCorrect, allCorrect ? 'Korrekt!' : 'Ikke helt rigtigt', details);
    if (allCorrect) {
        const xp = 10 * results.length + Math.min(formulaState.streak, 5) * 2;
        formulaState.xp += xp;
        formulaState.streak++;
        formulaState.maxStreak = Math.max(formulaState.maxStreak, formulaState.streak);
        showXpPop('+' + xp + ' XP');
    } else {
        formulaState.streak = 0;
    }
    const action = document.getElementById('continue-btn');
    action.className = allCorrect ? 'next-correct' : 'next-incorrect';
    action.textContent = 'Fortsæt';
    action.disabled = false;
    updateFormulaStats();
}
