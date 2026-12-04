// ===== RULE BUILDER MODE =====
// A Dragonbox-inspired exercise: choose the right rule skeleton, then place parts.

const differentiationProblems = buildDifferentiationProblems();
const integrationProblems = [...buildSubstitutionProblems(), ...buildIntegrationProblems()];
const RULE_BUILDER_PROBLEMS = [...differentiationProblems, ...integrationProblems];

function substitutionTerm(role, tex) {
    return `\\class{sub-${role}}{${tex}}`;
}

function buildSubstitutionProblems() {
    const formula = [
        `\\int ${substitutionTerm("outer", `f(${substitutionTerm("u", "g(x)")})`)}\\,${substitutionTerm("du", "g'(x)\\,dx")}`,
        `=\\int ${substitutionTerm("outer", "f(u)")}\\,${substitutionTerm("du", "du")}`,
        `=${substitutionTerm("primitive", "F(u)+C")}`,
        `=${substitutionTerm("result", "F(g(x))+C")}`
    ];

    // Each inner function is paired with its derivative, and each outer function with its primitive.
    const innerFunctions = [
        ["x^2", "2x"],
        ["3x+1", "3"],
        ["5x-2", "5"],
        ["x^2+4", "2x"],
        ["2x^2+1", "4x"],
        ["x^3+2", "3x^2"],
        ["x^3+x", "(3x^2+1)"],
        ["x^4+1", "4x^3"],
        ["\\sin(x)", "\\cos(x)"],
        ["e^x+1", "e^x"]
    ];
    const outerFunctions = [
        { f: t => `\\cos(${t})`, primitive: t => `\\sin(${t})` },
        { f: t => `\\sin(${t})`, primitive: t => `-\\cos(${t})` },
        { f: t => `e^{${t}}`, primitive: t => `e^{${t}}` },
        { f: t => `\\frac{1}{${t}}`, primitive: t => `\\ln\\left|${t}\\right|` },
        { f: t => `\\sqrt{${t}}`, primitive: t => `\\frac{2}{3}\\left(${t}\\right)^{3/2}` },
        { f: t => `\\frac{1}{1+\\left(${t}\\right)^2}`, primitive: t => `\\arctan(${t})` }
    ];

    return innerFunctions.flatMap(([inner, derivative]) =>
        outerFunctions.map(({ f, primitive }) => {
            const du = `${derivative}\\,dx`;
            const outer = f("u");
            const composed = f(inner);
            const coloredComposite = substitutionTerm("outer", f(substitutionTerm("u", inner)));
            const integrand = `${substitutionTerm("du", derivative)} \\cdot ${coloredComposite}`;
            const primitiveU = `${primitive("u")}+C`;
            const result = `${primitive(inner)}+C`;
            return {
                label: "Integrer funktionen",
                expression: `\\int ${integrand}\\,${substitutionTerm("du", "dx")}`,
                prompt: "Hvordan skifter du til en indre variabel og dens differential?",
                correctRule: "substitution",
                rules: ["substitution", "byParts", "division", "linearity"],
                elements: {
                    title: "Identificer grundelementerne",
                    slots: [
                        { id: "u", role: "u", label: "u", correct: inner },
                        { id: "du", role: "du", label: "du", correct: du },
                        { id: "fu", role: "outer", label: "f(u)", correct: outer }
                    ],
                    tiles: [inner, du, outer, derivative, composed]
                },
                skeleton: {
                    title: "Substitution",
                    formula,
                    slots: [
                        { id: "u", role: "u", label: "u", correct: inner },
                        { id: "du", role: "du", label: "du", correct: du },
                        { id: "outer", role: "outer", label: "f(u)", correct: outer },
                        { id: "primitive", role: "primitive", label: "$\\int f(u)\\,du$", correct: primitiveU },
                        { id: "result", role: "result", label: "RESULTAT (tilbage i x)", correct: result }
                    ],
                    tiles: [inner, du, outer, primitiveU, result, `${primitive("x")}+C`]
                },
                explanation: `Sæt $u=${inner}$. Så er $du=${du}$, og integralet bliver $\\int ${outer}\\,du$.`
            };
        })
    );
}

