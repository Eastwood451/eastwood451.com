// Differentiation exercises for Regelbygger. Every bank uses the same slot and tile
// format as the substitution exercises, so all three steps use the same answer key.
function buildDifferentiationProblems() {
    const polynomials = [
        ["x^2", "2x"], ["3x+1", "3"], ["5x-2", "5"], ["x^2+1", "2x"],
        ["2x^2+1", "4x"], ["x^3+2", "3x^2"], ["x^3+x", "3x^2+1"],
        ["x^4+1", "4x^3"], ["x^2-x", "2x-1"], ["x^3-2x", "3x^2-2"]
    ];
    const sine = { f: t => `\\sin(${t})`, df: t => `\\cos(${t})` };
    const cosine = { f: t => `\\cos(${t})`, df: t => `-\\sin(${t})` };
    const exponential = { f: t => `e^{${t}}`, df: t => `e^{${t}}` };
    const logarithm = { f: t => `\\ln(${t})`, df: t => `\\frac{1}{${t}}` };
    const root = { f: t => `\\sqrt{${t}}`, df: t => `\\frac{1}{2\\sqrt{${t}}}` };
    const fourthPower = {
        f: t => `(${t})^4`, df: t => `4(${t})^3`
    };
    const arctangent = {
        f: t => `\\arctan(${t})`, df: t => `\\frac{1}{1+(${t})^2}`
    };
    const commonFunctions = [sine, cosine, exponential, logarithm, root];
    const slot = (id, label, correct) => ({ id, label, correct });
    const sign = label => ({ label, fixed: true });
    const wrapFactor = tex => /[+-]/.test(tex) ? `(${tex})` : tex;
    function multiply(a, b) {
        if (a === "1") return b;
        if (b === "1") return a;
        return `${wrapFactor(a)}\\cdot ${wrapFactor(b)}`;
    }

    function stage(title, slots, distractors) {
        const answers = slots.filter(s => !s.fixed).map(s => s.correct);
        return { title, slots, tiles: [...new Set([...answers, ...distractors])] };
    }

    function problem(rule, expression, elements, skeleton, explanation) {
        return {
            label: "Differentier funktionen",
            expression: `\\frac{d}{dx}\\left[${expression}\\right]`,
            prompt: "Hvilken regel passer til udtrykkets opbygning?",
            correctRule: rule,
            rules: ["chain", "product", "quotient", "power"],
            elements, skeleton, explanation
        };
    }

    function chain(inner, dInner, outer) {
        const composed = outer.f(inner);
        const outerDerivative = outer.df(inner);
        const result = multiply(outerDerivative, dInner);
        const elements = stage("Find først den indre funktion og derefter den ydre", [
            slot("g_x", "u = g(x)", inner), slot("gprime_x", "g'(x)", dInner),
            slot("f_u", "f(u)", outer.f("u")), slot("fprime_u", "f'(u)", outer.df("u"))
        ], [composed, result]);
        const skeleton = stage("Kædereglen", [
            slot("outerDerivative", "f′(g(x))", outerDerivative), sign("\\cdot"),
            slot("innerDerivative", "g′(x)", dInner), sign("="), slot("result", "Resultat", result)
        ], [inner, outer.df("u")]);
        skeleton.formula = "\\frac{d}{dx}f(g(x))=f'(g(x))\\cdot g'(x)";
        return problem("chain", composed, elements, skeleton,
            `Sæt $u=${inner}$. Differentier den ydre funktion, indsæt $u=g(x)$, og gang med $g'(x)=${dInner}$.`);
    }

    function binary(rule, f, df, second) {
        const g = second.f("x"), dg = second.df("x");
        const product = rule === "product";
        const expression = product ? multiply(f, g) : `\\frac{${f}}{${g}}`;
        const left = multiply(df, g), right = multiply(f, dg);
        const elements = stage(product ? "Lad f være første faktor og g anden faktor" : "Lad f være tælleren og g nævneren", [
            slot("f", "f(x)", f), slot("g", "g(x)", g),
            slot("fprime", "f'(x)", df), slot("gprime", "g'(x)", dg)
        ], [`${df}+7`, `${g}+7`]);
        if (product) {
            const result = `${left}+${right}`;
            const skeleton = stage("Produktreglen", [
                slot("fprime", "f′", df), sign("\\cdot"), slot("g", "g", g), sign("+"),
                slot("f", "f", f), sign("\\cdot"), slot("gprime", "g′", dg), sign("="), slot("result", "Resultat", result)
            ], [left, right]);
            skeleton.formula = "(f\\cdot g)'=f'g+fg'";
            return problem(rule, expression, elements, skeleton,
                "Differentier én faktor ad gangen, behold den anden faktor, og læg de to led sammen.");
        }
        const bottom = g === "x" ? "x^2" : `\\left(${g}\\right)^2`;
        const result = `\\frac{${left}-${wrapFactor(right)}}{${bottom}}`;
        const skeleton = stage("Kvotientreglen", [
            sign("("), slot("topLeft", "f′g", left), sign("-"), slot("topRight", "fg′", right),
            sign(")"), sign("\\div"), slot("bottom", "g²", bottom), sign("="), slot("result", "Resultat", result)
        ], [g, `\\frac{${df}}{${dg}}`]);
        skeleton.formula = "\\left(\\frac{f}{g}\\right)'=\\frac{f'g-fg'}{g^2}";
        return problem(rule, expression, elements, skeleton,
            "Gang tællerens afledte med nævneren, træk tælleren gange nævnerens afledte fra, og del med nævneren i anden.");
    }

    function monomial(a, n) {
        const coefficient = a === 1 ? "" : a === -1 ? "-" : String(a);
        return n === 1 ? `${coefficient}x` : `${coefficient}x^{${n}}`;
    }

    function power(a, n) {
        const expression = monomial(a, n);
        const elements = stage("Find koefficienten og eksponenten", [
            slot("coefficient", "a", String(a)), slot("exponent", "n", String(n))
        ], [String(n - 1), String(n + 1), expression]);
        const skeleton = stage("Potensreglen", [
            slot("newCoefficient", "Ny koefficient", String(a * n)),
            slot("newExponent", "Ny eksponent", String(n - 1)),
            slot("result", "Resultat", monomial(a * n, n - 1))
        ], [expression, monomial(a, n - 1)]);
        skeleton.formula = "\\frac{d}{dx}(ax^n)=(a\\cdot n)x^{n-1}";
        return problem("power", expression, elements, skeleton,
            `Gang koefficienten $${a}$ med eksponenten $${n}$, og træk én fra eksponenten.`);
    }

    const identity = { f: t => t, df: () => "1" };
    const problems = [];
    for (const [f, df] of polynomials) {
        for (const outer of [...commonFunctions, fourthPower]) problems.push(chain(f, df, outer));
        for (const second of [...commonFunctions, arctangent]) problems.push(binary("product", f, df, second));
        for (const second of [...commonFunctions, identity]) problems.push(binary("quotient", f, df, second));
    }
    for (const a of [1, -1, 2, -3, 4, 5]) {
        for (const n of [-4, -3, -2, -1, 2, 3, 4, 5, 6, 8]) problems.push(power(a, n));
    }
    return problems;
}
