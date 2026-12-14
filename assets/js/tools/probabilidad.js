"use strict";
(M => {
  const { tools, practice, Q, q, ONE, ZERO, fail, exact, integer, choice, list, fmt, fq, fx, val, pq, fbig,
    factorial, digitsOf, step, row, figure, rng, readExact, clean, sup } = M;

  function prob(raw, field, label) {
    const text = clean(raw);
    const percent = /%$/.test(text);
    let p = exact(percent ? text.slice(0, -1) : text, field, label);
    if (percent) p = p.div(100);
    if (p.sign() < 0 || p.cmp(ONE) > 0) fail(field, label + ": una probabilidad está entre 0 y 1 (o entre 0 % y 100 %).");
    return p;
  }
  const pct = p => val(p.mul(100), 8) + " %";
  const pv = p => fq(p) + (p.isInt() ? "" : " " + (M.terminating(p) ? "= " : "≈ ") + fmt(p.toNumber(), 8));

  // ---------------- Probabilidad ----------------
  tools.probabilidad = v => {
    const mode = choice(v.modo, "modo", "Tipo de problema", ["simple", "dos", "binomial"]);
    if (mode === "simple") {
      const f = integer(v.favorables, "favorables", "Casos favorables", { min: 0, max: 1e12 });
      const n = integer(v.posibles, "posibles", "Casos posibles", { min: 1, max: 1e12 });
      if (f > n) fail("favorables", "Casos favorables: no pueden superar a los casos posibles.");
      const p = q(f, n);
      const steps = [
        step("Regla de Laplace (todos los resultados igual de probables): casos favorables entre casos posibles.", "P(A) = " + fbig(BigInt(f)) + " / " + fbig(BigInt(n)) + " = " + fq(p)),
        step("Exprésala como decimal y como porcentaje.", "P(A) " + (M.terminating(p) ? "= " : "≈ ") + fmt(p.toNumber(), 8) + " → " + pct(p)),
        step("Probabilidad del suceso contrario: 1 menos la probabilidad del suceso.", "P(no A) = 1 − " + fq(p) + " = " + fq(ONE.sub(p))),
        step("Resultado.", "P(A) = " + fq(p)),
      ];
      return {
        rows: [row("Probabilidad P(A)", pv(p)), row("En porcentaje", pct(p)), row("Suceso contrario P(no A)", pv(ONE.sub(p))), row("Proporción a favor : en contra", fbig(BigInt(f)) + " : " + fbig(BigInt(n - f)))],
        steps,
      };
    }
    if (mode === "dos") {
      const pA = prob(v.pa, "pa", "P(A)"), pB = prob(v.pb, "pb", "P(B)");
      const rel = choice(v.relacion, "relacion", "Relación entre A y B", ["independientes", "incompatibles", "conocida"]);
      let pAB;
      const steps = [];
      if (rel === "independientes") {
        pAB = pA.mul(pB);
        steps.push(step("Sucesos independientes: que ocurra uno no cambia la probabilidad del otro. La intersección es el producto.", "P(A ∩ B) = P(A) · P(B) = " + fq(pA) + " · " + fq(pB) + " = " + fq(pAB)));
      } else if (rel === "incompatibles") {
        if (pA.add(pB).cmp(ONE) > 0) fail("pb", "P(B): dos sucesos incompatibles no pueden sumar más de 1.");
        pAB = ZERO;
        steps.push(step("Sucesos incompatibles: no pueden ocurrir a la vez.", "P(A ∩ B) = 0"));
      } else {
        pAB = prob(v.pab, "pab", "P(A ∩ B)");
        const low = pA.add(pB).sub(ONE);
        if (pAB.cmp(pA) > 0 || pAB.cmp(pB) > 0) fail("pab", "P(A ∩ B): no puede ser mayor que P(A) ni que P(B).");
        if (pAB.cmp(low) < 0) fail("pab", "P(A ∩ B): con esas probabilidades debe ser al menos " + fq(low) + ", porque P(A ∪ B) no puede superar 1.");
        steps.push(step("Usa la probabilidad conocida de la intersección.", "P(A ∩ B) = " + fq(pAB)));
      }
      const pU = pA.add(pB).sub(pAB);
      steps.push(step("Regla de la suma: la unión resta la intersección para no contarla dos veces.", "P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = " + fq(pA) + " + " + fq(pB) + " − " + fq(pAB) + " = " + fq(pU)));
      const rows = [row("P(A ∩ B), ocurren los dos", pv(pAB)), row("P(A ∪ B), ocurre al menos uno", pv(pU)), row("Ninguno de los dos", pv(ONE.sub(pU)))];
      if (!pB.isZero()) {
        const c = pAB.div(pB);
        steps.push(step("Probabilidad condicionada: P(A | B) = P(A ∩ B) / P(B).", "(" + fq(pAB) + ") ÷ (" + fq(pB) + ") = " + fq(c)));
        rows.push(row("P(A | B)", pv(c)));
      } else rows.push(row("P(A | B)", "No definida porque P(B) = 0"));
      if (!pA.isZero()) rows.push(row("P(B | A)", pv(pAB.div(pA))));
      rows.push(row("Solo A", pv(pA.sub(pAB))), row("Solo B", pv(pB.sub(pAB))));
      steps.push(step("Resultado.", "P(A ∪ B) = " + fq(pU)));
      return { rows, steps, figure: venn(pA, pB, pAB) };
    }
    const n = integer(v.n, "n", "Número de ensayos n", { min: 1, max: 200 });
    const k = integer(v.k, "k", "Número de éxitos k", { min: 0, max: n });
    const p = prob(v.p, "p", "Probabilidad de éxito p");
    if (Math.max(M.digitsOf(p.n), M.digitsOf(p.d)) > 6) fail("p", "Probabilidad de éxito p: usa como máximo seis cifras en numerador y denominador.");
    const qv = ONE.sub(p);
    const C = (a, b) => factorial(a) / (factorial(b) * factorial(a - b));
    const term = i => new Q(C(n, i)).mul(p.pow(i)).mul(qv.pow(n - i));
    const exactK = term(k);
    let cdf = ZERO;
    for (let i = 0; i <= k; i++) cdf = cdf.add(term(i));
    const upper = ONE.sub(cdf).add(exactK);
    const mean = p.mul(n), variance = mean.mul(qv);
    const steps = [
      step("Distribución binomial B(n, p): n ensayos independientes con la misma probabilidad de éxito p.", "X ~ B(" + n + "; " + fq(p) + "), q = 1 − p = " + fq(qv)),
      step("Fórmula: número combinatorio por p elevado a los éxitos y q elevado a los fracasos.", "P(X = k) = C(n, k) · p^k · q^(n−k)"),
      step("Calcula el número combinatorio.", "C(" + n + ", " + k + ") = " + n + "! / (" + k + "! · " + (n - k) + "!) = " + fbig(C(n, k))),
      step("Sustituye.", "P(X = " + k + ") = " + fbig(C(n, k)) + " · " + pq(p) + sup(k) + " · " + pq(qv) + sup(n - k) + " ≈ " + fmt(exactK.toNumber(), 10)),
      step("Acumulada: suma las probabilidades de 0 a k éxitos.", "P(X ≤ " + k + ") ≈ " + fmt(cdf.toNumber(), 10)),
      step("Resultado.", "P(X = " + k + ") ≈ " + fmt(exactK.toNumber(), 10)),
    ];
    return {
      rows: [row("P(X = " + k + ")", "≈ " + fmt(exactK.toNumber(), 10)), row("En porcentaje", "≈ " + fmt(exactK.toNumber() * 100, 8) + " %"),
        row("P(X ≤ " + k + ")", "≈ " + fmt(cdf.toNumber(), 10)), row("P(X ≥ " + k + ")", "≈ " + fmt(upper.toNumber(), 10)),
        row("Media μ = n · p", val(mean)), row("Desviación típica σ = √(n · p · q)", "≈ " + fmt(Math.sqrt(variance.toNumber()), 10))],
      steps,
      figure: n <= 40 ? binomialFig(n, term, k) : null,
    };
  };
  function venn(pA, pB, pAB) {
    const fig = figure(360, 220, "Diagrama de Venn de A y B");
    fig.rect(10, 10, 340, 200, "frame");
    const sep = pAB.isZero() ? 150 : 90;
    fig.circle(180 - sep / 2, 110, 70, "venn-a"); fig.circle(180 + sep / 2, 110, 70, "venn-b");
    fig.text(180 - sep / 2 - 30, 60, "A", "label-strong"); fig.text(180 + sep / 2 + 30, 60, "B", "label-strong");
    fig.text(180 - sep / 2 - 25, 115, fmt(pA.sub(pAB).toNumber(), 4), "tick");
    fig.text(180 + sep / 2 + 25, 115, fmt(pB.sub(pAB).toNumber(), 4), "tick");
    if (!pAB.isZero()) fig.text(180, 115, fmt(pAB.toNumber(), 4), "tick");
    fig.text(330, 200, fmt(ONE.sub(pA.add(pB).sub(pAB)).toNumber(), 4), "tick", "end");
    return fig;
  }
  function binomialFig(n, term, k) {
    const values = Array.from({ length: n + 1 }, (_, i) => term(i).toNumber());
    const max = Math.max(...values);
    const fig = figure(420, 240, "Distribución de probabilidad binomial con n = " + n + "; la barra resaltada es k = " + k);
    const w = 380 / (n + 1);
    fig.line(20, 210, 400, 210, "axis");
    values.forEach((p, i) => {
      const h = 170 * p / max;
      fig.rect(20 + i * w + w * 0.1, 210 - h, w * 0.8, h, i === k ? "bar-strong" : "bar");
      if (n <= 20 || i % 5 === 0) fig.text(20 + i * w + w / 2, 226, String(i), "tick");
    });
    return fig;
  }
  practice.probabilidad = seed => {
    const r = rng(seed);
    const options = [
      ["Se lanza un dado de seis caras. ¿Cuál es la probabilidad de obtener un número par?", 3, 6],
      ["Se lanza un dado de seis caras. ¿Cuál es la probabilidad de sacar un número mayor que 4?", 2, 6],
      ["Una bolsa tiene 4 bolas rojas y 6 azules. ¿Probabilidad de sacar una roja?", 4, 10],
      ["Se extrae una carta de una baraja española de 40 cartas. ¿Probabilidad de que sea un as?", 4, 40],
      ["Se extrae una carta de una baraja española de 40 cartas. ¿Probabilidad de que sea de oros?", 10, 40],
      ["Se lanzan dos monedas. ¿Probabilidad de obtener dos caras?", 1, 4],
      ["Se lanzan dos dados. ¿Probabilidad de que la suma sea 7?", 6, 36],
      ["Una urna tiene 3 bolas blancas, 5 negras y 2 verdes. ¿Probabilidad de que salga verde?", 2, 10],
    ];
    const [text, f, n] = r.pick(options);
    return { question: text + " Escríbela como fracción.", inputs: { modo: "simple", favorables: String(f), posibles: String(n) }, kind: "exact", expected: q(f, n) };
  };

  // ---------------- Combinatoria ----------------
  function big(b) {
    const d = digitsOf(b);
    if (d <= 60) return fbig(b);
    const s = M.babs(b).toString();
    return "≈ " + s[0] + "," + s.slice(1, 7) + " × 10" + sup(d - 1) + " (" + d + " cifras)";
  }
  const product = (from, count) => {
    let r = 1n;
    for (let i = 0; i < count; i++) r *= BigInt(from - i);
    return r;
  };
  tools.combinatoria = v => {
    const type = choice(v.tipo, "tipo", "Tipo de agrupación", ["permutaciones", "permutaciones-repeticion", "variaciones", "variaciones-repeticion", "combinaciones", "combinaciones-repeticion"]);
    const steps = [];
    let result, name;
    if (type === "permutaciones-repeticion") {
      const reps = list(v.repeticiones, "repeticiones", "Repeticiones de cada elemento", { min: 1, max: 30, each: { integer: true, min: 1, max: 1000 } }).map(x => Number(x.n));
      const n = reps.reduce((a, b) => a + b, 0);
      if (n > 1000) fail("repeticiones", "Repeticiones: el total de elementos no puede superar 1000.");
      const den = reps.reduce((a, b) => a * factorial(b), 1n);
      result = factorial(n) / den;
      name = "Permutaciones con repetición";
      steps.push(step("Ordenas " + n + " elementos en los que algunos se repiten. Divide entre las ordenaciones de cada grupo de elementos iguales.", "PR = n! / (" + reps.map(r => r + "!").join(" · ") + ") = " + n + "! / (" + reps.map(r => r + "!").join(" · ") + ")"));
      steps.push(step("Calcula.", big(factorial(n)) + " / " + big(den) + " = " + big(result)));
    } else {
      const n = integer(v.n, "n", "Número de elementos n", { min: type.endsWith("repeticion") ? 1 : 0, max: 1000 });
      if (type === "permutaciones") {
        result = factorial(n);
        name = "Permutaciones";
        steps.push(step("Ordenas todos los elementos: importa el orden y no se repiten. Es el factorial de n.", "P(" + n + ") = " + n + "! = " + (n <= 12 && n > 1 ? Array.from({ length: n }, (_, i) => n - i).join(" · ") + " = " : "") + big(result)));
      } else {
        const k = integer(v.k, "k", "Elementos por grupo k", { min: 0, max: type.endsWith("repeticion") ? 1000 : n });
        if (!type.endsWith("repeticion") && k > n) fail("k", "Elementos por grupo: sin repetición, k no puede superar a n.");
        if (type === "variaciones") {
          result = product(n, k);
          name = "Variaciones sin repetición";
          steps.push(step("Importa el orden y no se repiten: n · (n − 1) · … hasta k factores.", "V(" + n + ", " + k + ") = " + n + "! / (" + n + " − " + k + ")! = " + (k <= 12 && k > 0 ? Array.from({ length: k }, (_, i) => n - i).join(" · ") + " = " : "") + big(result)));
        } else if (type === "variaciones-repeticion") {
          result = BigInt(n) ** BigInt(k);
          name = "Variaciones con repetición";
          steps.push(step("Importa el orden y se pueden repetir: n opciones en cada una de las k posiciones.", "VR(" + n + ", " + k + ") = " + n + sup(k) + " = " + big(result)));
        } else if (type === "combinaciones") {
          result = product(n, k) / factorial(k);
          name = "Combinaciones sin repetición";
          steps.push(step("No importa el orden y no se repiten: número combinatorio «n sobre k».", "C(" + n + ", " + k + ") = " + n + "! / (" + k + "! · " + (n - k) + "!)"));
          if (k <= 12) steps.push(step("Simplifica: queda el producto de k factores decrecientes entre k!.", "(" + (k ? Array.from({ length: k }, (_, i) => n - i).join(" · ") : "1") + ") / (" + (k ? Array.from({ length: k }, (_, i) => k - i).join(" · ") : "1") + ")" + " = " + big(product(n, k)) + " / " + big(factorial(k)) + " = " + big(result)));
          else steps.push(step("Calcula.", "C(" + n + ", " + k + ") = " + big(result)));
        } else {
          const m = n + k - 1;
          result = product(m, k) / factorial(k);
          name = "Combinaciones con repetición";
          steps.push(step("No importa el orden y se pueden repetir: equivale a combinaciones de n + k − 1 elementos tomados de k en k.", "CR(" + n + ", " + k + ") = C(" + n + " + " + k + " − 1, " + k + ") = C(" + m + ", " + k + ") = " + big(result)));
        }
      }
    }
    steps.push(step("Resultado.", name + " = " + big(result)));
    const rows = [row(name, big(result))];
    if (digitsOf(result) > 60) rows.push(row("Número exacto de cifras", String(digitsOf(result))));
    else if (digitsOf(result) > 6) rows.push(row("Notación científica", M.sci(Number(result), 8)));
    return { rows, steps };
  };
  practice.combinatoria = seed => {
    const r = rng(seed);
    const n = r.int(5, 12), k = r.int(2, 4);
    const kind = r.pick(["combinaciones", "variaciones", "permutaciones"]);
    if (kind === "permutaciones") { const m = r.int(3, 7); return { question: "¿De cuántas formas pueden colocarse " + m + " libros distintos en una estantería?", inputs: { tipo: kind, n: String(m) }, kind: "exact", expected: new Q(factorial(m)) }; }
    if (kind === "variaciones") return { question: "En una carrera con " + n + " participantes, ¿de cuántas formas pueden repartirse los " + k + " primeros puestos?", inputs: { tipo: kind, n: String(n), k: String(k) }, kind: "exact", expected: new Q(product(n, k)) };
    return { question: "¿Cuántos grupos distintos de " + k + " personas se pueden formar con " + n + " personas?", inputs: { tipo: kind, n: String(n), k: String(k) }, kind: "exact", expected: new Q(product(n, k) / factorial(k)) };
  };
})(typeof EduMath !== "undefined" ? EduMath : require("../core.js"));