const RULE_LABELS = {
    chain: "Kædereglen",
    ...Object.fromEntries(Object.entries(integrationMethods).map(([id, [name]]) => [id, name])),
    product: "Produktreglen",
    quotient: "Kvotientreglen",
    power: "Potensreglen"
};

var ruleBuilderAutoAdvanceTimeout = null;

const RULE_BUILDER_FILTER_KEY = 'calculus_rule_builder_filter';
const RULE_BUILDER_FILTERS = ['both', 'integration', 'differentiation'];
let selectedRuleBuilderFilter = 'both';

function loadRuleBuilderFilter() {
    try {
        const stored = localStorage.getItem(RULE_BUILDER_FILTER_KEY);
        if (RULE_BUILDER_FILTERS.includes(stored)) return stored;
    } catch (e) {}
    return 'both';
}

function saveRuleBuilderFilter(filter) {
    selectedRuleBuilderFilter = filter;
    try {
        localStorage.setItem(RULE_BUILDER_FILTER_KEY, filter);
    } catch (e) {}
}

function getRuleBuilderProblems(filter = selectedRuleBuilderFilter, method = "") {
    const pool = filter === 'integration' ? integrationProblems :
        filter === 'differentiation' ? differentiationProblems : RULE_BUILDER_PROBLEMS;
    return method ? pool.filter(p => p.correctRule === method) : pool.slice();
}

function selectedRuleBuilderProblems() {
    return getRuleBuilderProblems(selectedRuleBuilderFilter, document.getElementById('rule-method').value);
}

function updateMethodOptions() {
    const select = document.getElementById('rule-method');
    const previous = select.value;
    select.replaceChildren(new Option("Bland alle metoder", ""));
    const available = new Set(getRuleBuilderProblems().map(p => p.correctRule));
    for (const [id, title] of Object.entries(RULE_LABELS)) {
        if (available.has(id)) select.add(new Option(title, id));
    }
    select.value = available.has(previous) ? previous : "";
}

function updateRuleBuilderBadge() {
    const badge = document.getElementById('rule-builder-badge');
    if (!badge) return;
    const count = selectedRuleBuilderProblems().length;
    badge.textContent = count === 1 ? '1 opgave' : `${count} opgaver`;
}

function initRuleBuilderMenu() {
    selectedRuleBuilderFilter = loadRuleBuilderFilter();
    const container = document.getElementById('rule-builder-toggle-container');
    if (container) {
        const buttons = container.querySelectorAll('.toggle-btn');
        buttons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === selectedRuleBuilderFilter);
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const filter = btn.dataset.filter;
                if (!RULE_BUILDER_FILTERS.includes(filter)) return;
                saveRuleBuilderFilter(filter);
                buttons.forEach(b => b.classList.toggle('active', b === btn));
                updateMethodOptions();
                updateRuleBuilderBadge();
            });
        });
    }
    updateMethodOptions();
    document.querySelector('.rule-method-group').addEventListener('click', event => event.stopPropagation());
    document.getElementById('rule-method').addEventListener('change', updateRuleBuilderBadge);
    updateRuleBuilderBadge();
}

let ruleBuilderState = {
    problems: [],
    currentProblem: 0,
    xp: 0,
    streak: 0,
    maxStreak: 0,
    phase: "rule",
    selectedRule: null,
    selectedTile: null,
    placements: {}
};

function startRuleBuilder() {
    document.getElementById('formula-ref-btn').classList.add('hidden');
    ruleBuilderState.problems = shuffleArray(selectedRuleBuilderProblems());
    ruleBuilderState.currentProblem = 0;
    ruleBuilderState.xp = 0;
    ruleBuilderState.streak = 0;
    ruleBuilderState.maxStreak = 0;
    ruleBuilderState.phase = "rule";
    ruleBuilderState.selectedRule = null;
    ruleBuilderState.selectedTile = null;
    ruleBuilderState.placements = {};
    loadRuleBuilderProblem();
}

