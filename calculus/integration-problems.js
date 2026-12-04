const integrationMethods = {
    integralPower: ["Potensreglen for integration", String.raw`\int x^n\,dx=\frac{x^{n+1}}{n+1}+C,\quad n\ne-1`,
        "Læg én til eksponenten, og del med den nye eksponent. Eksponenten −1 har sin egen logaritmeregel."],
    standard: ["Standardstamfunktioner", String.raw`F'(x)=f(x)\ \Longrightarrow\ \int f(x)\,dx=F(x)+C`,
        "Genkend standardformen. Kontrollér en stamfunktion ved at differentiere den, også når argumentet er skaleret."],
    logIntegral: ["Logaritmereglen", String.raw`\int \frac{g'(x)}{g(x)}\,dx=\ln|g(x)|+C`,
        "Sammenlign tælleren med nævnerens afledte. Der kan stå en konstant faktor til forskel. Arbejd på et interval uden nulpunkter i nævneren."],
    factor: ["Konstantfaktorreglen", String.raw`\int kf(x)\,dx=kF(x)+C`,
        "Flyt den konstante faktor uden for integralet. Integrer funktionen og gang faktoren på igen."],
    linearity: ["Sum- og differensreglen", String.raw`\int (f\pm g)\,dx=F\pm G+C`,
        "Del ved plus eller minus mellem leddene. Integrer hvert led, og behold fortegnet."],
    substitution: ["Substitution", String.raw`u=g(x),\quad du=g'(x)\,dx`,
        "Find et indre udtryk, hvis afledte også indgår. Skift til u, integrer, og sæt udtrykket for u tilbage."],
    byParts: ["Partiel integration", String.raw`\int u\,dv=uv-\int v\,du`,
        "Vælg u, så den afledte bliver enklere. Integrer den anden faktor til v, og træk restintegralet fra uv."],
    partialFractions: ["Partialbrøker", String.raw`\frac{P(x)}{(x+a)(x+b)}=\frac{A}{x+a}+\frac{B}{x+b}`,
        "Spalt en ægte rational brøk i enklere brøker. Gang med fællesnævneren for at bestemme tællerne, og integrer leddene."],
    division: ["Polynomiumsdivision", String.raw`\frac{P}{D}=Q+\frac{R}{D}`,
        "Når tællerens grad er mindst lige så høj som nævnerens, så divider først. Integrer kvotienten og restbrøken hver for sig."],
    completeSquare: ["Kvadratkomplettering", String.raw`x^2+2hx+h^2+a^2=(x+h)^2+a^2`,
        "Saml de to første led til et kvadrat. En positiv kvadratsum i nævneren leder til en arctan-stamfunktion."],
    trigIdentity: ["Trigonometriske identiteter", String.raw`\cos^2 t=\frac{1+\cos(2t)}2,\quad \sin^2 t=\frac{1-\cos(2t)}2`,
        "Omskriv produktet eller potensen med en trigonometrisk identitet. Vælg den omskrivning, der giver led, du kan integrere."],
    trigSub: ["Trigonometrisk substitution", String.raw`\sin^2 t+\cos^2 t=1,\quad 1+\tan^2 t=\sec^2 t`,
        "Match kvadratrodens form med sinus, tangens eller sekans. Vælg en gren med kendt fortegn, omskriv dx, og gå tilbage til x til sidst."],
    boundedSub: ["Substitution med grænser", String.raw`\int_a^b f(g(x))g'(x)\,dx=\int_{g(a)}^{g(b)} f(u)\,du`,
        "Omskriv både differentialet og integrationsgrænserne ved at indsætte de gamle endepunkter i u = g(x)."],
    definite: ["Analysens hovedsætning", String.raw`\int_a^b f(x)\,dx=F(b)-F(a)`,
        "Find en stamfunktion. Indsæt først den øvre og så den nedre grænse, og træk værdierne fra hinanden."],
    intervals: ["Intervalregler og symmetri", String.raw`\int_a^c f=\int_a^b f+\int_b^c f,\quad \int_b^a f=-\int_a^b f`,
        "Brug grænserne aktivt. Del et interval ved et skift i forskriften, vend grænser med fortegnsskift, eller brug lige og ulige symmetri."],
    improper: ["Uegentlige integraler", String.raw`\int_a^\infty f(x)\,dx=\lim_{R\to\infty}\int_a^R f(x)\,dx`,
        "Erstat en uendelig eller singulær grænse med en variabel. Integralet konvergerer netop, når den relevante grænseværdi er endelig."],
    midpoint: ["Midtpunktsreglen", String.raw`M_n=h\sum_{i=1}^{n} f((x_{i-1}+x_i)/2)`,
        "Brug højden i midten af hvert delinterval. Gang summen af højder med delintervallets bredde."],
    trapezoid: ["Trapezreglen", String.raw`T_n=\tfrac h2(y_0+2y_1+\cdots+2y_{n-1}+y_n)`,
        "Hvert delinterval er et trapez. De to yderste højder tæller én gang, og de indre højder tæller dobbelt."],
    simpson: ["Simpsons regel", String.raw`S_2=\tfrac h3(y_0+4y_1+y_2)`,
        "Brug et lige antal lige brede delintervaller. For to delintervaller er vægtene 1, 4 og 1."],
};

