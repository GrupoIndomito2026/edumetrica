"use strict";
(M => {
  const { tools, practice, Q, q, ONE, ZERO, fail, exact, integer, choice, list, readExact, fmt, fq, fx, val, pq, fbig,
    terminating, decExact, periodic, mixed, factorize, ffact, simplifyRoot, radical, surd, bgcd, blcm, babs, sup,
    step, row, figure, rng, digitsOf } = M;

  const decimalRows = v => {
    const p = periodic(v);
    return [row("Expresión decimal", p.text), row("Tipo de número decimal", p.kind)];
  };

  // ---------------- Porcentajes ----------------
  tools.porcentajes = v => {
    const mode = choice(v.modo, "modo", "Tipo de cálculo", ["parte", "tanto", "total"]);
    if (mode === "parte") {
      const p = exact(v.p, "p", "Porcentaje"), n = exact(v.n, "n", "Cantidad");
      const r = n.mul(p).div(100);
      return {
        rows: [row(fx(p) + " % de " + fx(n), val(r)), row("Como fracción", fq(r)), row("Porcentaje como decimal", val(p.div(100)))],
        steps: [
          step("Un porcentaje indica partes de cada 100. Escríbelo como fracción.", fx(p) + " % = " + fx(p) + "/100 = " + val(p.div(100))),
          step("Multiplica la cantidad por esa fracción.", fx(n) + " × " + fx(p) + " ÷ 100 = " + fx(n.mul(p)) + " ÷ 100"),
          step("Resultado: el " + fx(p) + " % de " + fx(n) + " es " + val(r) + ".", val(r)),
        ],
      };
    }
    if (mode === "tanto") {
      const a = exact(v.a, "a", "Parte"), b = exact(v.b, "b", "Total", { nonzero: true });
      const r = a.div(b).mul(100);
      return {
        rows: [row(fx(a) + " es este porcentaje de " + fx(b), val(r) + " %"), row("Proporción", fq(a.div(b))), row("Porcentaje como fracción", fq(r) + " %")],
        steps: [
          step("Divide la parte entre el total para obtener la proporción.", fx(a) + " ÷ " + pq(b) + " = " + val(a.div(b))),
          step("Multiplica por 100 para expresarla en porcentaje.", val(a.div(b)) + " × 100 = " + val(r)),
          step("Resultado: " + fx(a) + " representa el " + val(r) + " % de " + fx(b) + ".", val(r) + " %"),
        ],
      };
    }
    const a = exact(v.a, "a", "Parte conocida"), p = exact(v.p, "p", "Porcentaje", { nonzero: true });
    const r = a.mul(100).div(p);
    return {
      rows: [row("Total (100 %)", val(r)), row("Como fracción", fq(r)), row("Comprobación", fx(p) + " % de " + val(r) + " = " + fx(a))],
      steps: [
        step("Si la parte es el " + fx(p) + " % del total, entonces total × " + fx(p) + "/100 = " + fx(a) + ".", "T × " + fx(p) + " ÷ 100 = " + fx(a)),
        step("Despeja el total: multiplica la parte por 100 y divide entre el porcentaje.", "T = " + fx(a) + " × 100 ÷ " + pq(p) + " = " + fx(a.mul(100)) + " ÷ " + pq(p)),
        step("Resultado: el total es " + val(r) + ".", val(r)),
      ],
    };
  };
  practice.porcentajes = seed => {
    const r = rng(seed);
    const p = r.pick([5, 10, 12, 15, 20, 25, 30, 40, 50, 60, 75]);
    const n = r.int(2, 40) * 20;
    const inputs = { modo: "parte", p: String(p), n: String(n) };
    return { question: "Calcula el " + p + " % de " + n + ".", inputs, kind: "exact", expected: q(p * n, 100) };
  };

  // ---------------- Regla de tres ----------------
  tools["regla-de-tres"] = v => {
    const type = choice(v.tipo, "tipo", "Tipo de proporcionalidad", ["directa", "inversa"]);
    const a = exact(v.a, "a", "Valor A", { nonzero: true });
    const b = exact(v.b, "b", "Valor B", type === "inversa" ? { nonzero: true } : {});
    const c = exact(v.c, "c", "Valor C", type === "inversa" ? { nonzero: true } : {});
    const table = step("Organiza los datos: A y C son valores de la primera magnitud; B y x, de la segunda.", fx(a) + " → " + fx(b) + "   ·   " + fx(c) + " → x");
    if (type === "directa") {
      const x = b.mul(c).div(a), k = b.div(a);
      return {
        rows: [row("Valor de x", val(x)), row("Como fracción", fq(x)), row("Constante de proporcionalidad (B/A)", val(k))],
        steps: [table,
          step("En la proporcionalidad directa, si una magnitud se multiplica por un número, la otra también. Los cocientes son iguales.", fx(b) + "/" + pq(a) + " = x/" + pq(c)),
          step("Despeja x multiplicando en cruz.", "x = " + fx(b) + " × " + pq(c) + " ÷ " + pq(a) + " = " + fx(b.mul(c)) + " ÷ " + pq(a)),
          step("Resultado: x = " + val(x) + ".", "x = " + val(x)),
          step("Comprobación: el cociente entre las magnitudes se mantiene.", fx(b) + "/" + pq(a) + " = " + val(k) + " y " + val(x) + "/" + pq(c) + " = " + val(c.isZero() ? k : x.div(c))),
        ],
      };
    }
    const x = a.mul(b).div(c), k = a.mul(b);
    return {
      rows: [row("Valor de x", val(x)), row("Como fracción", fq(x)), row("Producto constante (A × B)", val(k))],
      steps: [table,
        step("En la proporcionalidad inversa, si una magnitud se multiplica por un número, la otra se divide por él. Los productos son iguales.", fx(a) + " × " + pq(b) + " = " + pq(c) + " × x"),
        step("Despeja x dividiendo el producto conocido entre C.", "x = " + fx(a) + " × " + pq(b) + " ÷ " + pq(c) + " = " + fx(k) + " ÷ " + pq(c)),
        step("Resultado: x = " + val(x) + ".", "x = " + val(x)),
        step("Comprobación: el producto se mantiene.", fx(a) + " × " + pq(b) + " = " + val(k) + " y " + pq(c) + " × " + pq(x) + " = " + val(c.mul(x))),
      ],
    };
  };
  practice["regla-de-tres"] = seed => {
    const r = rng(seed);
    if (r.next() < 0.5) {
      const unit = r.int(2, 9), a = r.int(2, 8), c = r.int(3, 15);
      const inputs = { tipo: "directa", a: String(a), b: String(a * unit), c: String(c) };
      return { question: "Si " + a + " cuadernos cuestan " + a * unit + " €, ¿cuánto cuestan " + c + " cuadernos?", inputs, kind: "exact", expected: q(c * unit) };
    }
    const days = r.pick([12, 24, 36, 60]), a = r.pick([2, 3, 4]), c = r.pick([6, 12]);
    const inputs = { tipo: "inversa", a: String(a), b: String(days), c: String(c) };
    return { question: a + " personas tardan " + days + " días en hacer un trabajo. ¿Cuántos días tardarían " + c + " personas al mismo ritmo?", inputs, kind: "exact", expected: q(a * days, c) };
  };

  // ---------------- Fracciones ----------------
  function operand(raw, field, label) {
    const read = readExact(raw);
    if (read.error === "zero-den") fail(field, label + ": el denominador no puede ser cero.");
    if (read.error) fail(field, label + ": escribe una fracción como 3/4, un entero, un decimal o un número mixto como 1 1/2.");
    const out = { q: read.q, steps: [] };
    if (read.kind === "fraction") {
      out.n = read.n; out.d = read.d;
      if (out.d < 0n) {
        out.steps.push(step(label + ": pasa el signo del denominador al numerador.", fbig(read.n) + "/" + fbig(read.d) + " = " + fbig(-read.n) + "/" + fbig(-read.d)));
        out.n = -read.n; out.d = -read.d;
      }
    } else if (read.kind === "mixed") {
      out.n = read.q.n; out.d = read.q.d;
      out.steps.push(step(label + ": convierte el número mixto en fracción: entero × denominador + numerador.", fbig(babs(read.whole)) + " " + fbig(read.n) + "/" + fbig(read.d) + " = (" + fbig(babs(read.whole)) + " × " + fbig(read.d) + " + " + fbig(read.n) + ")/" + fbig(read.d) + " = " + fq(read.q)));
    } else if (read.kind === "decimal") {
      const frac = /[eE]/.test(read.text) ? null : (read.text.split(/[.,]/)[1] || "");
      if (frac === null) { out.n = read.q.n; out.d = read.q.d; }
      else { out.d = 10n ** BigInt(frac.length); out.n = read.q.mul(new Q(out.d)).n; }
      out.steps.push(step(label + ": escribe el decimal como fracción decimal.", fx(read.q) + " = " + fbig(out.n) + "/" + fbig(out.d)));
    } else {
      out.n = read.q.n; out.d = 1n;
    }
    if (digitsOf(out.n) > 15 || digitsOf(out.d) > 15) fail(field, label + ": usa números de hasta 15 cifras.");
    return out;
  }
  const fr = (n, d) => fbig(n) + "/" + fbig(d);
  const frp = (n, d) => (n < 0n ? "(" + fr(n, d) + ")" : fr(n, d));

  function simplifySteps(n, d, steps) {
    const g = bgcd(n, d);
    const value = new Q(n, d);
    if (d < 0n) steps.push(step("Pasa el signo al numerador.", fr(n, d) + " = " + fr(-n, -d)));
    if (g > 1n) {
      steps.push(step("Simplifica dividiendo numerador y denominador entre su máximo común divisor, " + fbig(g) + ".", fr(n, d) + " = (" + fbig(n) + " ÷ " + fbig(g) + ")/(" + fbig(d) + " ÷ " + fbig(g) + ") = " + fq(value)));
    } else if (n !== 0n) {
      steps.push(step("El numerador y el denominador no tienen divisores comunes: la fracción ya es irreducible.", fq(value)));
    }
    return value;
  }

  tools.fracciones = v => {
    const op = choice(v.op, "op", "Operación", ["+", "-", "*", "/"]);
    const A = operand(v.f1, "f1", "Primera fracción"), B = operand(v.f2, "f2", "Segunda fracción");
    const steps = [...A.steps, ...B.steps];
    let n, d;
    const symbol = { "+": "+", "-": "−", "*": "×", "/": "÷" }[op];
    if (op === "+" || op === "-") {
      const sign = op === "+" ? 1n : -1n;
      if (A.d === B.d) {
        n = A.n + sign * B.n; d = A.d;
        steps.push(step("Los denominadores son iguales: " + (op === "+" ? "suma" : "resta") + " los numeradores y conserva el denominador.", frp(A.n, A.d) + " " + symbol + " " + frp(B.n, B.d) + " = (" + fbig(A.n) + " " + symbol + " " + (B.n < 0n ? "(" + fbig(B.n) + ")" : fbig(B.n)) + ")/" + fbig(d) + " = " + fr(n, d)));
      } else {
        const m = blcm(A.d, B.d);
        const fa = m / A.d, fb = m / B.d;
        steps.push(step("Busca un denominador común: el mínimo común múltiplo de los denominadores.", "mcm(" + fbig(A.d) + ", " + fbig(B.d) + ") = " + fbig(m)));
        steps.push(step("Convierte cada fracción en otra equivalente con denominador " + fbig(m) + ".", frp(A.n, A.d) + " = " + frp(A.n * fa, m) + "   ·   " + frp(B.n, B.d) + " = " + frp(B.n * fb, m)));
        n = A.n * fa + sign * B.n * fb; d = m;
        steps.push(step((op === "+" ? "Suma" : "Resta") + " los numeradores.", frp(A.n * fa, m) + " " + symbol + " " + frp(B.n * fb, m) + " = " + fr(n, d)));
      }
    } else {
      let bn = B.n, bd = B.d;
      if (op === "/") {
        if (B.n === 0n) fail("f2", "Segunda fracción: no se puede dividir entre cero.");
        steps.push(step("Dividir equivale a multiplicar por la fracción inversa de la segunda.", frp(A.n, A.d) + " ÷ " + frp(B.n, B.d) + " = " + frp(A.n, A.d) + " × " + frp(B.d, B.n)));
        [bn, bd] = [B.d, B.n];
      }
      n = A.n * bn; d = A.d * bd;
      steps.push(step("Multiplica los numeradores entre sí y los denominadores entre sí.", frp(A.n, A.d) + " × " + frp(bn, bd) + " = (" + fbig(A.n) + " × " + (bn < 0n ? "(" + fbig(bn) + ")" : fbig(bn)) + ")/(" + fbig(A.d) + " × " + (bd < 0n ? "(" + fbig(bd) + ")" : fbig(bd)) + ") = " + fr(n, d)));
    }
    const result = simplifySteps(n, d, steps);
    steps.push(step("Resultado.", fq(A.q) + " " + symbol + " " + (B.q.sign() < 0 ? "(" + fq(B.q) + ")" : fq(B.q)) + " = " + fq(result)));
    const rows = [row("Resultado", fq(result))];
    if (mixed(result)) rows.push(row("Número mixto", mixed(result)));
    rows.push(...decimalRows(result));
    return { rows, steps, figure: barFigure(result) };
  };

  // Barra de fracción para valores entre −3 y 3 con denominador ≤ 24.
  function barFigure(v) {
    if (v.d > 24n || v.abs().cmp(3) > 0 || v.isZero()) return null;
    const d = Number(v.d), total = Math.abs(Number(v.n));
    const wholes = Math.ceil(total / d);
    const fig = figure(360, 26 + 40 * wholes, "Representación de " + fq(v) + " con barras divididas en " + d + " partes iguales");
    for (let w = 0; w < wholes; w++) {
      for (let i = 0; i < d; i++) {
        const filled = w * d + i < total;
        fig.rect(10 + i * 340 / d, 10 + w * 40, 340 / d, 30, filled ? "fill" : "empty");
      }
    }
    return fig;
  }

  practice.fracciones = seed => {
    const r = rng(seed);
    const ops = ["+", "-", "*", "/"];
    const op = r.pick(ops);
    const a = [r.nonzero(1, 9), r.int(2, 9)], b = [r.nonzero(1, 9), r.int(2, 9)];
    const A = q(a[0], a[1]), B = q(b[0], b[1]);
    const expected = op === "+" ? A.add(B) : op === "-" ? A.sub(B) : op === "*" ? A.mul(B) : A.div(B);
    const inputs = { f1: a.join("/"), op, f2: b.join("/") };
    const sym = { "+": "+", "-": "−", "*": "×", "/": "÷" }[op];
    return { question: "Calcula y simplifica: " + a.join("/") + " " + sym + " " + b.join("/"), inputs, kind: "exact", expected, hint: "Escribe la fracción irreducible, por ejemplo 7/12." };
  };

  // ---------------- Simplificar fracciones ----------------
  function euclidSteps(a, b) {
    const lines = [];
    let x = babs(a), y = babs(b);
    if (x < y) [x, y] = [y, x];
    while (y !== 0n && lines.length < 80) {
      const r = x % y;
      lines.push(fbig(x) + " = " + fbig(x / y) + " × " + fbig(y) + " + " + fbig(r));
      [x, y] = [y, r];
    }
    return { gcd: x, lines };
  }

  function simplifyFraction(v) {
    const read = readExact(v.fraccion);
    if (read.error === "zero-den") fail("fraccion", "Fracción: el denominador no puede ser cero.");
    if (read.error || read.kind !== "fraction") fail("fraccion", "Fracción: escribe numerador y denominador enteros separados por una barra, por ejemplo 84/126.");
    let n = read.n, d = read.d;
    const steps = [];
    if (d < 0n) { steps.push(step("Pasa el signo del denominador al numerador.", fr(n, d) + " = " + fr(-n, -d))); n = -n; d = -d; }
    if (n === 0n) {
      steps.push(step("Si el numerador es 0, la fracción vale 0 para cualquier denominador distinto de cero.", fr(n, d) + " = 0"));
      return { rows: [row("Fracción irreducible", "0"), row("Máximo común divisor", fbig(d)), row("Expresión decimal", "0")], steps };
    }
    const fa = babs(n) <= 1000000000000n ? factorize(Number(babs(n))) : null;
    const fb = d <= 1000000000000n ? factorize(Number(d)) : null;
    if (fa && fb) steps.push(step("Descompón numerador y denominador en factores primos.", fbig(babs(n)) + " = " + ffact(fa) + "   ·   " + fbig(d) + " = " + ffact(fb)));
    const e = euclidSteps(n, d);
    steps.push(step("Calcula el máximo común divisor con el algoritmo de Euclides: divide y sustituye por el resto hasta obtener resto 0.", e.lines.join("\n")));
    steps.push(step("El último divisor con resto 0 es el MCD.", "mcd(" + fbig(babs(n)) + ", " + fbig(d) + ") = " + fbig(e.gcd)));
    const result = simplifySteps(n, d, steps);
    steps.push(step("Resultado: fracción irreducible.", fr(n, d) + " = " + fq(result)));
    const rows = [row("Fracción irreducible", fq(result)), row("Máximo común divisor", fbig(e.gcd))];
    if (mixed(result)) rows.push(row("Número mixto", mixed(result)));
    rows.push(...decimalRows(result));
    return { rows, steps, figure: barFigure(result) };
  };
  // ---------------- Decimal a fracción (fracción generatriz) ----------------
  function decimalToFraction(raw) {
    const text = M.clean(raw).replace(/\s/g, "");
    const m = /^([+-]?)(\d{1,12})(?:[.,](\d{0,15})(?:\((\d{1,15})\))?)?$/.exec(text);
    if (!m) fail("fraccion", "Fracción o decimal: escribe una fracción como 84/126 o un decimal como 0,75 y, si es periódico, el periodo entre paréntesis: 0,(3) o 1,2(45).");
    const sign = m[1] === "-" ? -1n : 1n, ip = m[2], pre = m[3] || "", rep = m[4] || "";
    const shown = (sign < 0n ? "−" : "") + ip + (pre || rep ? "," + pre + (rep ? "(" + rep + ")" : "") : "");
    const steps = [];
    let n, d;
    if (!rep) {
      d = 10n ** BigInt(pre.length);
      n = BigInt(ip + pre);
      steps.push(step("Es un decimal exacto. Escribe el número sin coma en el numerador y, en el denominador, un 1 seguido de tantos ceros como cifras decimales (" + pre.length + ").", shown + " = " + fbig(sign * n) + "/" + fbig(d)));
    } else {
      const all = BigInt(ip + pre + rep), head = BigInt(ip + pre);
      n = all - head;
      d = BigInt("9".repeat(rep.length) + "0".repeat(pre.length));
      steps.push(step(pre ? "Es periódico mixto: anteperiodo " + pre + " y periodo " + rep + "." : "Es periódico puro: el periodo " + rep + " empieza justo después de la coma.", shown));
      steps.push(step("Numerador: el número completo sin coma ni paréntesis menos la parte que no se repite.", fbig(all) + " − " + fbig(head) + " = " + fbig(n)));
      steps.push(step("Denominador: tantos 9 como cifras tiene el periodo (" + rep.length + ")" + (pre ? " seguidos de tantos 0 como cifras tiene el anteperiodo (" + pre.length + ")." : "."), fbig(d)));
      steps.push(step("Fracción generatriz sin simplificar.", shown + " = " + fbig(sign * n) + "/" + fbig(d)));
    }
    const result = simplifySteps(sign * n, d, steps);
    steps.push(step("Resultado: fracción generatriz irreducible.", shown + " = " + fq(result)));
    const back = periodic(result);
    steps.push(step("Comprobación: al dividir numerador entre denominador se obtiene el decimal de partida.", fq(result) + " = " + back.text));
    const rows = [row("Fracción irreducible", fq(result)), row("Tipo de decimal", rep ? (pre ? "periódico mixto" : "periódico puro") : "exacto"), row("Comprobación", back.text)];
    if (rep && /^9+$/.test(rep)) rows.push(row("Observación", "Un periodo de nueves equivale al decimal exacto siguiente."));
    return { rows, steps };
  };
  tools["simplificar-fracciones"] = v => (/\//.test(String(v.fraccion || "")) ? simplifyFraction(v) : decimalToFraction(v.fraccion));
  practice["simplificar-fracciones"] = seed => {
    const r = rng(seed);
    if (r.next() < 0.4) {
      const options = [["0,(3)", 1, 3], ["0,(6)", 2, 3], ["0,1(6)", 1, 6], ["0,8(3)", 5, 6], ["1,(4)", 13, 9], ["0,(27)", 3, 11], ["2,(5)", 23, 9], ["0,4(1)", 37, 90], ["0,75", 3, 4], ["1,25", 5, 4], ["0,125", 1, 8], ["3,(18)", 35, 11], ["0,0(5)", 1, 18], ["2,1(3)", 32, 15]];
      const [value, n, d] = r.pick(options);
      return { question: "Halla la fracción generatriz irreducible de " + value + ".", inputs: { fraccion: value }, kind: "exact", expected: q(n, d) };
    }
    const a = r.int(1, 12), b = r.int(2, 13);
    const k = r.int(2, 12);
    return { question: "Simplifica la fracción " + a * k + "/" + b * k + " hasta hacerla irreducible.", inputs: { fraccion: a * k + "/" + b * k }, kind: "exact", expected: q(a, b) };
  };

  // ---------------- MCD y MCM ----------------
  function readIntegers(raw) {
    const values = list(raw, "numeros", "Números", { min: 2, max: 10, each: { integer: true, min: 1, max: 1000000000000 } });
    return values.map(x => Number(x.n));
  }
  function factorTable(values) {
    return values.map(x => fbig(BigInt(x)) + " = " + ffact(factorize(x))).join("\n");
  }

  tools["maximo-comun-divisor"] = v => {
    const values = readIntegers(v.numeros);
    const steps = [step("Descompón cada número en factores primos.", factorTable(values))];
    const all = values.map(x => new Map(factorize(x)));
    const common = [...all[0].keys()].filter(p => all.every(f => f.has(p))).map(p => [p, Math.min(...all.map(f => f.get(p)))]);
    steps.push(step("Método de factorización: multiplica los factores primos comunes a todos los números elevados al menor exponente.", common.length ? ffact(common) : "No hay factores primos comunes → mcd = 1"));
    let g = BigInt(values[0]);
    for (let i = 1; i < values.length; i++) {
      const e = euclidSteps(g, BigInt(values[i]));
      steps.push(step("Método de Euclides: mcd(" + fbig(g) + ", " + fbig(BigInt(values[i])) + ").", e.lines.join("\n") + "\n→ mcd = " + fbig(e.gcd)));
      g = e.gcd;
    }
    steps.push(step("Resultado: los dos métodos coinciden.", "mcd(" + values.map(x => fbig(BigInt(x))).join(", ") + ") = " + fbig(g)));
    const rows = [row("Máximo común divisor", fbig(g)), row("Factorización del MCD", ffact(factorize(Number(g))))];
    rows.push(row("¿Son primos entre sí?", g === 1n ? "Sí, su único divisor común es 1" : "No"));
    return { rows, steps };
  };
  practice["maximo-comun-divisor"] = seed => {
    const r = rng(seed);
    const g = r.pick([2, 3, 4, 5, 6, 8, 9, 12, 15]);
    let a = r.int(2, 9), b = r.int(2, 9);
    while (Number(bgcd(BigInt(a), BigInt(b))) !== 1 || a === b) { a = r.int(2, 11); b = r.int(2, 11); }
    return { question: "Calcula el máximo común divisor de " + a * g + " y " + b * g + ".", inputs: { numeros: a * g + "; " + b * g }, kind: "exact", expected: q(g) };
  };

  tools["minimo-comun-multiplo"] = v => {
    const values = readIntegers(v.numeros);
    const steps = [step("Descompón cada número en factores primos.", factorTable(values))];
    const merged = new Map();
    for (const x of values) for (const [p, e] of factorize(x)) merged.set(p, Math.max(merged.get(p) || 0, e));
    const factors = [...merged.entries()].sort((a, b) => a[0] - b[0]);
    let m = 1n;
    for (const [p, e] of factors) m *= BigInt(p) ** BigInt(e);
    steps.push(step("Multiplica los factores primos comunes y no comunes, cada uno elevado al mayor exponente con el que aparece.", ffact(factors) + " = " + fbig(m)));
    if (values.length === 2) {
      const g = bgcd(BigInt(values[0]), BigInt(values[1]));
      steps.push(step("Comprobación con la relación mcm(a, b) = a × b ÷ mcd(a, b).", fbig(BigInt(values[0])) + " × " + fbig(BigInt(values[1])) + " ÷ " + fbig(g) + " = " + fbig(BigInt(values[0]) * BigInt(values[1]) / g)));
    } else {
      let acc = BigInt(values[0]);
      const chain = [];
      for (let i = 1; i < values.length; i++) { const nx = blcm(acc, BigInt(values[i])); chain.push("mcm(" + fbig(acc) + ", " + fbig(BigInt(values[i])) + ") = " + fbig(nx)); acc = nx; }
      steps.push(step("Comprobación por pares: el mcm de varios números se obtiene encadenando mcm de dos en dos.", chain.join("\n")));
    }
    steps.push(step("Resultado.", "mcm(" + values.map(x => fbig(BigInt(x))).join(", ") + ") = " + fbig(m)));
    return { rows: [row("Mínimo común múltiplo", fbig(m)), row("Factorización del MCM", ffact(factors))], steps };
  };
  practice["minimo-comun-multiplo"] = seed => {
    const r = rng(seed);
    const a = r.pick([4, 6, 8, 9, 10, 12, 14, 15, 18, 20]), b = r.pick([6, 8, 9, 12, 15, 16, 21, 24, 25, 30]);
    return { question: "Calcula el mínimo común múltiplo de " + a + " y " + b + ".", inputs: { numeros: a + "; " + b }, kind: "exact", expected: new Q(blcm(BigInt(a), BigInt(b))) };
  };

  // ---------------- Números primos y factorización ----------------
  tools["numeros-primos"] = v => {
    const raw = M.clean(v.numero);
    const read = readExact(raw);
    if (!read.error && read.q.isInt() && read.q.cmp(2) < 0 && read.q.cmp(-1000000000000) >= 0) {
      fail("numero", "Número: introduce un entero entre 2 y 1 000 000 000 000. El 0 y el 1 no son primos ni compuestos y los primos se definen para enteros mayores que 1.");
    }
    const n = integer(v.numero, "numero", "Número", { min: 2, max: 1000000000000 });
    const factors = factorize(n);
    const prime = factors.length === 1 && factors[0][1] === 1;
    const steps = [];
    const limit = Math.floor(Math.sqrt(n));
    if (prime) {
      steps.push(step("Prueba a dividir entre los primos 2, 3, 5, 7… hasta la raíz cuadrada del número. Si ninguno lo divide, es primo.", "√" + fbig(BigInt(n)) + " ≈ " + fmt(Math.sqrt(n), 6) + " → se prueban los primos ≤ " + fbig(BigInt(limit))));
      steps.push(step("Ninguno de esos primos divide a " + fbig(BigInt(n)) + ".", fbig(BigInt(n)) + " es primo"));
    } else {
      const ladder = [];
      let m = n;
      for (const [p, e] of factors) for (let i = 0; i < e; i++) { ladder.push(fbig(BigInt(m)) + " ÷ " + fbig(BigInt(p)) + " = " + fbig(BigInt(m / p))); m /= p; }
      steps.push(step("Divide sucesivamente entre el menor primo posible hasta llegar a 1.", ladder.join("\n")));
      steps.push(step("Agrupa los factores repetidos en potencias.", fbig(BigInt(n)) + " = " + ffact(factors)));
    }
    let count = 1;
    for (const [, e] of factors) count *= e + 1;
    steps.push(step("Número de divisores: multiplica cada exponente aumentado en 1.", factors.map(([, e]) => "(" + e + " + 1)").join(" × ") + " = " + count));
    const rows = [row("¿Es primo?", prime ? "Sí, es primo" : "No, es compuesto"), row("Factorización en primos", ffact(factors)), row("Número de divisores", String(count))];
    if (count <= 96) {
      let divisors = [1];
      for (const [p, e] of factors) {
        const next = [];
        for (const d of divisors) { let x = d; for (let i = 0; i <= e; i++) { next.push(x); x *= p; } }
        divisors = next;
      }
      divisors.sort((a, b) => a - b);
      rows.push(row("Divisores", divisors.map(x => fbig(BigInt(x))).join(", ")));
    }
    return { rows, steps };
  };
  practice["numeros-primos"] = seed => {
    const r = rng(seed);
    const n = r.pick([2, 2, 3, 5]) * r.pick([2, 3, 5, 7]) * r.pick([3, 5, 7, 11, 13]);
    const factors = factorize(n);
    let count = 1;
    for (const [, e] of factors) count *= e + 1;
    return { question: "¿Cuántos divisores tiene " + n + "? Ayúdate de su descomposición en factores primos.", inputs: { numero: String(n) }, kind: "exact", expected: q(count) };
  };

  // ---------------- Potencias y raíces ----------------
  tools["potencias-y-raices"] = v => {
    const mode = choice(v.modo, "modo", "Operación", ["potencia", "raiz"]);
    if (mode === "potencia") {
      const b = exact(v.base, "base", "Base", { digits: 15 });
      const e = integer(v.exponente, "exponente", "Exponente", { min: -100, max: 100 });
      if (b.isZero() && e === 0) fail("exponente", "Exponente: 0⁰ es una indeterminación y no tiene un valor único.");
      if (b.isZero() && e < 0) fail("base", "Base: 0 elevado a un exponente negativo supone dividir entre 0.");
      const shown = b.sign() < 0 || !b.isInt() ? "(" + fx(b) + ")" : fx(b);
      const steps = [];
      const size = Math.max(digitsOf(b.n), digitsOf(b.d)) * Math.abs(e);
      if (e === 0) steps.push(step("Cualquier número distinto de 0 elevado a 0 vale 1.", shown + "⁰ = 1"));
      if (e < 0) steps.push(step("Un exponente negativo indica el inverso de la potencia con exponente positivo.", shown + sup(e) + " = 1 / " + shown + sup(-e)));
      if (e !== 0 && Math.abs(e) <= 8) steps.push(step("Multiplica la base por sí misma tantas veces como indica el exponente.", shown + sup(Math.abs(e)) + " = " + Array(Math.abs(e)).fill(shown).join(" × ")));
      if (b.sign() < 0 && e !== 0) steps.push(step("Regla de los signos: con base negativa, un exponente par da resultado positivo y uno impar, negativo.", Math.abs(e) % 2 === 0 ? "exponente par → positivo" : "exponente impar → negativo"));
      if (size > 400) {
        const lg = Math.abs(e) * Math.log10(Math.abs(b.toNumber()));
        const sign = b.sign() < 0 && Math.abs(e) % 2 ? "−" : "";
        const ex = Math.floor(lg), mant = Math.pow(10, lg - ex);
        const approx = sign + fmt(mant, 8) + " × 10" + sup(ex);
        steps.push(step("El resultado exacto es demasiado largo para mostrarlo; se da en notación científica.", shown + sup(e) + " ≈ " + approx));
        return { rows: [row("Resultado aproximado", "≈ " + approx)], steps };
      }
      const r = b.pow(e);
      steps.push(step("Resultado.", shown + sup(e) + " = " + fq(r)));
      const rows = [row("Resultado", fq(r))];
      if (!r.isInt()) rows.push(row("Valor decimal", val(r)));
      if (r.abs().cmp(1000000) >= 0 || (r.abs().cmp(q(1, 1000)) < 0 && !r.isZero())) rows.push(row("Notación científica", M.sci(r.toNumber(), 8)));
      return { rows, steps };
    }
    const x = exact(v.radicando, "radicando", "Radicando", { digits: 15 });
    const n = integer(v.indice, "indice", "Índice", { min: 2, max: 20 });
    const steps = [];
    const sym = radical(n, 1n).slice(0, -1);
    const shownX = x.sign() < 0 ? "(" + fx(x) + ")" : fx(x);
    if (x.sign() < 0 && n % 2 === 0) {
      steps.push(step("Ningún número real elevado a un exponente par da un resultado negativo.", "si y = " + sym + shownX + ", entonces y" + sup(n) + " = " + fx(x) + " < 0, imposible en los reales"));
      if (n === 2) steps.push(step("En los números complejos se usa la unidad imaginaria i, con i² = −1.", "√" + shownX + " = i·√" + fx(x.neg())));
      return { rows: [row("Raíz real", "No existe en los números reales"), row("Motivo", "Índice par y radicando negativo")], steps };
    }
    const neg = x.sign() < 0;
    const ax = x.abs();
    if (neg) steps.push(step("Con índice impar, la raíz de un número negativo es negativa.", sym + shownX + " = −" + sym + fx(ax)));
    // ⁿ√(p/q) = ⁿ√(p·q^(n−1)) / q
    const inner = ax.n * ax.d ** BigInt(n - 1);
    const s = simplifyRoot(inner, n);
    let exactText = null;
    if (s.simplified) {
      const coef = new Q(s.k, ax.d);
      exactText = (neg ? "−" : "") + (s.m === 1n ? fq(coef) : surd(coef, s.m, n));
      if (!ax.isInt()) steps.push(step("Racionaliza: multiplica dentro de la raíz para que el denominador quede fuera.", sym + fq(ax) + " = " + sym + "(" + fbig(inner) + ") / " + fbig(ax.d)));
      if (s.m === 1n) {
        steps.push(step("El radicando es una potencia " + (n === 2 ? "cuadrada" : n === 3 ? "cúbica" : "de exponente " + n) + " exacta.", fbig(inner) + " = " + fbig(s.k) + sup(n)));
      } else if (s.k > 1n) {
        steps.push(step("Descompón el radicando y saca fuera de la raíz los factores cuyo exponente alcanza el índice.", fbig(inner) + " = " + ffact(factorize(Number(inner))) + " → " + radical(n, inner) + " = " + fbig(s.k) + radical(n, s.m)));
      } else {
        steps.push(step("Ningún factor primo del radicando alcanza el exponente " + n + ": la raíz no se puede simplificar más.", ffact(factorize(Number(inner)))));
      }
      steps.push(step("Resultado exacto.", sym + shownX + " = " + exactText));
    }
    const approx = (neg ? -1 : 1) * Math.pow(ax.toNumber(), 1 / n);
    steps.push(step("Valor aproximado y comprobación: eleva el resultado al índice.", "≈ " + fmt(approx, 10) + "  →  (" + fmt(approx, 10) + ")" + sup(n) + " ≈ " + fmt(Math.pow(approx, n), 8)));
    const rows = [];
    if (exactText) rows.push(row("Raíz exacta", exactText));
    rows.push(row("Valor decimal", (s.m === 1n && s.simplified && terminating(new Q(s.k, ax.d)) ? "" : "≈ ") + fmt(approx, 10)));
    if (!exactText) rows.unshift(row("Raíz", "≈ " + fmt(approx, 10)));
    return { rows, steps };
  };
  practice["potencias-y-raices"] = seed => {
    const r = rng(seed);
    if (r.next() < 0.5) {
      const k = r.int(2, 9), m = r.pick([2, 3, 5, 6, 7]);
      return { question: "Calcula √" + k * k * m + " de forma exacta. Escribe el valor decimal redondeado a dos decimales.", inputs: { modo: "raiz", radicando: String(k * k * m), indice: "2" }, kind: "number", expected: Math.sqrt(k * k * m), tol: 0.006 };
    }
    const b = r.pick([-3, -2, 2, 3, 4, 5, 10]), e = r.pick([-2, 2, 3, 4]);
    return { question: "Calcula " + (b < 0 ? "(" + fmt(b) + ")" : fmt(b)) + sup(e) + ". Si sale una fracción, escríbela como a/b.", inputs: { modo: "potencia", base: String(b), exponente: String(e) }, kind: "exact", expected: q(b).pow(e) };
  };

  // ---------------- Notación científica ----------------
  function digitsForm(raw) {
    const text = M.clean(raw).replace(/\s/g, "").replace(/[·×*x]10\^\(?([+-]?\d+)\)?$/i, "e$1");
    const m = /^([+-]?)(\d*)(?:[.,](\d*))?(?:[eE]([+-]?\d{1,4}))?$/.exec(text);
    if (!m || (!m[2] && !m[3])) return null;
    let digits = (m[2] || "") + (m[3] || "");
    let point = (m[2] || "").length + Number(m[4] || 0); // posición de la coma
    const lead = digits.match(/^0*/)[0].length;
    digits = digits.slice(lead); point -= lead;
    const keepTrailing = !!m[3];
    if (!keepTrailing) digits = digits.replace(/0+$/, "");
    if (!digits || /^0+$/.test(digits)) return { zero: true };
    return { sign: m[1] === "-" ? "−" : "", digits, exp: point - 1, inputDecimals: (m[3] || "").length };
  }
  function plainDecimal(sign, digits, exp) {
    // valor = 0,d1d2d3… × 10^(exp+1)
    const point = exp + 1;
    let s;
    if (point <= 0) s = "0," + "0".repeat(-point) + digits;
    else if (point >= digits.length) s = M.fbig(BigInt(digits + "0".repeat(point - digits.length)));
    else s = M.fbig(BigInt(digits.slice(0, point))) + "," + digits.slice(point);
    return sign + s;
  }
  tools["notacion-cientifica"] = v => {
    const mode = choice(v.modo, "modo", "Conversión", ["a-cientifica", "a-decimal"]);
    let form;
    const steps = [];
    if (mode === "a-cientifica") {
      if (M.clean(v.numero).replace(/\s/g, "").length > 60) fail("numero", "Número: admite hasta 60 caracteres.");
      form = digitsForm(v.numero);
      if (!form) fail("numero", "Número: escribe un número decimal, por ejemplo 0,000452 o 384000000 (también 3,2e5).");
      if (form.zero) fail("numero", "Número: el 0 no tiene notación científica normalizada porque no hay ninguna cifra distinta de cero.");
      const original = M.clean(v.numero).replace(/\s/g, "");
      const shift = form.exp;
      steps.push(step("Coloca la coma detrás de la primera cifra distinta de cero para que la mantisa quede entre 1 y 10.", form.sign + form.digits[0] + (form.digits.length > 1 ? "," + form.digits.slice(1) : "")));
      steps.push(step(shift === 0 ? "La coma no se mueve: el exponente es 0." : "Cuenta los lugares que se ha movido la coma: " + Math.abs(shift) + (shift > 0 ? " hacia la izquierda → exponente positivo." : " hacia la derecha → exponente negativo."), "exponente = " + (shift < 0 ? "−" : "") + Math.abs(shift)));
      if (/[eE]/.test(original)) steps.push(step("La notación E de las calculadoras equivale a «× 10 elevado a».", original));
    } else {
      const mant = M.clean(v.mantisa);
      const e = integer(v.exponente, "exponente", "Exponente", { min: -300, max: 300 });
      const base = digitsForm(mant);
      if (!base) fail("mantisa", "Mantisa: escribe un número decimal, por ejemplo 6,02.");
      if (base.zero) fail("mantisa", "Mantisa: no puede ser cero.");
      if (mant.replace(/\D/g, "").length > 30) fail("mantisa", "Mantisa: admite hasta 30 cifras.");
      form = { sign: base.sign, digits: base.digits, exp: base.exp + e };
      if (base.exp !== 0) steps.push(step("La mantisa no está entre 1 y 10. Se normaliza sumando " + base.exp + " al exponente.", "exponente final = " + e + " + " + base.exp + " = " + form.exp));
      steps.push(step(form.exp >= 0 ? "Exponente positivo: mueve la coma " + form.exp + " lugares a la derecha, añadiendo ceros si hace falta." : "Exponente negativo: mueve la coma " + -form.exp + " lugares a la izquierda, añadiendo ceros delante.", ""));
    }
    const mantissa = form.sign + form.digits[0] + (form.digits.length > 1 ? "," + form.digits.slice(1) : "");
    const sciText = mantissa + " × 10" + sup(form.exp);
    const decimal = plainDecimal(form.sign, form.digits, form.exp);
    steps.push(step("Resultado.", sciText + " = " + decimal));
    return {
      rows: [row(mode === "a-cientifica" ? "Notación científica" : "Número decimal", mode === "a-cientifica" ? sciText : decimal),
        row(mode === "a-cientifica" ? "Número decimal" : "Notación científica", mode === "a-cientifica" ? decimal : sciText),
        row("Notación E (calculadoras)", mantissa.replace("−", "-").replace(",", ".") + "E" + form.exp),
        row("Cifras significativas", String(form.digits.length)), row("Orden de magnitud", "10" + sup(form.exp))],
      steps,
    };
  };
  practice["notacion-cientifica"] = seed => {
    const r = rng(seed);
    const mant = r.int(11, 99), e = r.pick([-6, -5, -4, -3, 3, 4, 5, 6, 7, 8]);
    const value = q(mant, 10).mul(q(10).pow(e));
    const text = value.isInt() ? M.fbig(value.n).replace(/ /g, "") : decExact(value);
    return { question: "Escribe " + text.replace(/^(−?)(\d{5,})/, (m, s, d) => s + d.replace(/\B(?=(\d{3})+(?!\d))/g, " ")) + " en notación científica (por ejemplo 3,5·10^4).", inputs: { modo: "a-cientifica", numero: text.replace("−", "-") }, kind: "exact", expected: value };
  };
})(typeof EduMath !== "undefined" ? EduMath : require("../core.js"));