function loadRuleBuilderProblem() {
    if (ruleBuilderState.currentProblem >= ruleBuilderState.problems.length) {
        showRuleBuilderComplete();
        return;
    }

    hideFeedback();
    hideHint();
    hintBtn.classList.add('hidden');
    continueBtn.classList.remove('hidden');
    continueBtn.className = 'check';
    continueBtn.textContent = 'Tjek';
    continueBtn.disabled = true;

    const problem = getCurrentRuleBuilderProblem();
    ruleBuilderState.phase = "rule";
    ruleBuilderState.selectedRule = null;
    ruleBuilderState.selectedTile = null;
    ruleBuilderState.placements = {};

    document.getElementById('problem-label').textContent = problem.label;
    problemIntegral.innerHTML = `$$${problem.expression}$$`;
    typeset(problemIntegral);

    const graphContainer = document.getElementById('problem-graph');
    if (graphContainer) graphContainer.classList.add('hidden');

    updateRuleBuilderStats();
    renderRuleChoiceStep();
}

function getCurrentRuleBuilderProblem() {
    return ruleBuilderState.problems[ruleBuilderState.currentProblem];
}

function updateRuleBuilderStats() {
    heartsCount.textContent = '∞';
    xpCount.textContent = ruleBuilderState.xp;
    streakCount.textContent = ruleBuilderState.streak;
    const total = ruleBuilderState.problems.length || RULE_BUILDER_PROBLEMS.length;
    const pct = (ruleBuilderState.currentProblem / total) * 100;
    progressFill.style.width = pct + '%';
    progressLabel.textContent = `${Math.min(ruleBuilderState.currentProblem + 1, total)} / ${total}`;
}

function renderRuleChoiceStep() {
    const problem = getCurrentRuleBuilderProblem();
    stepPrompt.textContent = problem.prompt;
    choicesGrid.className = 'rule-builder-grid';
    choicesGrid.innerHTML = '';

    const intro = document.createElement('div');
    intro.className = 'rule-builder-note';
    intro.textContent = 'Start med at vælge det skelet, der passer til udtrykket.';
    choicesGrid.appendChild(intro);

    const ruleGrid = document.createElement('div');
    ruleGrid.className = 'rule-choice-grid';
    shuffleArray([...problem.rules]).forEach(rule => {
        const btn = document.createElement('button');
        btn.className = 'rule-choice-btn';
        btn.textContent = RULE_LABELS[rule] || rule;
        btn.dataset.rule = rule;
        btn.addEventListener('click', () => selectRuleSkeleton(btn, rule));
        ruleGrid.appendChild(btn);
    });
    choicesGrid.appendChild(ruleGrid);

    if (integrationMethods[problem.correctRule]) {
        const help = document.createElement('details');
        help.className = 'rule-method-help';
        const summary = document.createElement('summary');
        summary.textContent = 'Vis metoden trin for trin';
        const title = document.createElement('strong');
        title.textContent = RULE_LABELS[problem.correctRule];
        const guide = document.createElement('div');
        guide.innerHTML = problem.explanation;
        const formula = document.createElement('div');
        const steps = [].concat(problem.skeleton.formula);
        formula.textContent = steps.map(step => `$${step}$`).join(' ');
        const list = document.createElement('ol');
        const parts = document.createElement('li');
        parts.textContent = getSkeletonPartsEntries(problem).map(tex => `$${tex}$`).join(', ');
        list.appendChild(parts);
        for (const slot of problem.skeleton.slots.filter(s => !s.fixed)) {
            const item = document.createElement('li');
            item.textContent = `${slot.label} → $${slot.correct}$`;
            list.appendChild(item);
        }
        help.append(summary, title, guide, formula, list);
        choicesGrid.appendChild(help);
        help.addEventListener('toggle', () => { if (help.open) typeset(help); }, { once: true });
    }
}

function selectRuleSkeleton(btn, rule) {
    if (ruleBuilderState.phase !== "rule") return;
    choicesGrid.querySelectorAll('.rule-choice-btn').forEach(el => el.classList.remove('selected'));
    btn.classList.add('selected');
    ruleBuilderState.selectedRule = rule;
    continueBtn.disabled = false;
}


