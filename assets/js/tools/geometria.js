"use strict";
(M => {
  const { tools, practice, Q, q, ONE, ZERO, fail, exact, integer, choice, fmt, fq, fx, val, pq, fbig,
    qsqrt, surd, terminating, step, row, figure, rng, sup } = M;

  const UNITS = ["mm", "cm", "dm", "m", "km", "u"];
  const LITRES = { mm: q(1, 1000000), cm: q(1, 1000), dm: ONE, m: q(1000), km: q(1000000000000) };
  const positive = (raw, field, label) => exact(raw, field, label, { positive: true, digits: 12, max: 1e9 });
  const unitOf = v => choice(v.unidad, "unidad", "Unidad", UNITS);
  const u = (unit, power) => (unit === "u" ? "u" : unit) + (power > 1 ? sup(power) : "");

  // Valor exacto opcionalmente multiplicado por π o por una raíz: { q, pi, m }
  function exactText(x, unit, power, pi = false, m = 1n) {
    let core;
    if (m !== 1n) core = surd(x, m);
    else core = fx(x);
    if (pi) core = x.eq(ONE) ? "π" : x.isInt() || terminating(x) ? fx(x) + "π" : (x.n === 1n ? "" : x.n === -1n ? "−" : fbig(x.n)) + "π/" + fbig(x.d);
    const approx = x.toNumber() * (pi ? Math.PI : 1) * Math.sqrt(Number(m));
    const isExact = !pi && m === 1n && (x.isInt() || terminating(x));
    return { text: (isExact ? fx(x) : core + " ≈ " + fmt(approx, 8)) + " " + u(unit, power), approx, exact: isExact ? fx(x) : core };
  }
  const plain = (n, unit, power) => fmt(n, 8) + " " + u(unit, power);

  // ---------------- Teorema de Pitágoras ----------------
  tools["teorema-de-pitagoras"] = v => {
    const mode = choice(v.modo, "modo", "Lado que buscas", ["hipotenusa", "cateto"]);
    const unit = unitOf(v);
    const steps = [];
    let A, B, C, cText, sought;
    if (mode === "hipotenusa") {
      A = positive(v.a, "a", "Cateto a"); B = positive(v.b, "b", "Cateto b");
      const c2 = A.pow(2).add(B.pow(2));
      const s = qsqrt(c2);
      C = s.m === 1n ? s.c : null;
      cText = exactText(s.c, unit, 1, false, s.m);
      steps.push(step("En un triángulo rectángulo, el cuadrado de la hipotenusa es igual a la suma de los cuadrados de los catetos.", "c² = a² + b²"));
      steps.push(step("Sustituye los catetos.", "c² = " + pq(A) + "² + " + pq(B) + "² = " + fx(A.pow(2)) + " + " + fx(B.pow(2)) + " = " + fx(c2)));
      steps.push(step("Calcula la raíz cuadrada positiva" + (s.m !== 1n && !s.c.eq(ONE) ? " y simplifica el radical." : "."), "c = √" + fx(c2) + " = " + cText.text));
      sought = { label: "Hipotenusa c", text: cText.text, value: cText.approx };
      var legs = [A.toNumber(), B.toNumber()], hyp = cText.approx;
    } else {
      C = positive(v.c, "c", "Hipotenusa c"); A = positive(v.a, "a", "Cateto conocido a");
      if (A.cmp(C) >= 0) fail("a", "Cateto conocido: debe ser menor que la hipotenusa. En un triángulo rectángulo la hipotenusa es el lado mayor.");
      const b2 = C.pow(2).sub(A.pow(2));
      const s = qsqrt(b2);
      B = s.m === 1n ? s.c : null;
      const bText = exactText(s.c, unit, 1, false, s.m);
      steps.push(step("Despeja el cateto en el teorema de Pitágoras.", "b² = c² − a²"));
      steps.push(step("Sustituye los valores.", "b² = " + pq(C) + "² − " + pq(A) + "² = " + fx(C.pow(2)) + " − " + fx(A.pow(2)) + " = " + fx(b2)));
      steps.push(step("Calcula la raíz cuadrada positiva" + (s.m !== 1n && !s.c.eq(ONE) ? " y simplifica el radical." : "."), "b = √" + fx(b2) + " = " + bText.text));
      sought = { label: "Cateto b", text: bText.text, value: bText.approx };
      var legs = [A.toNumber(), bText.approx], hyp = C.toNumber();
    }
    const [la, lb] = legs;
    const area = la * lb / 2, perimeter = la + lb + hyp;
    const alpha = Math.atan2(la, lb) * 180 / Math.PI;
    steps.push(step("Comprobación: la suma de los cuadrados de los catetos coincide con el cuadrado de la hipotenusa.", fmt(la, 8) + "² + " + fmt(lb, 8) + "² ≈ " + fmt(la * la + lb * lb, 8) + " y " + fmt(hyp, 8) + "² ≈ " + fmt(hyp * hyp, 8)));
    steps.push(step("Resultado.", sought.label + " = " + sought.text));
    return {
      rows: [row(sought.label, sought.text), row("Área del triángulo", plain(area, unit, 2)), row("Perímetro", plain(perimeter, unit, 1)),
        row("Ángulos agudos", fmt(alpha, 6) + "° y " + fmt(90 - alpha, 6) + "°")],
      steps,
      figure: triangleFig(la, lb, hyp, mode === "hipotenusa" ? "c" : "b"),
    };
  };
  function triangleFig(a, b, c, unknown) {
    const fig = figure(360, 250, "Triángulo rectángulo con catetos de " + fmt(a, 6) + " y " + fmt(b, 6) + " e hipotenusa de " + fmt(c, 6));
    const s = Math.min(280 / b, 190 / a);
    const x0 = 40, y0 = 220, X = x0 + b * s, Y = y0 - a * s;
    fig.poly([[x0, y0], [X, y0], [x0, Y]], "fill");
    fig.rect(x0, y0 - 14, 14, 14, "marker");
    fig.text((x0 + X) / 2, y0 + 20, "b" + (unknown === "b" ? " = ?" : ""), unknown === "b" ? "label-strong" : "label");
    fig.text(x0 - 10, (y0 + Y) / 2, "a", "label", "end");
    fig.text((X + x0) / 2 + 14, (y0 + Y) / 2 - 8, "c" + (unknown === "c" ? " = ?" : ""), unknown === "c" ? "label-strong" : "label", "start");
    return fig;
  }
  practice["teorema-de-pitagoras"] = seed => {
    const r = rng(seed);
    const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29], [9, 40, 41]]);
    const k = r.pick([1, 1, 2, 3]);
    if (r.next() < 0.5) return { question: "Los catetos de un triángulo rectángulo miden " + a * k + " cm y " + b * k + " cm. ¿Cuánto mide la hipotenusa?", inputs: { modo: "hipotenusa", a: String(a * k), b: String(b * k), unidad: "cm" }, kind: "exact", expected: q(c * k) };
    return { question: "La hipotenusa mide " + c * k + " m y un cateto " + a * k + " m. ¿Cuánto mide el otro cateto?", inputs: { modo: "cateto", c: String(c * k), a: String(a * k), unidad: "m" }, kind: "exact", expected: q(b * k) };
  };

  // ---------------- Áreas de figuras planas ----------------
  const FIGURES = ["cuadrado", "rectangulo", "triangulo", "triangulo-lados", "circulo", "trapecio", "rombo", "paralelogramo", "poligono-regular", "elipse"];
  tools["areas-figuras"] = v => {
    const shape = choice(v.figura, "figura", "Figura", FIGURES);
    const unit = unitOf(v);
    const steps = [];
    const rows = [];
    let fig;
    const done = (formula, subst, A) => {
      steps.push(step("Fórmula del área.", formula));
      steps.push(step("Sustituye los datos y opera.", subst + " = " + A.text));
      rows.push(row("Área", A.text));
    };
    if (shape === "cuadrado") {
      const l = positive(v.l, "l", "Lado");
      done("A = l²", "A = " + fx(l) + "²", exactText(l.pow(2), unit, 2));
      rows.push(row("Perímetro", exactText(l.mul(4), unit, 1).text), row("Diagonal", exactText(l, unit, 1, false, 2n).text));
      fig = polyFig([[0, 0], [1, 0], [1, 1], [0, 1]], ["l", "l"], "Cuadrado de lado " + fx(l));
    } else if (shape === "rectangulo" || shape === "paralelogramo") {
      const b = positive(v.b, "b", "Base"), h = positive(v.h, "h", "Altura");
      done("A = b · h", "A = " + fx(b) + " · " + fx(h), exactText(b.mul(h), unit, 2));
      if (shape === "rectangulo") {
        const d = qsqrt(b.pow(2).add(h.pow(2)));
        rows.push(row("Perímetro", exactText(b.add(h).mul(2), unit, 1).text), row("Diagonal", exactText(d.c, unit, 1, false, d.m).text));
      } else rows.push(row("Nota", "El perímetro necesita la longitud de los lados oblicuos."));
      const r = Math.min(Math.max(h.toNumber() / b.toNumber(), 0.25), 1.6);
      fig = shape === "rectangulo" ? polyFig([[0, 0], [1, 0], [1, r], [0, r]], ["b", "h"], "Rectángulo de base " + fx(b) + " y altura " + fx(h))
        : polyFig([[0, 0], [1, 0], [1.3, r], [0.3, r]], ["b", "h"], "Paralelogramo de base " + fx(b) + " y altura " + fx(h), true);
    } else if (shape === "triangulo") {
      const b = positive(v.b, "b", "Base"), h = positive(v.h, "h", "Altura");
      done("A = (b · h) / 2", "A = (" + fx(b) + " · " + fx(h) + ") / 2", exactText(b.mul(h).div(2), unit, 2));
      rows.push(row("Nota", "La altura es la distancia perpendicular desde el vértice opuesto hasta la base."));
      const r = Math.min(Math.max(h.toNumber() / b.toNumber(), 0.3), 1.4);
      fig = polyFig([[0, 0], [1, 0], [0.4, r]], ["b", "h"], "Triángulo de base " + fx(b) + " y altura " + fx(h), true);
    } else if (shape === "triangulo-lados") {
      const a = positive(v.s1, "s1", "Lado a"), b = positive(v.s2, "s2", "Lado b"), c = positive(v.s3, "s3", "Lado c");
      for (const [x, y, z, f] of [[a, b, c, "s3"], [a, c, b, "s2"], [b, c, a, "s1"]]) {
        if (x.add(y).cmp(z) <= 0) fail(f, "Los lados no forman un triángulo: cada lado debe ser menor que la suma de los otros dos (desigualdad triangular).");
      }
      const s = a.add(b).add(c).div(2);
      const inside = s.mul(s.sub(a)).mul(s.sub(b)).mul(s.sub(c));
      const root = qsqrt(inside);
      const A = exactText(root.c, unit, 2, false, root.m);
      steps.push(step("Calcula el semiperímetro.", "s = (a + b + c) / 2 = (" + fx(a) + " + " + fx(b) + " + " + fx(c) + ") / 2 = " + fx(s)));
      steps.push(step("Aplica la fórmula de Herón.", "A = √(s(s − a)(s − b)(s − c))"));
      steps.push(step("Sustituye y opera.", "A = √(" + fx(s) + " · " + fx(s.sub(a)) + " · " + fx(s.sub(b)) + " · " + fx(s.sub(c)) + ") = √" + fx(inside) + " = " + A.text));
      rows.push(row("Área", A.text), row("Perímetro", exactText(a.add(b).add(c), unit, 1).text));
      const [x, y, z] = [a, b, c].map(t => t.toNumber());
      const cosC = (x * x + y * y - z * z) / (2 * x * y);
      const sides = [x, y, z].sort((p, w) => p - w);
      const type = Math.abs(sides[0] ** 2 + sides[1] ** 2 - sides[2] ** 2) < 1e-9 * sides[2] ** 2 ? "rectángulo" : sides[0] ** 2 + sides[1] ** 2 > sides[2] ** 2 ? "acutángulo" : "obtusángulo";
      rows.push(row("Tipo según sus ángulos", type));
      const angle = Math.acos(Math.max(-1, Math.min(1, cosC)));
      fig = polyFig([[0, 0], [1, 0], [Math.cos(angle) * y / x, Math.sin(angle) * y / x]], ["a", "", "b"], "Triángulo de lados " + fx(a) + "; " + fx(b) + " y " + fx(c), false, true);
    } else if (shape === "circulo") {
      const r = positive(v.r, "r", "Radio");
      done("A = π · r²", "A = π · " + fx(r) + "²", exactText(r.pow(2), unit, 2, true));
      rows.push(row("Longitud de la circunferencia", exactText(r.mul(2), unit, 1, true).text), row("Diámetro", exactText(r.mul(2), unit, 1).text));
      fig = figure(300, 220, "Círculo de radio " + fx(r));
      fig.circle(150, 110, 90, "fill"); fig.line(150, 110, 240, 110, "accent"); fig.circle(150, 110, 3, "point"); fig.text(195, 102, "r", "label");
    } else if (shape === "trapecio") {
      const B = positive(v.B, "B", "Base mayor"), b = positive(v.bm, "bm", "Base menor"), h = positive(v.h, "h", "Altura");
      if (b.cmp(B) > 0) fail("bm", "Base menor: no puede ser mayor que la base mayor. Intercambia los valores.");
      done("A = (B + b) · h / 2", "A = (" + fx(B) + " + " + fx(b) + ") · " + fx(h) + " / 2", exactText(B.add(b).mul(h).div(2), unit, 2));
      rows.push(row("Nota", "El perímetro necesita la longitud de los lados no paralelos."));
      const k = b.toNumber() / B.toNumber(), r = Math.min(Math.max(h.toNumber() / B.toNumber(), 0.25), 1.2);
      fig = polyFig([[0, 0], [1, 0], [0.5 + k / 2, r], [0.5 - k / 2, r]], ["B", "h"], "Trapecio de bases " + fx(B) + " y " + fx(b) + " y altura " + fx(h), true);
    } else if (shape === "rombo") {
      const D = positive(v.D, "D", "Diagonal mayor"), d = positive(v.d, "d", "Diagonal menor");
      done("A = (D · d) / 2", "A = (" + fx(D) + " · " + fx(d) + ") / 2", exactText(D.mul(d).div(2), unit, 2));
      const side = qsqrt(D.div(2).pow(2).add(d.div(2).pow(2)));
      steps.push(step("El lado se obtiene por Pitágoras con las semidiagonales.", "l = √((D/2)² + (d/2)²) = " + exactText(side.c, unit, 1, false, side.m).text));
      rows.push(row("Lado", exactText(side.c, unit, 1, false, side.m).text), row("Perímetro", exactText(side.c.mul(4), unit, 1, false, side.m).text));
      const r = Math.min(Math.max(d.toNumber() / D.toNumber(), 0.25), 1);
      fig = polyFig([[0, r / 2], [0.5, 0], [1, r / 2], [0.5, r]], [], "Rombo de diagonales " + fx(D) + " y " + fx(d));
    } else if (shape === "poligono-regular") {
      const n = integer(v.n, "n", "Número de lados", { min: 3, max: 1000 });
      const l = positive(v.l, "l", "Lado");
      const ln = l.toNumber();
      const apothem = ln / (2 * Math.tan(Math.PI / n));
      const P = l.mul(n);
      const area = P.toNumber() * apothem / 2;
      steps.push(step("Calcula el perímetro.", "P = n · l = " + n + " · " + fx(l) + " = " + fx(P)));
      steps.push(step("Calcula la apotema (distancia del centro al punto medio de un lado).", "ap = l / (2 · tan(180° / n)) = " + fx(l) + " / (2 · tan(" + fmt(180 / n, 6) + "°)) ≈ " + fmt(apothem, 8)));
      steps.push(step("Fórmula del área de un polígono regular.", "A = P · ap / 2"));
      steps.push(step("Sustituye los datos y opera.", "A = " + fx(P) + " · " + fmt(apothem, 8) + " / 2 ≈ " + plain(area, unit, 2)));
      rows.push(row("Área", "≈ " + plain(area, unit, 2)), row("Perímetro", exactText(P, unit, 1).text), row("Apotema", "≈ " + plain(apothem, unit, 1)), row("Ángulo interior", fmt(180 * (n - 2) / n, 8) + "°"));
      const pts = [];
      for (let i = 0; i < Math.min(n, 120); i++) { const t = -Math.PI / 2 + 2 * Math.PI * i / Math.min(n, 120); pts.push([0.5 + 0.5 * Math.cos(t), 0.5 + 0.5 * Math.sin(t)]); }
      fig = polyFig(pts, [], "Polígono regular de " + n + " lados");
    } else {
      const a = positive(v.ea, "ea", "Semieje mayor a"), b = positive(v.eb, "eb", "Semieje menor b");
      done("A = π · a · b", "A = π · " + fx(a) + " · " + fx(b), exactText(a.mul(b), unit, 2, true));
      const x = a.toNumber(), y = b.toNumber(), hR = ((x - y) / (x + y)) ** 2;
      const per = Math.PI * (x + y) * (1 + 3 * hR / (10 + Math.sqrt(4 - 3 * hR)));
      rows.push(row("Perímetro aproximado (Ramanujan)", "≈ " + plain(per, unit, 1)));
      fig = figure(320, 200, "Elipse de semiejes " + fx(a) + " y " + fx(b));
      const ry = 80 * Math.min(Math.max(y / x, 0.2), 1);
      fig.ellipse(160, 100, 130, ry, "fill"); fig.line(160, 100, 290, 100, "accent"); fig.line(160, 100, 160, 100 - ry, "accent");
      fig.text(225, 94, "a", "label"); fig.text(168, 100 - ry / 2, "b", "label", "start");
    }
    steps.push(step("Resultado.", "A " + (rows[0].value.startsWith("≈") ? "" : "= ") + rows[0].value));
    return { rows, steps, figure: fig };
  };

  function polyFig(points, labels, label, withHeight, scalene) {
    const fig = figure(340, 240, label);
    const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const s = Math.min(260 / (maxX - minX || 1), 170 / (maxY - minY || 1));
    const ox = (340 - (maxX - minX) * s) / 2, oy = 205;
    const P = ([x, y]) => [ox + (x - minX) * s, oy - (y - minY) * s];
    const pts = points.map(P);
    fig.poly(pts, "fill");
    if (labels[0]) fig.text((pts[0][0] + pts[1][0]) / 2, pts[0][1] + 20, labels[0], "label");
    if (withHeight && labels[1]) {
      const top = pts.reduce((a, b) => (b[1] < a[1] ? b : a));
      fig.line(top[0], top[1], top[0], pts[0][1], "dashed");
      fig.text(top[0] + 8, (top[1] + pts[0][1]) / 2, labels[1], "label", "start");
    } else if (labels[1]) {
      fig.text(pts[1][0] + 12, (pts[1][1] + pts[2][1]) / 2, labels[1], "label", "start");
    }
    if (scalene && labels[2]) fig.text((pts[0][0] + pts[2][0]) / 2 - 10, (pts[0][1] + pts[2][1]) / 2, labels[2], "label", "end");
    return fig;
  }
  practice["areas-figuras"] = seed => {
    const r = rng(seed);
    const kind = r.pick(["rectangulo", "triangulo", "trapecio", "rombo"]);
    if (kind === "rectangulo") { const b = r.int(3, 20), h = r.int(2, 15); return { question: "Calcula el área de un rectángulo de " + b + " cm de base y " + h + " cm de altura (en cm²).", inputs: { figura: kind, b: String(b), h: String(h), unidad: "cm" }, kind: "exact", expected: q(b * h) }; }
    if (kind === "triangulo") { const b = r.int(3, 20), h = r.int(2, 15); return { question: "Calcula el área de un triángulo de base " + b + " m y altura " + h + " m (en m²).", inputs: { figura: kind, b: String(b), h: String(h), unidad: "m" }, kind: "exact", expected: q(b * h, 2) }; }
    if (kind === "trapecio") { const B = r.int(8, 20), b = r.int(2, 7), h = r.int(2, 10); return { question: "Calcula el área de un trapecio de bases " + B + " cm y " + b + " cm y altura " + h + " cm (en cm²).", inputs: { figura: kind, B: String(B), bm: String(b), h: String(h), unidad: "cm" }, kind: "exact", expected: q((B + b) * h, 2) }; }
    const D = r.int(6, 20), d = r.int(2, 5); return { question: "Calcula el área de un rombo de diagonales " + D + " cm y " + d + " cm (en cm²).", inputs: { figura: kind, D: String(D), d: String(d), unidad: "cm" }, kind: "exact", expected: q(D * d, 2) };
  };

  // ---------------- Volúmenes de cuerpos geométricos ----------------
  const SOLIDS = ["cubo", "ortoedro", "cilindro", "cono", "esfera", "piramide"];
  tools["volumenes"] = v => {
    const solid = choice(v.cuerpo, "cuerpo", "Cuerpo geométrico", SOLIDS);
    const unit = unitOf(v);
    const steps = [];
    let V, A, extra = [], fig;
    if (solid === "cubo") {
      const l = positive(v.l, "l", "Arista");
      V = exactText(l.pow(3), unit, 3); A = exactText(l.pow(2).mul(6), unit, 2);
      steps.push(step("Volumen del cubo: arista al cubo.", "V = l³ = " + fx(l) + "³ = " + V.text));
      steps.push(step("Área total: seis caras cuadradas.", "A = 6 · l² = 6 · " + fx(l) + "² = " + A.text));
      fig = boxFig(1, 1, 1, "Cubo de arista " + fx(l), ["l", "l", "l"]);
    } else if (solid === "ortoedro") {
      const l = positive(v.l, "l", "Largo"), w = positive(v.w, "w", "Ancho"), h = positive(v.h, "h", "Alto");
      V = exactText(l.mul(w).mul(h), unit, 3); A = exactText(l.mul(w).add(l.mul(h)).add(w.mul(h)).mul(2), unit, 2);
      steps.push(step("Volumen del ortoedro (prisma rectangular): largo × ancho × alto.", "V = " + fx(l) + " · " + fx(w) + " · " + fx(h) + " = " + V.text));
      steps.push(step("Área total: suma de las seis caras, iguales dos a dos.", "A = 2(l·w + l·h + w·h) = 2(" + fx(l.mul(w)) + " + " + fx(l.mul(h)) + " + " + fx(w.mul(h)) + ") = " + A.text));
      const d = qsqrt(l.pow(2).add(w.pow(2)).add(h.pow(2)));
      extra.push(row("Diagonal del ortoedro", exactText(d.c, unit, 1, false, d.m).text));
      const mx = Math.max(l.toNumber(), w.toNumber(), h.toNumber());
      fig = boxFig(Math.max(l.toNumber() / mx, 0.2), Math.max(w.toNumber() / mx, 0.2), Math.max(h.toNumber() / mx, 0.2), "Ortoedro de " + fx(l) + " × " + fx(w) + " × " + fx(h), ["l", "w", "h"]);
    } else if (solid === "cilindro") {
      const r = positive(v.r, "r", "Radio"), h = positive(v.h, "h", "Altura");
      V = exactText(r.pow(2).mul(h), unit, 3, true); A = exactText(r.mul(r.add(h)).mul(2), unit, 2, true);
      steps.push(step("Volumen del cilindro: área de la base por la altura.", "V = π · r² · h = π · " + fx(r) + "² · " + fx(h) + " = " + V.text));
      steps.push(step("Área total: dos bases y la superficie lateral (un rectángulo de 2πr × h).", "A = 2πr² + 2πrh = 2πr(r + h) = " + A.text));
      extra.push(row("Área lateral", exactText(r.mul(h).mul(2), unit, 2, true).text));
      fig = roundFig("cilindro", "Cilindro de radio " + fx(r) + " y altura " + fx(h));
    } else if (solid === "cono") {
      const r = positive(v.r, "r", "Radio"), h = positive(v.h, "h", "Altura");
      V = exactText(r.pow(2).mul(h).div(3), unit, 3, true);
      const g = qsqrt(r.pow(2).add(h.pow(2)));
      const gNum = g.c.toNumber() * Math.sqrt(Number(g.m));
      const area = Math.PI * r.toNumber() * (r.toNumber() + gNum);
      A = { text: (g.m === 1n ? exactText(r.mul(r.add(g.c)), unit, 2, true).text : "≈ " + plain(area, unit, 2)) };
      steps.push(step("Volumen del cono: un tercio del cilindro con la misma base y altura.", "V = π · r² · h / 3 = π · " + fx(r) + "² · " + fx(h) + " / 3 = " + V.text));
      steps.push(step("Generatriz por Pitágoras.", "g = √(r² + h²) = √(" + fx(r.pow(2)) + " + " + fx(h.pow(2)) + ") = " + exactText(g.c, unit, 1, false, g.m).text));
      steps.push(step("Área total: base más superficie lateral.", "A = πr² + πrg = πr(r + g) = " + A.text));
      extra.push(row("Generatriz", exactText(g.c, unit, 1, false, g.m).text));
      fig = roundFig("cono", "Cono de radio " + fx(r) + " y altura " + fx(h));
    } else if (solid === "esfera") {
      const r = positive(v.r, "r", "Radio");
      V = exactText(r.pow(3).mul(4).div(3), unit, 3, true); A = exactText(r.pow(2).mul(4), unit, 2, true);
      steps.push(step("Volumen de la esfera.", "V = 4/3 · π · r³ = 4/3 · π · " + fx(r) + "³ = " + V.text));
      steps.push(step("Área de la superficie esférica.", "A = 4 · π · r² = 4 · π · " + fx(r) + "² = " + A.text));
      fig = roundFig("esfera", "Esfera de radio " + fx(r));
    } else {
      const l = positive(v.l, "l", "Lado de la base"), h = positive(v.h, "h", "Altura");
      V = exactText(l.pow(2).mul(h).div(3), unit, 3);
      const ap = qsqrt(h.pow(2).add(l.div(2).pow(2)));
      const apNum = ap.c.toNumber() * Math.sqrt(Number(ap.m));
      A = ap.m === 1n ? exactText(l.pow(2).add(l.mul(2).mul(ap.c)), unit, 2) : { text: "≈ " + plain(l.toNumber() ** 2 + 2 * l.toNumber() * apNum, unit, 2) };
      steps.push(step("Volumen de la pirámide: un tercio del área de la base por la altura.", "V = l² · h / 3 = " + fx(l) + "² · " + fx(h) + " / 3 = " + V.text));
      steps.push(step("Apotema de la pirámide (altura de cada cara triangular) por Pitágoras.", "ap = √(h² + (l/2)²) = " + exactText(ap.c, unit, 1, false, ap.m).text));
      steps.push(step("Área total: base cuadrada más cuatro triángulos.", "A = l² + 4 · (l · ap / 2) = l² + 2 · l · ap = " + A.text));
      extra.push(row("Apotema de la pirámide", exactText(ap.c, unit, 1, false, ap.m).text));
      fig = roundFig("piramide", "Pirámide de base cuadrada de lado " + fx(l) + " y altura " + fx(h));
    }
    const rows = [row("Volumen", V.text), row("Área total", A.text), ...extra];
    if (LITRES[unit]) {
      const litres = V.approx;
      rows.push(row("Capacidad", (V.text.includes("≈") ? "≈ " : "") + fmt(litres * LITRES[unit].toNumber(), 8) + " L"));
    }
    steps.push(step("Resultado.", "V = " + V.text));
    return { rows, steps, figure: fig };
  };
  function boxFig(l, w, h, label, names) {
    const fig = figure(340, 240, label);
    const s = 150, dx = w * s * 0.5, dy = w * s * 0.35;
    const x0 = 60, y0 = 210, L = l * s, H = h * s;
    const front = [[x0, y0], [x0 + L, y0], [x0 + L, y0 - H], [x0, y0 - H]];
    fig.poly([[x0, y0 - H], [x0 + L, y0 - H], [x0 + L + dx, y0 - H - dy], [x0 + dx, y0 - H - dy]], "fill-alt");
    fig.poly([[x0 + L, y0], [x0 + L + dx, y0 - dy], [x0 + L + dx, y0 - H - dy], [x0 + L, y0 - H]], "fill-dark");
    fig.poly(front, "fill");
    fig.text(x0 + L / 2, y0 + 20, names[0], "label");
    fig.text(x0 + L + dx / 2 + 12, y0 - dy / 2 + 4, names[1], "label", "start");
    fig.text(x0 - 10, y0 - H / 2, names[2], "label", "end");
    return fig;
  }
  function roundFig(kind, label) {
    const fig = figure(300, 250, label);
    if (kind === "cilindro") {
      fig.rect(80, 60, 140, 150, "fill"); fig.ellipse(150, 210, 70, 20, "fill-dark"); fig.ellipse(150, 60, 70, 20, "fill-alt");
      fig.line(150, 60, 220, 60, "accent"); fig.text(185, 52, "r", "label"); fig.line(235, 60, 235, 210, "dashed"); fig.text(245, 140, "h", "label", "start");
    } else if (kind === "cono") {
      fig.poly([[80, 210], [220, 210], [150, 40]], "fill"); fig.ellipse(150, 210, 70, 20, "fill-alt");
      fig.line(150, 40, 150, 210, "dashed"); fig.line(150, 210, 220, 210, "accent"); fig.text(185, 204, "r", "label"); fig.text(158, 130, "h", "label", "start"); fig.text(196, 120, "g", "label", "start");
    } else if (kind === "esfera") {
      fig.circle(150, 125, 95, "fill"); fig.ellipse(150, 125, 95, 26, "dashed"); fig.line(150, 125, 245, 125, "accent"); fig.circle(150, 125, 3, "point"); fig.text(198, 117, "r", "label");
    } else {
      fig.poly([[60, 200], [190, 200], [250, 160], [120, 160]], "fill-alt"); fig.poly([[60, 200], [190, 200], [155, 40]], "fill"); fig.poly([[190, 200], [250, 160], [155, 40]], "fill-dark");
      fig.line(155, 40, 155, 180, "dashed"); fig.text(162, 120, "h", "label", "start"); fig.text(125, 218, "l", "label");
    }
    return fig;
  }
  practice["volumenes"] = seed => {
    const r = rng(seed);
    if (r.next() < 0.5) { const l = r.int(2, 12), w = r.int(2, 10), h = r.int(2, 9); return { question: "Una caja tiene " + l + " cm de largo, " + w + " cm de ancho y " + h + " cm de alto. ¿Cuál es su volumen en cm³?", inputs: { cuerpo: "ortoedro", l: String(l), w: String(w), h: String(h), unidad: "cm" }, kind: "exact", expected: q(l * w * h) }; }
    const a = r.int(2, 12); return { question: "¿Cuál es el volumen de un cubo de " + a + " m de arista, en m³?", inputs: { cuerpo: "cubo", l: String(a), unidad: "m" }, kind: "exact", expected: q(a ** 3) };
  };
})(typeof EduMath !== "undefined" ? EduMath : require("../core.js"));
