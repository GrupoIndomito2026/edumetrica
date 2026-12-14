"use strict";
(M => {
  const { tools, practice, Q, q, ONE, ZERO, fail, exact, choice, fmt, fq, fx, val, pq, fbig, poly, sup, sub,
    qsqrt, surd, step, row, figure, plane, rng, babs } = M;

  // ---------------- Ecuación de primer grado ----------------
  const px = t => { const s = poly([[t, "x"]]); return /^−/.test(s) ? "(" + s + ")" : s; };
  tools["ecuacion-primer-grado"] = v => {
    const a = exact(v.a, "a", "Coeficiente a"), b = exact(v.b, "b", "Término b");
    const c = exact(v.c, "c", "Coeficiente c"), d = exact(v.d, "d", "Término d");
    const left = poly([[a, "x"], [b, ""]]), right = poly([[c, "x"], [d, ""]]);
    const A = a.sub(c), B = d.sub(b);
    const steps = [
      step("Ecuación que se resuelve.", left + " = " + right),
      step("Agrupa los términos con x en el primer miembro y los números en el segundo. Al cambiar de miembro, un término cambia de signo.", px(a) + " − " + px(c) + " = " + pq(d) + " − " + pq(b)),
      step("Reduce los términos semejantes.", poly([[A, "x"]]) + " = " + fx(B)),
    ];
    if (A.isZero()) {
      const identity = B.isZero();
      steps.push(step(identity ? "Queda 0 = 0, una igualdad que se cumple para cualquier valor de x." : "Queda 0 = " + fx(B) + ", una igualdad falsa: ningún valor de x la cumple.", identity ? "Infinitas soluciones" : "Sin solución"));
      return {
        rows: [row("Solución", identity ? "Infinitas soluciones (cualquier x)" : "Sin solución"), row("Tipo de ecuación", identity ? "Identidad: compatible indeterminada" : "Incompatible")],
        steps,
      };
    }
    const x = B.div(A);
    steps.push(step("Divide los dos miembros entre el coeficiente de x, " + fx(A) + ".", "x = " + fx(B) + " ÷ " + pq(A) + " = " + fq(x)));
    const L = a.mul(x).add(b), R = c.mul(x).add(d);
    steps.push(step("Comprobación: sustituye x = " + fq(x) + " en los dos miembros.", "Izquierda: " + pq(a) + " · " + (x.sign() < 0 || !x.isInt() ? "(" + fq(x) + ")" : fq(x)) + " + " + pq(b) + " = " + fq(L) + "\nDerecha: " + pq(c) + " · " + (x.sign() < 0 || !x.isInt() ? "(" + fq(x) + ")" : fq(x)) + " + " + pq(d) + " = " + fq(R)));
    steps.push(step("Resultado.", "x = " + fq(x)));
    const rows = [row("Solución", "x = " + fq(x))];
    if (!x.isInt()) rows.push(row("Valor decimal", val(x)));
    rows.push(row("Tipo de ecuación", "Compatible determinada: una única solución"));
    return { rows, steps };
  };
  practice["ecuacion-primer-grado"] = seed => {
    const r = rng(seed);
    const x = r.int(-9, 9), a = r.nonzero(-6, 9);
    let c = r.int(-5, 5);
    while (c === a) c = r.int(-5, 5);
    const b = r.int(-15, 15);
    const d = a * x + b - c * x;
    const inputs = { a: String(a), b: String(b), c: String(c), d: String(d) };
    return { question: "Resuelve: " + poly([[q(a), "x"], [q(b), ""]]) + " = " + poly([[q(c), "x"], [q(d), ""]]), inputs, kind: "exact", expected: q(x) };
  };

  // ---------------- Ecuación de segundo grado ----------------
  function rootsOf(a, b, c) {
    const D = b.mul(b).sub(q(4).mul(a).mul(c));
    const A = b.neg().div(a.mul(2));
    if (D.isZero()) return { D, A, kind: "double", roots: [A] };
    const s = qsqrt(D.abs());
    const B = s.c.div(a.mul(2).abs());
    if (D.sign() > 0) {
      if (s.m === 1n) return { D, A, B, m: 1n, kind: "rational", roots: [A.add(B), A.sub(B)] };
      return { D, A, B, m: s.m, kind: "irrational" };
    }
    return { D, A, B, m: s.m, kind: "complex" };
  }
  const surdTerm = (B, m) => surd(B, m);

  tools["ecuacion-segundo-grado"] = v => {
    const a = exact(v.a, "a", "Coeficiente a", { digits: 15 });
    const b = exact(v.b, "b", "Coeficiente b", { digits: 15 });
    const c = exact(v.c, "c", "Término independiente c", { digits: 15 });
    if (a.isZero()) fail("a", "Coeficiente a: si a = 0 la ecuación es de primer grado. Usa la calculadora de ecuaciones de primer grado.");
    const eq = poly([[a, "x²"], [b, "x"], [c, ""]]) + " = 0";
    const steps = [step("Identifica los coeficientes de la forma general ax² + bx + c = 0.", eq + "   →   a = " + fx(a) + ", b = " + fx(b) + ", c = " + fx(c))];
    if (b.isZero() && c.isZero()) steps.push(step("Ecuación incompleta sin b ni c: ax² = 0 solo se cumple para x = 0.", "x = 0 (doble)"));
    else if (c.isZero()) steps.push(step("Ecuación incompleta sin término independiente: también puede resolverse sacando factor común x.", "x(" + poly([[a, "x"], [b, ""]]) + ") = 0  →  x = 0  o  " + poly([[a, "x"], [b, ""]]) + " = 0"));
    else if (b.isZero()) steps.push(step("Ecuación incompleta sin término en x: también puede resolverse despejando x².", "x² = " + fq(c.neg().div(a))));
    const R = rootsOf(a, b, c);
    steps.push(step("Calcula el discriminante Δ = b² − 4ac.", "Δ = " + pq(b) + "² − 4 · " + pq(a) + " · " + pq(c) + " = " + fq(b.mul(b)) + " − " + pq(q(4).mul(a).mul(c)) + " = " + fq(R.D)));
    const verdict = R.D.sign() > 0 ? "Δ > 0: hay dos soluciones reales distintas." : R.D.isZero() ? "Δ = 0: hay una solución real doble." : "Δ < 0: no hay soluciones reales; las dos soluciones son números complejos conjugados.";
    steps.push(step(verdict, "Δ = " + fq(R.D)));
    steps.push(step("Aplica la fórmula general.", "x = (−b ± √Δ) / (2a) = (" + fx(b.neg()) + " ± √" + pq(R.D) + ") / " + pq(a.mul(2))));
    const rows = [];
    let solutionText;
    const vertexX = b.neg().div(a.mul(2));
    const vertexY = a.mul(vertexX.pow(2)).add(b.mul(vertexX)).add(c);
    let realRoots = [];
    if (R.kind === "double") {
      solutionText = "x = " + fq(R.A) + " (solución doble)";
      realRoots = [R.A.toNumber()];
      rows.push(row("Solución", solutionText));
      steps.push(step("Como Δ = 0, las dos soluciones coinciden.", "x = " + fx(b.neg()) + " / " + pq(a.mul(2)) + " = " + fq(R.A)));
    } else if (R.kind === "rational") {
      const [x1, x2] = R.roots;
      solutionText = "x₁ = " + fq(x1) + ", x₂ = " + fq(x2);
      realRoots = [x1.toNumber(), x2.toNumber()];
      steps.push(step("√Δ es exacta: √" + fq(R.D) + " = " + fq(qsqrt(R.D).c) + ". Calcula las dos soluciones.", "x₁ = (" + fx(b.neg()) + " + " + fq(qsqrt(R.D).c) + ") / " + pq(a.mul(2)) + " = " + fq(x1) + "\nx₂ = (" + fx(b.neg()) + " − " + fq(qsqrt(R.D).c) + ") / " + pq(a.mul(2)) + " = " + fq(x2)));
      rows.push(row("Soluciones", solutionText));
      if (!x1.isInt() || !x2.isInt()) rows.push(row("Valores decimales", "x₁ " + (M.terminating(x1) ? "= " : "≈ ") + fmt(x1.toNumber()) + "; x₂ " + (M.terminating(x2) ? "= " : "≈ ") + fmt(x2.toNumber())));
    } else {
      const head = R.A.isZero() ? "" : fq(R.A) + " ";
      const tail = surdTerm(R.B, R.m);
      if (R.kind === "irrational") {
        solutionText = "x = " + head + "± " + tail;
        const r1 = R.A.toNumber() + R.B.toNumber() * Math.sqrt(Number(R.m)), r2 = R.A.toNumber() - R.B.toNumber() * Math.sqrt(Number(R.m));
        realRoots = [r1, r2];
        steps.push(step("√Δ no es exacta: simplifica el radical y separa la parte racional.", "x = " + fq(R.A) + " ± " + tail));
        rows.push(row("Soluciones exactas", head ? "x₁ = " + head + "+ " + tail + ", x₂ = " + head + "− " + tail : "x₁ = " + tail + ", x₂ = −" + tail));
        rows.push(row("Valores aproximados", "x₁ ≈ " + fmt(r1) + "; x₂ ≈ " + fmt(r2)));
      } else {
        const imText = R.m === 1n ? (R.B.eq(ONE) ? "i" : R.B.isInt() ? fq(R.B) + "i" : "(" + fq(R.B) + ")i") : "(" + tail + ")i";
        solutionText = "x = " + head + "± " + imText;
        steps.push(step("√Δ con Δ negativo: √" + pq(R.D) + " = i·√" + fq(R.D.neg()) + ", donde i² = −1.", "x = " + fq(R.A) + " ± " + imText));
        rows.push(row("Soluciones reales", "No tiene"));
        rows.push(row("Soluciones complejas", head ? "x₁ = " + head + "+ " + imText + ", x₂ = " + head + "− " + imText : "x₁ = " + imText + ", x₂ = −" + imText));
      }
    }
    if (R.kind === "rational" || R.kind === "double") {
      const roots = R.kind === "double" ? [R.A, R.A] : R.roots;
      steps.push(step("Comprobación con las relaciones de Cardano-Vieta: x₁ + x₂ = −b/a y x₁ · x₂ = c/a.", "x₁ + x₂ = " + fq(roots[0].add(roots[1])) + " = " + fq(b.neg().div(a)) + "\nx₁ · x₂ = " + fq(roots[0].mul(roots[1])) + " = " + fq(c.div(a))));
      const factor = r => (r.isZero() ? "x" : "(x " + (r.sign() > 0 ? "− " : "+ ") + fq(r.abs()) + ")");
      const lead = a.eq(ONE) ? "" : a.eq(q(-1)) ? "−" : fx(a);
      rows.push(row("Forma factorizada", lead + (R.kind === "double" ? factor(R.A) + "²" : factor(roots[0]) + factor(roots[1]))));
    }
    steps.push(step("Resultado.", solutionText));
    rows.push(row("Discriminante", "Δ = " + fq(R.D)));
    rows.push(row("Vértice de la parábola", "(" + fx(vertexX) + "; " + fx(vertexY) + ")"));
    return { rows, steps, figure: parabola(a.toNumber(), b.toNumber(), c.toNumber(), vertexX.toNumber(), vertexY.toNumber(), realRoots) };
  };

  function parabola(a, b, c, h, k, roots) {
    const xs = [h, ...roots];
    let x0 = Math.min(...xs), x1 = Math.max(...xs);
    const spread = Math.max(x1 - x0, 2 / Math.sqrt(Math.abs(a)) + 0.5, 2);
    x0 -= spread * 0.6; x1 += spread * 0.6;
    const f = x => a * x * x + b * x + c;
    const ys = [f(x0), f(x1), k, 0];
    let y0 = Math.min(...ys), y1 = Math.max(...ys);
    const pad = (y1 - y0) * 0.12 || 1;
    y0 -= pad; y1 += pad;
    if (!roots.length) { if (a > 0) y0 = Math.min(y0, -pad); else y1 = Math.max(y1, pad); }
    const fig = figure(420, 300, "Gráfica de la parábola y = " + fmt(a, 6) + "x² + " + fmt(b, 6) + "x + " + fmt(c, 6) + (roots.length ? " con sus cortes con el eje x" : ", que no corta el eje x"));
    const P = plane(fig, { x0, x1, y0, y1 });
    const pts = [];
    for (let i = 0; i <= 120; i++) {
      const x = x0 + (x1 - x0) * i / 120;
      const y = f(x);
      if (y >= y0 - (y1 - y0) && y <= y1 + (y1 - y0)) pts.push([P.X(x), Math.max(0, Math.min(300, P.Y(y)))]);
    }
    fig.polyline(pts, "curve");
    for (const r of roots) { fig.circle(P.X(r), P.Y(0), 5, "point"); }
    fig.circle(P.X(h), P.Y(k), 4, "point-alt");
    fig.text(P.X(h), P.Y(k) + (a > 0 ? 18 : -10), "V", "label");
    return fig;
  }

  practice["ecuacion-segundo-grado"] = seed => {
    const r = rng(seed);
    const x1 = r.int(-6, 6), x2 = r.int(-6, 6), a = r.pick([1, 1, 1, 2, -1]);
    const b = -a * (x1 + x2), c = a * x1 * x2;
    const inputs = { a: String(a), b: String(b), c: String(c) };
    const expected = x1 === x2 ? [q(x1)] : [q(x1), q(x2)];
    return { question: "Resuelve " + poly([[q(a), "x²"], [q(b), "x"], [q(c), ""]]) + " = 0. Escribe las soluciones separadas por punto y coma" + (x1 === x2 ? " (si es doble, escríbela una vez)." : "."), inputs, kind: "set", expected };
  };

  // ---------------- Sistemas de ecuaciones lineales ----------------
  const VARS = ["x", "y", "z"];
  function readGrid(v, key, rows, cols, label) {
    const m = [];
    for (let i = 0; i < rows; i++) {
      const r = [];
      for (let j = 0; j < cols; j++) {
        const name = key + "_" + i + "_" + j;
        r.push(exact(v[name], name, label(i, j), { digits: 15 }));
      }
      m.push(r);
    }
    return m;
  }
  function det(m) {
    const n = m.length;
    if (n === 1) return m[0][0];
    if (n === 2) return m[0][0].mul(m[1][1]).sub(m[0][1].mul(m[1][0]));
    let total = ZERO;
    for (let j = 0; j < n; j++) {
      const minor = m.slice(1).map(r => r.filter((_, k) => k !== j));
      const term = m[0][j].mul(det(minor));
      total = j % 2 ? total.sub(term) : total.add(term);
    }
    return total;
  }
  function detText(m) {
    if (m.length === 2) return pq(m[0][0]) + " · " + pq(m[1][1]) + " − " + pq(m[0][1]) + " · " + pq(m[1][0]);
    const [a, b, c] = m[0], [d, e, f] = m[1], [g, h, i] = m[2];
    return pq(a) + "·" + pq(e) + "·" + pq(i) + " + " + pq(b) + "·" + pq(f) + "·" + pq(g) + " + " + pq(c) + "·" + pq(d) + "·" + pq(h) +
      " − " + pq(c) + "·" + pq(e) + "·" + pq(g) + " − " + pq(a) + "·" + pq(f) + "·" + pq(h) + " − " + pq(b) + "·" + pq(d) + "·" + pq(i);
  }
  // Reducción por filas exacta (Gauss-Jordan). Devuelve forma escalonada reducida, pivotes y operaciones.
  function rref(input, cols) {
    const m = input.map(r => r.slice());
    const ops = [];
    const pivots = [];
    let r = 0;
    for (let c = 0; c < cols && r < m.length; c++) {
      let p = r;
      while (p < m.length && m[p][c].isZero()) p++;
      if (p === m.length) continue;
      if (p !== r) { [m[p], m[r]] = [m[r], m[p]]; ops.push("F" + sub(r + 1) + " ↔ F" + sub(p + 1)); }
      const pv = m[r][c];
      if (!pv.eq(ONE)) { m[r] = m[r].map(x => x.div(pv)); ops.push("F" + sub(r + 1) + " ← F" + sub(r + 1) + " ÷ " + pq(pv)); }
      for (let i = 0; i < m.length; i++) {
        if (i === r || m[i][c].isZero()) continue;
        const f = m[i][c];
        m[i] = m[i].map((x, k) => x.sub(f.mul(m[r][k])));
        ops.push("F" + sub(i + 1) + " ← F" + sub(i + 1) + (f.sign() > 0 ? " − " : " + ") + (f.abs().eq(ONE) ? "" : fx(f.abs()) + "·") + "F" + sub(r + 1));
      }
      pivots.push(c);
      r++;
    }
    return { m, pivots, ops, rank: pivots.length };
  }
  const matrixText = m => m.map(r => r.map(fq));

  tools["sistemas-de-ecuaciones"] = v => {
    const n = Number(choice(v.n, "n", "Número de incógnitas", ["2", "3"]));
    const key = n === 2 ? "s2" : "s3";
    const aug = readGrid(v, key, n, n + 1, (i, j) => "Ecuación " + (i + 1) + ", " + (j < n ? "coeficiente de " + VARS[j] : "término independiente"));
    const A = aug.map(r => r.slice(0, n));
    const bcol = aug.map(r => r[n]);
    const vars = VARS.slice(0, n);
    const steps = [step("Sistema que se resuelve.", aug.map(r => poly(r.slice(0, n).map((c, j) => [c, vars[j]])) + " = " + fx(r[n])).join("\n"))];
    const D = det(A);
    steps.push(step("Calcula el determinante de la matriz de coeficientes" + (n === 3 ? " (regla de Sarrus)." : "."), "|A| = " + detText(A) + " = " + fq(D)));
    const rows = [];
    let solution = null;
    if (!D.isZero()) {
      solution = [];
      for (let j = 0; j < n; j++) {
        const Mj = A.map((r, i) => r.map((x, k) => (k === j ? bcol[i] : x)));
        const Dj = det(Mj);
        const xj = Dj.div(D);
        solution.push(xj);
        steps.push(step("Regla de Cramer para " + vars[j] + ": sustituye la columna de " + vars[j] + " por los términos independientes.", "Δ" + vars[j] + " = " + detText(Mj) + " = " + fq(Dj) + "\n" + vars[j] + " = Δ" + vars[j] + " / |A| = " + fq(Dj) + " / " + pq(D) + " = " + fq(xj)));
      }
      const checks = aug.map((r, i) => {
        const lhs = r.slice(0, n).reduce((s, c, j) => s.add(c.mul(solution[j])), ZERO);
        return "Ecuación " + (i + 1) + ": " + fq(lhs) + " = " + fx(r[n]) + (lhs.eq(r[n]) ? " ✓" : " ✗");
      });
      steps.push(step("Comprobación: sustituye la solución en cada ecuación.", checks.join("\n")));
      const text = vars.map((x, j) => x + " = " + fq(solution[j])).join(", ");
      steps.push(step("Resultado: sistema compatible determinado.", text));
      rows.push(row("Solución", text));
      if (solution.some(s => !s.isInt())) rows.push(row("Valores decimales", vars.map((x, j) => x + " " + (M.terminating(solution[j]) ? "= " : "≈ ") + fmt(solution[j].toNumber())).join("; ")));
      rows.push(row("Clasificación", "Compatible determinado (una única solución)"));
    } else {
      steps.push(step("El determinante es 0: Cramer no se puede aplicar. Se estudia el sistema por el método de Gauss y el teorema de Rouché-Frobenius.", ""));
      const rA = rref(A, n).rank;
      const R = rref(aug, n + 1);
      steps.push(step("Reduce la matriz ampliada por filas.", R.ops.join("\n") || "Sin operaciones", { matrix: matrixText(R.m) }));
      const rAug = R.rank;
      steps.push(step("Compara rangos: rango(A) = " + rA + ", rango(A|b) = " + rAug + ", número de incógnitas = " + n + ".", rA === rAug ? "rango(A) = rango(A|b) < " + n + " → infinitas soluciones" : "rango(A) ≠ rango(A|b) → sin solución"));
      if (rA !== rAug) {
        steps.push(step("Resultado: sistema incompatible.", "Sin solución"));
        rows.push(row("Solución", "Sin solución"), row("Clasificación", "Incompatible"));
      } else {
        const params = ["λ", "μ", "ν"];
        const free = vars.map((_, j) => j).filter(j => !R.pivots.includes(j));
        const names = {};
        free.forEach((j, k) => { names[j] = params[k]; });
        const parts = vars.map((x, j) => {
          if (free.includes(j)) return x + " = " + names[j];
          const r = R.pivots.indexOf(j);
          return x + " = " + poly([[R.m[r][n], ""], ...free.map(f => [R.m[r][f].neg(), names[f]])]);
        });
        const text = parts.join(", ") + " (" + free.map(j => names[j]).join(", ") + " ∈ ℝ)";
        steps.push(step("Resultado: sistema compatible indeterminado. Las incógnitas libres actúan como parámetros.", text));
        rows.push(row("Solución", "Infinitas soluciones"), row("Solución paramétrica", text), row("Clasificación", "Compatible indeterminado"));
      }
    }
    rows.push(row("Determinante |A|", fq(D)));
    return { rows, steps, figure: n === 2 ? lines(aug, solution) : null };
  };

  function lines(aug, solution) {
    const nums = aug.map(r => r.map(x => x.toNumber()));
    let cx = 0, cy = 0;
    if (solution) { cx = solution[0].toNumber(); cy = solution[1].toNumber(); }
    const span = Math.max(5, Math.abs(cx) * 0.6 + 3, Math.abs(cy) * 0.6 + 3);
    const box = { x0: cx - span, x1: cx + span, y0: cy - span * 0.75, y1: cy + span * 0.75 };
    const fig = figure(420, 300, solution ? "Las dos rectas se cortan en el punto solución (" + fmt(cx, 6) + "; " + fmt(cy, 6) + ")" : "Representación de las dos rectas del sistema");
    const P = plane(fig, box);
    nums.forEach(([a, b, c], i) => {
      const cls = i ? "curve-alt" : "curve";
      if (Math.abs(b) > 1e-12) {
        const y = x => (c - a * x) / b;
        fig.polyline([[P.X(box.x0), clampY(P.Y(y(box.x0)))], [P.X(box.x1), clampY(P.Y(y(box.x1)))]].map(p => p), cls);
      } else if (Math.abs(a) > 1e-12) {
        const x = c / a;
        fig.polyline([[P.X(x), P.Y(box.y0)], [P.X(x), P.Y(box.y1)]], cls);
      }
    });
    if (solution) fig.circle(P.X(cx), P.Y(cy), 5, "point");
    return fig;
    function clampY(y) { return Math.max(-2000, Math.min(2000, y)); }
  }

  practice["sistemas-de-ecuaciones"] = seed => {
    const r = rng(seed);
    const x = r.int(-6, 6), y = r.int(-6, 6);
    let a1, b1, a2, b2;
    do { a1 = r.nonzero(-5, 5); b1 = r.nonzero(-5, 5); a2 = r.nonzero(-5, 5); b2 = r.nonzero(-5, 5); } while (a1 * b2 - a2 * b1 === 0);
    const inputs = { n: "2", s2_0_0: String(a1), s2_0_1: String(b1), s2_0_2: String(a1 * x + b1 * y), s2_1_0: String(a2), s2_1_1: String(b2), s2_1_2: String(a2 * x + b2 * y) };
    return {
      question: "Resuelve el sistema: " + poly([[q(a1), "x"], [q(b1), "y"]]) + " = " + fmt(a1 * x + b1 * y) + "; " + poly([[q(a2), "x"], [q(b2), "y"]]) + " = " + fmt(a2 * x + b2 * y) + ". Escribe x; y.",
      inputs, kind: "pair", expected: [q(x), q(y)],
    };
  };

  // ---------------- Matrices y determinantes ----------------
  function triangulate(A) {
    const m = A.map(r => r.slice());
    const n = m.length, ops = [];
    let swaps = 0;
    for (let c = 0; c < n; c++) {
      let p = c;
      while (p < n && m[p][c].isZero()) p++;
      if (p === n) return { m, ops, swaps, zero: true };
      if (p !== c) { [m[p], m[c]] = [m[c], m[p]]; swaps++; ops.push("F" + sub(c + 1) + " ↔ F" + sub(p + 1) + " (el determinante cambia de signo)"); }
      for (let i = c + 1; i < n; i++) {
        if (m[i][c].isZero()) continue;
        const f = m[i][c].div(m[c][c]);
        m[i] = m[i].map((x, k) => x.sub(f.mul(m[c][k])));
        ops.push("F" + sub(i + 1) + " ← F" + sub(i + 1) + (f.sign() > 0 ? " − " : " + ") + (f.abs().eq(ONE) ? "" : fx(f.abs()) + "·") + "F" + sub(c + 1));
      }
    }
    return { m, ops, swaps, zero: false };
  }

  tools["matrices-determinantes"] = v => {
    const n = Number(choice(v.n, "n", "Tamaño de la matriz", ["2", "3", "4"]));
    const A = readGrid(v, "m" + n, n, n, (i, j) => "Fila " + (i + 1) + ", columna " + (j + 1));
    const steps = [step("Matriz A de orden " + n + ".", "", { matrix: matrixText(A) })];
    const D = det(A);
    if (n === 2) steps.push(step("Determinante de orden 2: producto de la diagonal principal menos producto de la diagonal secundaria.", "|A| = " + detText(A) + " = " + fq(D)));
    else if (n === 3) steps.push(step("Determinante de orden 3 por la regla de Sarrus: suma los tres productos en la dirección de la diagonal principal y resta los tres de la diagonal secundaria.", "|A| = " + detText(A) + " = " + fq(D)));
    else {
      const T = triangulate(A);
      steps.push(step("Determinante de orden 4 por el método de Gauss: haz ceros debajo de la diagonal. Sumar a una fila un múltiplo de otra no cambia el determinante.", T.ops.join("\n") || "La matriz ya es triangular", { matrix: matrixText(T.m) }));
      steps.push(step(T.zero ? "Aparece una columna sin pivote: el determinante es 0." : "El determinante de una matriz triangular es el producto de su diagonal" + (T.swaps ? ", cambiado de signo por cada intercambio de filas (" + T.swaps + ")." : "."), T.zero ? "|A| = 0" : "|A| = " + (T.swaps % 2 ? "−(" : "") + T.m.map((r, i) => pq(r[i])).join(" · ") + (T.swaps % 2 ? ")" : "") + " = " + fq(D)));
    }
    const rank = rref(A, n).rank;
    const rows = [row("Determinante", fq(D)), row("Rango", String(rank))];
    if (D.isZero()) {
      steps.push(step("Como |A| = 0, la matriz no tiene inversa (es singular).", "rango(A) = " + rank + " < " + n));
      rows.push(row("Inversa", "No existe porque el determinante es 0"));
    } else {
      const aug = A.map((r, i) => r.concat(A.map((_, j) => (i === j ? ONE : ZERO))));
      const R = rref(aug, n);
      const inv = R.m.map(r => r.slice(n));
      steps.push(step("Inversa por Gauss-Jordan: escribe (A | I) y reduce por filas hasta obtener (I | A⁻¹).", R.ops.join("\n"), { matrix: matrixText(R.m) }));
      const prod = A.map((r, i) => inv[0].map((_, j) => r.reduce((s, x, k) => s.add(x.mul(inv[k][j])), ZERO)));
      const identity = prod.every((r, i) => r.every((x, j) => x.eq(i === j ? ONE : ZERO)));
      steps.push(step("Comprobación: A · A⁻¹ = I" + (identity ? " ✓" : " ✗"), "", { matrix: matrixText(prod) }));
      rows.push(row("Inversa A⁻¹", "", { matrix: matrixText(inv) }));
    }
    rows.push(row("Traspuesta Aᵀ", "", { matrix: matrixText(A[0].map((_, j) => A.map(r => r[j]))) }));
    steps.push(step("Resultado.", "|A| = " + fq(D)));
    return { rows, steps };
  };
  practice["matrices-determinantes"] = seed => {
    const r = rng(seed);
    const vals = [r.int(-6, 9), r.int(-6, 9), r.int(-6, 9), r.int(-6, 9)];
    const inputs = { n: "2", m2_0_0: String(vals[0]), m2_0_1: String(vals[1]), m2_1_0: String(vals[2]), m2_1_1: String(vals[3]) };
    return { question: "Calcula el determinante de la matriz con filas (" + vals.slice(0, 2).map(x => fmt(x)).join(", ") + ") y (" + vals.slice(2).map(x => fmt(x)).join(", ") + ").", inputs, kind: "exact", expected: q(vals[0] * vals[3] - vals[1] * vals[2]) };
  };

  M.linear = { det, detText, rref, readGrid, matrixText };
})(typeof EduMath !== "undefined" ? EduMath : require("../core.js"));