function getSkeletonPartsEntries(problem) {
    const elements = problem && problem.elements;
    if (!elements) return [];
    if (Array.isArray(elements.parts) && elements.parts.length) {
        return elements.parts.map(part => {
            if (part.display) return part.display;
            const label = part.label || '';
            const value = part.correct || '';
            return label && value ? `${label} = ${value}` : (label || value);
        }).filter(Boolean);
    }
    const slots = Array.isArray(elements.slots) ? elements.slots : [];
    return slots.map(slot => {
        const label = slot.label || '';
        const value = slot.correct || '';
        const entry = label && value ? `${label} = ${value}` : (label || value);
        return slot.role ? substitutionTerm(slot.role, entry) : entry;
    }).filter(Boolean);
}

function renderSkeletonPartsPanel(problem) {
    const entries = getSkeletonPartsEntries(problem);
    if (!entries.length) return null;

    const parts = document.createElement('aside');
    parts.className = 'skeleton-parts';
    parts.setAttribute('aria-label', 'Delene');

    const heading = document.createElement('h3');
    heading.className = 'skeleton-parts-title';
    heading.textContent = 'Delene';
    parts.appendChild(heading);

    const list = document.createElement('div');
    list.className = 'skeleton-parts-list';
    entries.forEach(tex => {
        const row = document.createElement('div');
        row.className = 'skeleton-parts-row';
        row.innerHTML = `$${tex}$`;
        list.appendChild(row);
    });
    parts.appendChild(list);
    return parts;
}

function renderSkeletonStep() {
    const problem = getCurrentRuleBuilderProblem();
    const skeleton = problem.skeleton;
    ruleBuilderState.phase = "slots";
    ruleBuilderState.selectedTile = null;
    ruleBuilderState.placements = {};

    hideFeedback();
    continueBtn.className = 'check';
    continueBtn.textContent = 'Tjek';
    continueBtn.disabled = true;
    stepPrompt.textContent = `Fyld skelettet: ${skeleton.title}`;
    choicesGrid.className = 'rule-builder-grid';
    choicesGrid.innerHTML = '';

    const board = document.createElement('div');
    board.className = 'skeleton-board';

    const partsPanel = renderSkeletonPartsPanel(problem);
    if (partsPanel) {
        board.classList.add('has-parts');
        board.appendChild(partsPanel);
    }

    const main = document.createElement('div');
    main.className = 'skeleton-main';

    const formula = document.createElement('div');
    formula.className = 'skeleton-formula';
    const steps = Array.isArray(skeleton.formula) ? skeleton.formula : [skeleton.formula];
    for (const step of steps) {
        const term = document.createElement('span');
        term.textContent = `$${step}$`;
        formula.appendChild(term);
    }
    main.appendChild(formula);

    const slots = document.createElement('div');
    slots.className = 'skeleton-slots';
    skeleton.slots.forEach(slot => {
        if (slot.fixed) {
            const fixed = document.createElement('div');
            fixed.className = 'skeleton-fixed';
            fixed.innerHTML = `$${slot.label}$`;
            slots.appendChild(fixed);
            return;
        }

        const drop = document.createElement('button');
        drop.className = 'skeleton-slot';
        drop.dataset.slot = slot.id;
        if (slot.role) drop.classList.add(`sub-${slot.role}`);
        drop.innerHTML = `<span class="slot-label">${slot.label}</span>`;
        drop.addEventListener('click', () => placeSelectedTile(slot.id));
        drop.addEventListener('dragover', onRuleBuilderDragOver);
        drop.addEventListener('drop', (e) => onRuleBuilderDrop(e, slot.id));
        slots.appendChild(drop);
    });
    main.appendChild(slots);
    board.appendChild(main);
    choicesGrid.appendChild(board);

    const tileBank = document.createElement('div');
    tileBank.className = 'tile-bank';
    shuffleArray([...skeleton.tiles]).forEach(tile => {
        const btn = document.createElement('button');
        btn.className = 'math-tile';
        btn.draggable = true;
        btn.dataset.value = tile;
        btn.innerHTML = `$${tile}$`;
        btn.addEventListener('click', () => selectMathTile(btn, tile));
        btn.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', tile);
            ruleBuilderState.selectedTile = tile;
        });
        tileBank.appendChild(btn);
    });
    choicesGrid.appendChild(tileBank);

    const footer = document.createElement('div');
    footer.className = 'rule-builder-note';
    footer.textContent = 'Tip: klik på en brik og derefter på en tom plads, eller træk brikken op.';
    choicesGrid.appendChild(footer);

    typeset(choicesGrid);
}