function buildIntegrationProblems() {
    const problems = [];
    const T = String.raw;
    const frac = (a, b) => T`\frac{${a}}{${b}}`;
    const integral = f => T`\int ${f}\,dx`;
    const bounded = (a, b, f) => T`\int_{${a}}^{${b}} ${f}\,dx`;
    const power = n => n === 0 ? "1" : n === 1 ? "x" : `x^{${n}}`;
    const primitives = {
        power: n => frac(power(n + 1), n + 1),
        log: g => T`\ln\left|${g}\right|`
    };

    // Labels and exact TeX values stay paired through identification, assembly and marking.
    function stage(title, pairs, extras, mathLabels) {
        const slots = pairs.map(([label, answer], i) => ({
            id: `part${i + 1}`, label: mathLabels ? `$${label}$` : label, correct: String(answer)
        }));
        return { title, slots, tiles: [...new Set([...slots.map(s => s.correct), ...extras.map(String)])] };
    }

    function add(rule, expression, prompt, identify, assemble, distractors, alternatives, detail, formula) {
        const [title, defaultFormula, guide] = integrationMethods[rule];
        const elements = stage("Identificer delene", identify, distractors.slice(0, 2), false);
        const skeleton = stage(title, assemble, distractors.slice(2), true);
        skeleton.formula = formula || defaultFormula;
        problems.push({
            label: "Integration", expression, prompt, correctRule: rule, rules: [rule, ...alternatives],
            elements, skeleton, explanation: guide + " " + detail
        });
    }

    // Six families and ten parameter choices give each method sixty exercises.
    for (let family = 0; family < 6; family++) {
        for (let k = 1; k <= 10; k++) {
            elementary(family, k);
            analytical(family, k);
            definiteProblems(family, k);
        }
    }
    return problems;

    function elementary(j, k) {
        const numerators = [2, -2, 1, -1, 1, -1];
        const denominators = [1, 1, 2, 2, 3, 3];
        const d = denominators[j];
        const m = numerators[j] + (Math.sign(numerators[j]) * d) * (k - 1);
        const exp = d === 1 ? String(m) : frac(m,d);
        const next = d === 1 ? String(m+d) : frac(m+d,d);
        const term = power(exp);
        const antiderivative = frac(power(next),next);
        add("integralPower", integral(term), "Hvilken regel ændrer eksponenten direkte?",
            [["n",exp],["n+1",next]], [["n+1",next],["F(x)",antiderivative+"+C"]],
            [m-1,"0",term+"+C",power(next)+"+C"], ["logIntegral","byParts","partialFractions"],
            `Her går eksponenten fra $${exp}$ til $${next}$.`);

        const a = k+1, ax = `${a}x`;
        const rows = [
            [T`\sin(${ax})`,T`-\cos(${ax})`], [T`\cos(${ax})`,T`\sin(${ax})`],
            [`e^{${ax}}`,`e^{${ax}}`], [T`\sec^2(${ax})`,T`\tan(${ax})`],
            [frac(1,`1+(${ax})^2`),T`\arctan(${ax})`],
            [frac(1,T`\sqrt{1-(${ax})^2}`),T`\arcsin(${ax})`]
        ];
        const [f, primitive] = rows[j];
        add("standard", integral(f), "Hvilken standardform kan du genkende direkte?",
            [["t",ax],["dt/dx",a]], [["dt/dx",a],["F(x)",frac(primitive,a)+"+C"]],
            ["x",a+1,primitive+"+C",T`${a}\cdot ${primitive}+C`], ["byParts","division","partialFractions"],
            `Den indre hældning er $${a}$, så den tilsvarende stamfunktion skal deles med $${a}$.`);

        const n = j+2, g = `x^{${n}}+${k}`, dg = `${n}x^{${n-1}}`;
        add("logIntegral", integral(frac(dg,g)), "Hvilken regel giver en logaritme direkte?",
            [["g(x)",g],["g'(x)",dg]], [["g(x)",g],["F(x)",primitives.log(g)+"+C"]],
            [k,frac(g,dg),T`\ln|${dg}|+C`,frac(1,g)+"+C"], ["byParts","integralPower","completeSquare"],
            `Tælleren er præcis den afledte af $${g}$.`);

        const bases = [["x^2",frac("x^3",3)],["x^3",frac("x^4",4)],["x^4",frac("x^5",5)],
            [T`\sin(x)`,T`-\cos(x)`],[T`\cos(x)`,T`\sin(x)`],["e^x","e^x"]];
        const [base, F] = bases[j];
        add("factor", integral(T`${a}\cdot ${base}`), "Hvilken regel flytter tallet uden for integraltegnet?",
            [["k",a],["f(x)",base]], [["k",a],["F(x)",F],["kF(x)+C",T`${a}\left(${F}\right)+C`]],
            ["x",a+2,frac(F,a)+"+C",F+"+C"], ["byParts","partialFractions","trigIdentity"],
            `Tallet $${a}$ er konstant, når du integrerer med hensyn til $x$.`);

        const op = j%2 === 0 ? "+" : "-";
        const second = j<2 ? ["e^x","e^x"] : j<4 ? [T`\cos(x)`,T`\sin(x)`] : [frac(1,"x"),primitives.log("x")];
        const first = power(k+1), firstF = primitives.power(k+1);
        add("linearity", integral(T`\left(${first}${op}${second[0]}\right)`), "Hvordan kan integralet deles op i to integraler?",
            [["f(x)",first],["g(x)",second[0]]], [["F(x)",firstF],["G(x)",second[1]],["H(x)",firstF+op+second[1]+"+C"]],
            [k,"0",firstF+(op==="+"?"-":"+")+second[1]+"+C",first+"+C"],
            ["substitution","division","byParts"], `Behold fortegnet $${op}$ mellem stamfunktionerne.`);
    }

    function analytical(j, k) {
        const a = k+1, ax = `${a}x`, exp = `e^{${ax}}`;
        const sin = T`\sin(${ax})`, cos = T`\cos(${ax})`;
        const log = T`\ln(x)`;
        // Each row gives the product, u, dv/dx, v, and one primitive of v u'.
        const parts = [
            [`x${exp}`,"x",exp,frac(exp,a),frac(exp,a*a)],
            [`x${sin}`,"x",sin,frac("-"+cos,a),frac("-"+sin,a*a)],
            [`x${cos}`,"x",cos,frac(sin,a),frac("-"+cos,a*a)],
            [power(a)+log,log,power(a),primitives.power(a),frac(power(a+1),(a+1)**2)],
            [T`\ln(${ax})`,T`\ln(${ax})`,"1","x","x"],
            [`x^2${exp}`,"x^2",exp,frac(exp,a),T`${frac(2* a+"x-2",a**3)}${exp}`]
        ];
        const [product,u,dv,v,rest] = parts[j];
        const uv = T`\left(${u}\right)\left(${v}\right)`;
        add("byParts", integral(product), "Hvilken metode gør én faktor enklere ved differentiation?",
            [["u",u],["dv/dx",dv]], [["v",v],[T`\int v\,du\;(C=0)`,rest],["F(x)",T`${uv}-\left(${rest}\right)+C`]],
            ["0",a+1,uv+"+C",T`${uv}+\left(${rest}\right)+C`], ["substitution","partialFractions","trigIdentity"],
            `Vælg $u=${u}$ og $dv=${dv}\\,dx$. `+(j===5?"I restintegralet bruges partiel integration én gang til.":"Find v, og træk en stamfunktion til restleddet fra uv."));

        const h = k, b = k+2, A = j+1, B = j+2;
        const s = `x+${h}`, t = `x+${b}`;
        let den, num, decomp, anti, basis, ansatz;
        if (j<2) {
            den = `(${s})(${t})`; num = `${A+B}x+${A*b+B*h}`;
            basis = t; decomp = frac(A,s)+"+"+frac(B,t);
            ansatz = frac("A",s)+"+"+frac("B",t);
            anti = `${A}${primitives.log(s)}+${B}${primitives.log(t)}`;
        } else if (j<4) {
            den = `(${s})^2`; num = `${A}x+${A*h+B}`;
            basis = den; decomp = frac(A,s)+"+"+frac(B,den);
            ansatz = frac("A",s)+"+"+frac("B",den);
            anti = `${A}${primitives.log(s)}-${frac(B,s)}`;
        } else {
            basis = "x^2+1"; den = `(${s})(${basis})`;
            num = `${A}x^2+${B}x+${A+B*h}`;
            decomp = frac(A,s)+"+"+frac(B,basis);
            ansatz = frac("A",s)+"+"+frac("Bx+D",basis);
            anti = T`${A}${primitives.log(s)}+${B}\arctan(x)`;
        }
        add("partialFractions", integral(frac(num,den)), "Hvordan kan den ægte brøk spaltes før integration?",
            [[T`D_1`,s],[T`D_2`,basis]], [["A",A],[T`\text{Spaltning}`,decomp],["F(x)",anti+"+C"]],
            [num,"0",frac(A,den),primitives.log(den)+"+C"], ["byParts","integralPower","division"],
            `Brug $${ansatz}$. Gang med fællesnævneren, og sammenlign koefficienterne.`, T`\frac{P(x)}{${den}}=${ansatz}`);

        const q = `x+${j+1}`, rem = j+2, numerator = `x^2+${k+j+1}x+${k*(j+1)+rem}`;
        const remainderTerm = frac(rem,s);
        const quotientPrimitive = frac("x^2",2)+`+${j+1}x`;
        add("division", integral(frac(numerator,s)), "Hvilken algebraisk metode finder kvotient og rest?",
            [["D(x)",s],["P(x)",numerator]], [["Q(x)",q],["R",rem],["F(x)",quotientPrimitive+"+"+rem+primitives.log(s)+"+C"]],
            [q,"0",quotientPrimitive+"+C",remainderTerm], ["partialFractions","trigIdentity","substitution"],
            `Divisionen giver $${q}+${remainderTerm}$. Integrer polynomiet og logaritmeleddet.`);

        const radius = j+1, sq = `(${s})^2+${radius**2}`;
        const expanded = `x^2+${2*k}x+${k*k+radius**2}`;
        const arctan = T`\arctan\left(${frac(s,radius)}\right)`;
        add("completeSquare", integral(frac(1,expanded)), "Hvilken omskrivning frembringer en kvadratsum i nævneren?",
            [["h",k],["a",radius]], [["D(x)",sq],["F(x)",frac(arctan,radius)+"+C"]],
            [expanded,radius+1,primitives.log(expanded)+"+C",frac(1,sq)+"+C"],
            ["division","byParts","trigIdentity"], `Skriv nævneren som $${sq}$, og brug arctan med den korrekte skala.`);

        const sin2 = T`\sin(${2*a}x)`, cos2 = T`\cos(${2*a}x)`;
        const identities = [
            [T`\sin^2(${ax})`,frac("1-"+cos2,2),frac("x",2)+"-"+frac(sin2,4*a)],
            [T`\cos^2(${ax})`,frac("1+"+cos2,2),frac("x",2)+"+"+frac(sin2,4*a)],
            [sin+cos,frac(sin2,2),"-"+frac(cos2,4*a)],
            [T`\sin^3(${ax})`,T`(1-\cos^2(${ax}))${sin}`,"-"+frac(cos,a)+"+"+frac(T`\cos^3(${ax})`,3*a)],
            [T`\cos^3(${ax})`,T`(1-\sin^2(${ax}))${cos}`,frac(sin,a)+"-"+frac(T`\sin^3(${ax})`,3*a)],
            [sin2+cos,frac(T`\sin(${3*a}x)+${sin}`,2),"-"+frac(T`\cos(${3*a}x)`,6*a)+"-"+frac(cos,2*a)]
        ];
        const [trig,rewrite,trigF] = identities[j];
        add("trigIdentity", integral(trig), "Hvilken metode omskriver de trigonometriske faktorer før integration?",
            [["t",ax],["dt/dx",a]], [["f(x)",rewrite],["F(x)",trigF+"+C"]],
            [a+1,"x",trig+"+C",rewrite+"+C"], ["division","partialFractions","completeSquare"],
            `Brug identiteten $${trig}=${rewrite}$ før du integrerer.`);

        const c = j%2+1, rad = a*a;
        const radical = T`\sqrt{${j<2 ? rad+"-x^2" : j<4 ? rad+"+x^2" : "x^2-"+rad}}`;
        const transformations = [
            [T`${a}\sin(t)`,T`${a}\cos(t)`,T`${a}\cos(t)`,String(c),T`${c}\arcsin(${frac("x",a)})`],
            [T`${a}\tan(t)`,T`${a}\sec^2(t)`,T`${a}\sec(t)`,T`${c}\sec(t)`,T`${c}\ln\left|x+${radical}\right|`],
            [T`${a}\sec(t)`,T`${a}\sec(t)\tan(t)`,T`${a}\tan(t)`,frac(c,a),T`${frac(c,a)}\arccos(${frac(a,"x")})`]
        ];
        const [change,jac,simplified,transformed,trigResult] = transformations[Math.floor(j/2)];
        const domain = j<2 ? `$|x|<${a}$` : j<4 ? "alle reelle x" : `$x>${a}$`;
        add("trigSub", integral(frac(c,j<4?radical:"x"+radical)), `Hvilket trigonometrisk variabelskift forenkler kvadratroden?`,
            [["x(t)",change],["dx/dt",jac]], [[T`\text{Kvadratrod}`,simplified],["f(t)",transformed],["F(x)",trigResult+"+C"]],
            ["t",String(a+1),radical+"+C",jac+"+C"], ["division","byParts","partialFractions"],
            `Brug $x=${change}$ på grenen for ${domain}. Efter reduktion er integralet $\\int ${transformed}\\,dt$.`);
    }

    function definiteProblems(j, k) {
        const n = j+1, lower = k, upper = k+1, poly = power(n), F = primitives.power(n);
        const value = frac(upper**(n+1)-lower**(n+1),n+1);
        add("definite", bounded(lower,upper,poly), "Hvilken regel giver integralets præcise værdi ud fra en stamfunktion?",
            [["a",lower],["b",upper]], [["F(x)",F],["F(b)",frac(upper**(n+1),n+1)],["F(b)-F(a)",value]],
            ["x","0",frac(upper**n-lower**n,n),"C"], ["improper","byParts","trapezoid"],
            `Brug $F(x)=${F}$. Begge grænser skal indsættes i den samme stamfunktion.`);

        const m = j+2, g = `x^2+${m}`, lo = m, hi = k*k+m;
        const uInt = bounded(lo,hi,"u^2").replace("\\,dx","\\,du");
        add("boundedSub", bounded(0,k,T`2x(${g})^2`), "Hvordan skifter du både variabel og grænser?",
            [["u",g],["du/dx","2x"]], [["u(0)",lo],[`u(${k})`,hi],[T`\text{Nyt integral}`,uInt],
            [T`\text{Værdi}`,frac(hi**3-lo**3,3)]], [k+1,"2",bounded(0,k,"u^2").replace("\\,dx","\\,du"),frac(hi**3,3)],
            ["byParts","improper","partialFractions"], `Indsæt begge x-grænser i $u=${g}$. Integrer derefter $u^2$ mellem de nye grænser.`);

        let interval, pieces, combination, exact, guidance, identity;
        if (j<2) {
            const exponent = j===0 ? 3 : 4;
            interval = bounded(-k,k,power(exponent)); pieces = [["a",k],["f(-x)",j===0?"-x^3":"x^4"]];
            combination = j===0 ? "0" : T`2${bounded(0,k,"x^4")}`;
            exact = j===0 ? "0" : frac(2*k**5,5);
            guidance = j===0 ? "Den ulige funktions bidrag på hver side af nul ophæver hinanden." : "Funktionen er lige, så bidraget på den positive halvdel tæller dobbelt.";
            identity = j===0 ? T`f(-x)=-f(x)\ \Rightarrow\ \int_{-a}^a f(x)\,dx=0` : T`f(-x)=f(x)\ \Rightarrow\ \int_{-a}^a f(x)\,dx=2\int_0^a f(x)\,dx`;
        } else if (j<4) {
            const b = k+j, cut = k;
            interval = bounded(0,b,T`|x-${cut}|`);
            pieces = [[T`x_{\text{skift}}`,cut],[T`f(x),\;x<${cut}`,`${cut}-x`]];
            combination = bounded(0,cut,`(${cut}-x)`)+"+"+bounded(cut,b,`(x-${cut})`);
            exact = frac(cut**2+j**2,2);
            guidance = `Ved $x=${cut}$ skifter udtrykket i absolutværdien fortegn. Læg arealerne af de to trekanter sammen.`;
        } else {
            interval = bounded(k+1,k,power(j)); pieces = [["a",k+1],["b",k]];
            combination = "-"+bounded(k,k+1,power(j)); exact = frac(k**(j+1)-(k+1)**(j+1),j+1);
            guidance = "Grænserne går baglæns. Byt dem om, og sæt minus foran integralet.";
        }
        add("intervals", interval, "Hvordan udnytter du intervallet, før du regner?",
            pieces, [[T`\text{Omskrivning}`,combination],[T`\text{Værdi}`,exact]],
            ["x","C",String(k+12),"1"], ["byParts","partialFractions","trigIdentity"], guidance, identity);

        let improperExpr, moving, truncation, limit, finite, tip;
        const c = k+1;
        if (j===0 || j===1) {
            const p = j===0 ? 2 : 1;
            const f = frac(1,power(p));
            improperExpr = bounded(c,T`\infty`,f); moving = T`R\to\infty`;
            truncation = bounded(c,"R",f);
            limit = j===0 ? T`\lim_{R\to\infty}\left(${frac(1,c)}-\frac1R\right)` : T`\lim_{R\to\infty}\ln(R/${c})`;
            finite = j===0 ? frac(1,c) : T`+\infty`;
            tip = j===0 ? "Bidraget 1/R går mod nul." : "Logaritmen vokser uden grænse, så integralet divergerer.";
        } else if (j===2 || j===3) {
            const f = j===2 ? frac(1,T`\sqrt{x}`) : frac(1,"x^2");
            improperExpr = bounded(0,c,f); moving = T`s\to0^+`;
            truncation = bounded("s",c,f);
            limit = j===2 ? T`\lim_{s\to0^+}2(\sqrt{${c}}-\sqrt{s})` : T`\lim_{s\to0^+}\left(\frac1s-${frac(1,c)}\right)`;
            finite = j===2 ? T`2\sqrt{${c}}` : T`+\infty`;
            tip = "Funktionen er ubegrænset ved nul. Tag den ensidige grænse efter integration.";
        } else if (j===4) {
            const f = `e^{-${c}x}`;
            improperExpr = bounded(0,T`\infty`,f); moving = T`R\to\infty`;
            truncation = bounded(0,"R",f);
            limit = T`\lim_{R\to\infty}${frac(`1-e^{-${c}R}`,c)}`;
            finite = frac(1,c); tip = "Den aftagende eksponentialfunktion går mod nul ved den øvre grænse.";
        } else {
            const f = frac(1,`(x-${c})^2`);
            improperExpr = bounded(0,c+1,f); moving = T`s\to ${c}^-`;
            truncation = bounded(0,"s",f); limit = T`\lim_{s\to ${c}^-}\left(${frac(1,`${c}-s`)}-${frac(1,c)}\right)`;
            finite = T`+\infty`; tip = `Del ved $x=${c}$. Allerede venstre del divergerer, så hele integralet divergerer.`;
        }
        add("improper", improperExpr, "Hvordan afgør du, om integralet har en endelig værdi?",
            [[T`\text{Grænseovergang}`,moving],[T`\text{Afkortet integral}`,truncation]],
            [[T`\text{Grænseudtryk}`,limit],[T`\text{Grænseværdi}`,finite],[T`\text{Afgørelse}`,finite===T`+\infty`?T`\text{divergerer}`:T`\text{konvergerer}`]],
            ["x","C",T`-\infty`,"0"], ["definite","trigIdentity","completeSquare"], tip,
            j===5 ? T`\int_a^b f=\int_a^c f+\int_c^b f` : j===2 || j===3 ? T`\int_a^b f=\lim_{s\to a^+}\int_s^b f\quad\text{eller}\quad\lim_{s\to b^-}\int_a^s f` : undefined);

        const methods = ["midpoint","trapezoid","simpson"];
        for (const [index, rule] of methods.entries()) {
            const a = index, h = j+1, b = a+2*h;
            const degree = j%3+2;
            const f = `x^{${degree}}+${k}`, y = x => x**degree+k;
            const x1 = a+h, ends = y(a)+y(b);
            let sum, estimate, nodes, weights;
            if (rule==="midpoint") {
                const mid1 = a+h/2, mid2 = a+3*h/2;
                nodes = [[T`m_1`,mid1],[T`m_2`,mid2]];
                sum = y(mid1)+y(mid2); estimate = String(h*sum); weights = "hS";
            } else {
                nodes = [["h",h],["x_1",x1]];
                const weight = rule==="trapezoid" ? 2 : 4;
                sum = ends+weight*y(x1); estimate = frac(h*sum,rule==="trapezoid"?2:3);
                weights = rule==="trapezoid" ? "hS/2" : "hS/3";
            }
            const cues = ["Brug højderne midt i to lige brede delintervaller.", "Forbind målepunkterne med rette linjer over to lige brede delintervaller.", "Tilpas en parabel gennem de tre punkter i to lige brede delintervaller."];
            add(rule, bounded(a,b,T`\left(${f}\right)`), cues[index]+" Hvilken tilnærmelsesmetode er det?",
                nodes, [[T`S_{\text{vægtet}}`,sum],[weights,estimate]],
                [b+1,"x",sum+1,String(-sum)], methods.filter(id=>id!==rule).concat("definite"),
                `Brug $h=${h}$ og $f(x)=${f}$. `+["Læg de to midtpunktshøjder sammen.","Vægt højderne med 1, 2 og 1.","Vægt højderne med 1, 4 og 1."][index]);
        }
    }
}