function selectMathTile(btn, tile) {
    if (ruleBuilderState.phase !== "slots" && ruleBuilderState.phase !== "elements") return;
    choicesGrid.querySelectorAll('.math-tile').forEach(el => el.classList.remove('selected'));
    btn.classList.add('selected');
    ruleBuilderState.selectedTile = tile;
}

function placeSelectedTile(slotId) {
    if (!ruleBuilderState.selectedTile) return;
    setRuleBuilderSlot(slotId, ruleBuilderState.selectedTile);
}

function onRuleBuilderDragOver(e) {
    e.preventDefault();
}

function onRuleBuilderDrop(e, slotId) {
    e.preventDefault();
    const value = e.dataTransfer.getData('text/plain') || ruleBuilderState.selectedTile;
    if (value) setRuleBuilderSlot(slotId, value);
}

function setRuleBuilderSlot(slotId, value) {
    ruleBuilderState.placements[slotId] = value;
    const slotEl = choicesGrid.querySelector(`[data-slot="${slotId}"]`);
    if (!slotEl) return;
    slotEl.classList.add('filled');
    slotEl.classList.remove('correct', 'incorrect');
    slotEl.innerHTML = `$${value}$`;
    typeset(slotEl);
    updateRuleBuilderCheckState();
}

function updateRuleBuilderCheckState() {
    if (ruleBuilderState.phase === "slots") {
        const skeleton = getCurrentRuleBuilderProblem().skeleton;
        const requiredSlots = skeleton.slots.filter(slot => !slot.fixed);
        continueBtn.disabled = requiredSlots.some(slot => !ruleBuilderState.placements[slot.id]);
    } else if (ruleBuilderState.phase === "elements") {
        const elements = getCurrentRuleBuilderProblem().elements;
        continueBtn.disabled = elements.slots.some(slot => !ruleBuilderState.placements[slot.id]);
    }
}

function onRuleBuilderContinue() {
    if (ruleBuilderState.phase === "rule") {
        checkRuleSkeletonChoice();
        return;
    }
    if (ruleBuilderState.phase === "feedback-rule") {
        renderElementsStep();
        return;
    }
    if (ruleBuilderState.phase === "elements") {
        checkRuleBuilderElements();
        return;
    }
    if (ruleBuilderState.phase === "feedback-elements") {
        renderSkeletonStep();
        return;
    }
    if (ruleBuilderState.phase === "slots") {
        checkRuleBuilderSlots();
        return;
    }
    if (ruleBuilderState.phase === "feedback-slots" || ruleBuilderState.phase === "feedback") {
        if (ruleBuilderAutoAdvanceTimeout) {
            clearTimeout(ruleBuilderAutoAdvanceTimeout);
            ruleBuilderAutoAdvanceTimeout = null;
        }
        advanceRuleBuilderProblem();
    }
}

function checkRuleSkeletonChoice() {
    const problem = getCurrentRuleBuilderProblem();
    const isCorrect = ruleBuilderState.selectedRule === problem.correctRule;

    if (isCorrect) {
        showFeedback(true, 'Korrekt skelet!', `${problem.explanation}<br><br>Klik på knappen for at identificere grundelementerne.`);
        continueBtn.className = 'next-correct';
        continueBtn.textContent = 'Identificer elementer';
        continueBtn.disabled = false;
        ruleBuilderState.phase = "feedback-rule";
        return;
    }

    ruleBuilderState.streak = 0;
    showFeedback(false, 'Prøv igen', integrationMethods[problem.correctRule]?.[2] || 'Se på den yderste regneoperation i funktionen.');
    shakeHearts();
    continueBtn.className = 'next-incorrect';
    continueBtn.textContent = 'Prøv igen';
    continueBtn.disabled = false;
    choicesGrid.querySelectorAll('.rule-choice-btn').forEach(btn => {
        if (btn.dataset.rule === ruleBuilderState.selectedRule) btn.classList.add('incorrect');
    });
    ruleBuilderState.selectedRule = null;
    setTimeout(() => {
        ruleBuilderState.phase = "rule";
        continueBtn.className = 'check';
        continueBtn.textContent = 'Tjek';
        continueBtn.disabled = true;
        choicesGrid.querySelectorAll('.rule-choice-btn').forEach(btn => btn.classList.remove('selected', 'incorrect'));
    }, 900);
    updateRuleBuilderStats();
}

function renderElementsStep() {
    const problem = getCurrentRuleBuilderProblem();
    const elements = problem.elements;
    ruleBuilderState.phase = "elements";
    ruleBuilderState.selectedTile = null;
    ruleBuilderState.placements = {};

    hideFeedback();
    continueBtn.className = 'check';
    continueBtn.textContent = 'Tjek';
    continueBtn.disabled = true;
    stepPrompt.textContent = elements.title;
    choicesGrid.className = 'rule-builder-grid';
    choicesGrid.innerHTML = '';

    const board = document.createElement('div');
    board.className = 'elements-board';

    const grid = document.createElement('div');
    grid.className = 'elements-grid';
    elements.slots.forEach(slot => {
        const row = document.createElement('div');
        row.className = 'elements-row';

        const label = document.createElement('div');
        label.className = 'elements-label';
        if (slot.role) label.classList.add(`sub-${slot.role}`);
        label.innerHTML = `$${slot.label} = $`;
        row.appendChild(label);

        const drop = document.createElement('button');
        drop.className = 'skeleton-slot element-slot';
        drop.dataset.slot = slot.id;
        if (slot.role) drop.classList.add(`sub-${slot.role}`);
        drop.innerHTML = `<span class="slot-label">?</span>`;
        drop.addEventListener('click', () => placeSelectedTile(slot.id));
        drop.addEventListener('dragover', onRuleBuilderDragOver);
        drop.addEventListener('drop', (e) => onRuleBuilderDrop(e, slot.id));
        row.appendChild(drop);

        grid.appendChild(row);
    });
    board.appendChild(grid);
    choicesGrid.appendChild(board);

    const tileBank = document.createElement('div');
    tileBank.className = 'tile-bank';
    shuffleArray([...elements.tiles]).forEach(tile => {
        const btn = document.createElement('button');
        btn.className = 'math-tile';
        btn.draggable = true;
        btn.dataset.value = tile;
        btn.innerHTML = `$${tile}$`;
        btn.addEventListener('click', () => selectMathTile(btn, tile));
        btn.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', tile);
            ruleBuilderState.selectedTile = tile;
        });
        tileBank.appendChild(btn);
    });
    choicesGrid.appendChild(tileBank);

    const footer = document.createElement('div');
    footer.className = 'rule-builder-note';
    footer.textContent = 'Tip: klik på en brik og derefter på en tom plads, eller træk brikken op.';
    choicesGrid.appendChild(footer);

    typeset(choicesGrid);
}

function checkRuleBuilderElements() {
    const problem = getCurrentRuleBuilderProblem();
    const elements = problem.elements;
    let allCorrect = true;

    elements.slots.forEach(slot => {
        const placed = ruleBuilderState.placements[slot.id];
        const slotEl = choicesGrid.querySelector(`[data-slot="${slot.id}"]`);
        const isCorrect = placed === slot.correct;
        if (!isCorrect) allCorrect = false;
        if (slotEl) slotEl.classList.add(isCorrect ? 'correct' : 'incorrect');
    });

    if (allCorrect) {
        showFeedback(true, 'Grundelementer fundet!', 'Flot! Klik på knappen for at gå videre til at placere dem i det endelige formel-skelet.');
        continueBtn.className = 'next-correct';
        continueBtn.textContent = 'Byg formel';
        continueBtn.disabled = false;
        ruleBuilderState.phase = "feedback-elements";
    } else {
        showFeedback(false, 'Næsten', 'Nogle af grundelementerne er ikke korrekte. Ret dem og prøv igen.');
        shakeHearts();
        continueBtn.className = 'next-incorrect';
        continueBtn.textContent = 'Ret felter';
        ruleBuilderState.phase = "elements";
        setTimeout(() => {
            choicesGrid.querySelectorAll('.skeleton-slot').forEach(slot => slot.classList.remove('correct', 'incorrect'));
            continueBtn.className = 'check';
            continueBtn.textContent = 'Tjek';
            updateRuleBuilderCheckState();
        }, 1000);
    }
}

function checkRuleBuilderSlots() {
    const problem = getCurrentRuleBuilderProblem();
    const skeleton = problem.skeleton;
    const requiredSlots = skeleton.slots.filter(slot => !slot.fixed);
    let allCorrect = true;

    requiredSlots.forEach(slot => {
        const placed = ruleBuilderState.placements[slot.id];
        const slotEl = choicesGrid.querySelector(`[data-slot="${slot.id}"]`);
        const isCorrect = placed === slot.correct;
        if (!isCorrect) allCorrect = false;
        if (slotEl) slotEl.classList.add(isCorrect ? 'correct' : 'incorrect');
    });

    ruleBuilderState.phase = "feedback";
    if (allCorrect) {
        const streakBonus = Math.min(ruleBuilderState.streak, 5);
        const xpGain = 20 + streakBonus * 2;
        ruleBuilderState.xp += xpGain;
        ruleBuilderState.streak++;
        ruleBuilderState.maxStreak = Math.max(ruleBuilderState.maxStreak, ruleBuilderState.streak);
        showFeedback(true, 'Skelettet holder!', `Alle dele sidder rigtigt.<br><br>${problem.explanation}`);
        showXpPop(`+${xpGain} XP`);
        continueBtn.className = 'next-correct';
        continueBtn.textContent = 'Fortsæt';
        continueBtn.disabled = false;
        ruleBuilderState.phase = "feedback-slots";
    } else {
        ruleBuilderState.streak = 0;
        showFeedback(false, 'Næsten', 'De røde felter passer ikke til rollen i skelettet. Flyt brikkerne og prøv igen.');
        shakeHearts();
        continueBtn.className = 'next-incorrect';
        continueBtn.textContent = 'Ret felter';
        ruleBuilderState.phase = "slots";
        setTimeout(() => {
            choicesGrid.querySelectorAll('.skeleton-slot').forEach(slot => slot.classList.remove('correct', 'incorrect'));
            continueBtn.className = 'check';
            continueBtn.textContent = 'Tjek';
            updateRuleBuilderCheckState();
        }, 1000);
    }
    updateRuleBuilderStats();
}

function advanceRuleBuilderProblem() {
    ruleBuilderState.currentProblem++;
    loadRuleBuilderProblem();
}

function showRuleBuilderComplete() {
    overlayIcon.textContent = '🏆';
    overlayTitle.textContent = 'Regelbygger klaret!';
    overlayMessage.innerHTML = `Flot bygget! Du fik <strong>${ruleBuilderState.xp} XP</strong> med en max streak på ${ruleBuilderState.maxStreak}.`;
    overlayBtn.textContent = 'Spil igen';
    overlayBtn.dataset.action = 'restart-rule-builder';
    overlay.classList.remove('hidden');

    progressFill.style.width = '100%';
    progressLabel.textContent = `${ruleBuilderState.problems.length} / ${ruleBuilderState.problems.length}`;
}

function onRuleBuilderOverlayAction() {
    document.getElementById('overlay').classList.add('hidden');
    startRuleBuilder();
}
