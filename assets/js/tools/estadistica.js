"use strict";
(M => {
  const { tools, practice, Q, q, ONE, ZERO, fail, exact, integer, choice, list, fmt, fq, fx, val, pq, fbig,
    qsqrt, surd, terminating, step, row, figure, rng, readExact, clean } = M;

  const show = (values, max = 60) => values.slice(0, max).map(fx).join("; ") + (values.length > max ? "; … (" + values.length + " datos)" : "");
  const sum = values => values.reduce((s, x) => s.add(x), ZERO);
  const sorted = values => values.slice().sort((a, b) => a.cmp(b));

  function frequencies(values) {
    const map = new Map();
    for (const x of values) {
      const key = x.toString();
      const e = map.get(key) || { v: x, count: 0 };
      e.count++;
      map.set(key, e);
    }
    return [...map.values()].sort((a, b) => a.v.cmp(b.v));
  }

  function barChart(freq, label) {
    const fig = figure(420, 240, label);
    const max = Math.max(...freq.map(f => f.count));
    const w = 380 / freq.length;
    fig.line(20, 210, 400, 210, "axis");
    freq.forEach((f, i) => {
      const h = 170 * f.count / max;
      fig.rect(20 + i * w + w * 0.15, 210 - h, w * 0.7, h, f.count === max ? "bar-strong" : "bar");
      if (freq.length <= 20) fig.text(20 + i * w + w / 2, 226, fx(f.v), "tick");
      fig.text(20 + i * w + w / 2, 205 - h, String(f.count), "tick");
    });
    return fig;
  }
  function histogram(values, label) {
    const nums = values.map(x => x.toNumber());
    const lo = Math.min(...nums), hi = Math.max(...nums);
    const bins = Math.min(10, Math.max(4, Math.ceil(Math.log2(nums.length) + 1)));
    const width = (hi - lo) / bins || 1;
    const counts = Array(bins).fill(0);
    for (const x of nums) counts[Math.min(bins - 1, Math.floor((x - lo) / width))]++;
    const fig = figure(420, 240, label);
    const max = Math.max(...counts), w = 380 / bins;
    fig.line(20, 210, 400, 210, "axis");
    counts.forEach((c, i) => {
      const h = 170 * c / max;
      fig.rect(20 + i * w, 210 - h, w, h, "bar");
      fig.text(20 + i * w + w / 2, 205 - h, String(c), "tick");
    });
    fig.text(20, 228, fmt(lo, 4), "tick", "start");
    fig.text(400, 228, fmt(hi, 4), "tick", "end");
    return fig;
  }

  // ---------------- Media, mediana y moda ----------------
  tools["media-mediana-moda"] = v => {
    const values = list(v.datos, "datos", "Datos", { min: 1, max: 1000 });
    const n = values.length;
    const s = sorted(values);
    const total = sum(values);
    const mean = total.div(n);
    const steps = [step("Ordena los datos de menor a mayor.", show(s))];
    steps.push(step("Media aritmética: suma todos los datos y divide entre el número de datos.", "x̄ = " + fx(total) + " / " + n + " = " + val(mean)));
    let median;
    if (n % 2) {
      median = s[(n - 1) / 2];
      steps.push(step("Mediana: con " + n + " datos (número impar), es el valor central, el que ocupa la posición " + (n + 1) / 2 + ".", "Me = " + fx(median)));
    } else {
      const a = s[n / 2 - 1], b = s[n / 2];
      median = a.add(b).div(2);
      steps.push(step("Mediana: con " + n + " datos (número par), es la media de los dos valores centrales, posiciones " + n / 2 + " y " + (n / 2 + 1) + ".", "Me = (" + fx(a) + " + " + fx(b) + ") / 2 = " + val(median)));
    }
    const freq = frequencies(values);
    const top = Math.max(...freq.map(f => f.count));
    const modes = freq.filter(f => f.count === top);
    let modeText;
    if (n === 1) modeText = fx(values[0]);
    else if (top === 1) modeText = "No hay moda: ningún valor se repite";
    else if (modes.length === freq.length) modeText = "No hay moda: todos los valores se repiten las mismas veces";
    else modeText = modes.map(f => fx(f.v)).join("; ") + (modes.length === 2 ? " (bimodal)" : modes.length > 2 ? " (multimodal)" : "");
    steps.push(step("Moda: cuenta cuántas veces aparece cada valor. La moda es el valor con mayor frecuencia.", freq.length <= 40 ? "" : "Se muestran los valores más frecuentes", {
      table: { head: ["Valor", "Frecuencia"], rows: freq.slice().sort((a, b) => b.count - a.count || a.v.cmp(b.v)).slice(0, 40).map(f => [fx(f.v), String(f.count)]) },
    }));
    steps.push(step("Resultado de la moda.", "Mo = " + modeText));
    const range = s[n - 1].sub(s[0]);
    steps.push(step("Rango (recorrido): diferencia entre el dato mayor y el menor.", fx(s[n - 1]) + " − " + pq(s[0]) + " = " + fx(range)));
    steps.push(step("Resultado.", "x̄ = " + val(mean) + "; Me = " + val(median) + "; Mo = " + modeText));
    return {
      rows: [row("Media", val(mean)), row("Mediana", val(median)), row("Moda", modeText), row("Rango", fx(range)), row("Número de datos", String(n)), row("Suma de los datos", fx(total))],
      steps,
      figure: freq.length <= 20 ? barChart(freq, "Diagrama de barras de las frecuencias de " + n + " datos") : histogram(values, "Histograma de " + n + " datos"),
    };
  };
  practice["media-mediana-moda"] = seed => {
    const r = rng(seed);
    const n = r.pick([5, 6, 7]);
    const data = [];
    for (let i = 0; i < n; i++) data.push(r.int(1, 10));
    const adjust = (n - (data.reduce((a, b) => a + b, 0) % n)) % n;
    data[0] += adjust;
    const mean = data.reduce((a, b) => a + b, 0) / n;
    return { question: "Calcula la media de estos datos: " + data.join("; ") + ".", inputs: { datos: data.join("; ") }, kind: "exact", expected: q(mean) };
  };

  // ---------------- Desviación típica o estándar ----------------
  tools["desviacion-estandar"] = v => {
    const kind = choice(v.tipo, "tipo", "Tipo de datos", ["poblacion", "muestra"]);
    const values = list(v.datos, "datos", "Datos", { min: kind === "muestra" ? 2 : 1, max: 1000 });
    const n = values.length;
    const mean = sum(values).div(n);
    const dev = values.map(x => x.sub(mean));
    const sq = dev.map(d => d.mul(d));
    const ss = sum(sq);
    const divisor = kind === "muestra" ? n - 1 : n;
    const variance = ss.div(divisor);
    const root = qsqrt(variance);
    const sd = Math.sqrt(variance.toNumber());
    const sym = kind === "muestra" ? "s" : "σ";
    const sdText = root.m === 1n && (root.c.isInt() || terminating(root.c)) ? fx(root.c) : "≈ " + fmt(sd, 10);
    const steps = [
      step("Calcula la media de los " + n + " datos.", "x̄ = " + fx(sum(values)) + " / " + n + " = " + val(mean)),
      step("Resta la media a cada dato y eleva al cuadrado esa desviación.", n > 25 ? "Se muestran los 25 primeros datos" : "", {
        table: { head: ["xᵢ", "xᵢ − x̄", "(xᵢ − x̄)²"], rows: values.slice(0, 25).map((x, i) => [fx(x), val(dev[i], 8), val(sq[i], 8)]) },
      }),
      step("Suma los cuadrados de las desviaciones.", "Σ(xᵢ − x̄)² = " + val(ss)),
      step(kind === "muestra" ? "Varianza muestral: divide entre n − 1 = " + divisor + " (corrección de Bessel)." : "Varianza poblacional: divide entre n = " + n + ".", sym + "² = " + val(ss) + " / " + divisor + " = " + val(variance)),
      step("La desviación típica es la raíz cuadrada positiva de la varianza.", sym + " = √" + val(variance).replace("≈ ", "") + " " + (sdText.startsWith("≈") ? sdText : "= " + sdText)),
    ];
    const rows = [row("Desviación típica (" + sym + ")", sdText), row("Varianza (" + sym + "²)", val(variance)), row("Media", val(mean)), row("Número de datos", String(n))];
    if (!mean.isZero()) rows.push(row("Coeficiente de variación", fmt(Math.abs(sd / mean.toNumber()) * 100, 6) + " %"));
    rows.push(row("Desviación " + (kind === "muestra" ? "poblacional (σ)" : "muestral (s)"), n > 1 ? "≈ " + fmt(Math.sqrt(ss.toNumber() / (kind === "muestra" ? n : n - 1)), 10) : "No definida con un solo dato"));
    steps.push(step("Resultado.", sym + " " + (sdText.startsWith("≈") ? sdText : "= " + sdText)));
    return { rows, steps };
  };
  practice["desviacion-estandar"] = seed => {
    const r = rng(seed);
    const sets = [[2, 4, 4, 4, 5, 5, 7, 9], [1, 3, 5, 7, 9], [2, 4, 6, 8], [10, 12, 14], [3, 3, 9, 9], [5, 5, 5, 5, 10, 10]];
    const data = r.pick(sets).map(x => x * r.pick([1, 1, 2]));
    const n = data.length, mean = data.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(data.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
    return { question: "Calcula la desviación típica poblacional de " + data.join("; ") + ". Redondea a dos decimales.", inputs: { tipo: "poblacion", datos: data.join("; ") }, kind: "number", expected: sd, tol: 0.006 };
  };

  // ---------------- Media ponderada de notas ----------------
  tools["media-ponderada"] = v => {
    const mode = choice(v.modo, "modo", "Cálculo", ["media", "necesaria"]);
    const top = exact(v.maxima, "maxima", "Nota máxima de la escala", { positive: true, max: 1000 });
    const grades = list(v.notas, "notas", "Notas", { min: mode === "media" ? 1 : 1, max: 50, each: { min: 0, max: top.toNumber() } });
    const weights = list(v.pesos, "pesos", "Pesos", { min: 1, max: 50, each: { nonnegative: true } });
    if (grades.length !== weights.length) fail("pesos", "Pesos: escribe un peso por cada nota (" + grades.length + " notas y " + weights.length + " pesos).");
    const W = sum(weights);
    if (W.isZero()) fail("pesos", "Pesos: al menos un peso debe ser mayor que cero.");
    const products = grades.map((g, i) => g.mul(weights[i]));
    const P = sum(products);
    const steps = [step("Multiplica cada nota por su peso.", grades.map((g, i) => fx(g) + " × " + fx(weights[i]) + " = " + fx(products[i])).join("\n"))];
    steps.push(step("Suma los productos y suma los pesos.", "Σ(nota × peso) = " + fx(P) + "   ·   Σ pesos = " + fx(W) + (W.eq(q(100)) ? " (porcentajes)" : W.eq(ONE) ? " (tantos por uno)" : "")));
    const mean = P.div(W);
    if (mode === "media") {
      steps.push(step("Divide la suma de productos entre la suma de pesos.", "Media ponderada = " + fx(P) + " / " + fx(W) + " = " + val(mean)));
      const simple = sum(grades).div(grades.length);
      steps.push(step("Resultado.", "Media ponderada = " + val(mean)));
      const rows = [row("Media ponderada", val(mean)), row("Redondeada a dos decimales", fx(new Q(mean.mul(100).add(q(1, 2)).floor(), 100n))), row("Media simple (sin pesos)", val(simple)), row("Suma de los pesos", fx(W))];
      if (!W.eq(q(100)) && !W.eq(ONE)) rows.push(row("Observación", "Los pesos no suman 100: se divide entre su suma, " + fx(W) + "."));
      return { rows, steps };
    }
    const wr = exact(v.pendiente, "pendiente", "Peso de la prueba pendiente", { positive: true });
    const target = exact(v.objetivo, "objetivo", "Nota final deseada", { min: 0, max: top.toNumber() });
    const need = target.mul(W.add(wr)).sub(P).div(wr);
    steps.push(step("Plantea la nota final con la prueba pendiente x.", "(" + fx(P) + " + " + fx(wr) + " · x) / (" + fx(W) + " + " + fx(wr) + ") = " + fx(target)));
    steps.push(step("Despeja x.", "x = (" + fx(target) + " · " + fx(W.add(wr)) + " − " + fx(P) + ") / " + fx(wr) + " = " + val(need)));
    const rows = [];
    if (need.cmp(top) > 0) {
      const best = P.add(wr.mul(top)).div(W.add(wr));
      steps.push(step("La nota necesaria supera el máximo de la escala: el objetivo no es alcanzable.", "Nota final máxima posible = " + val(best)));
      rows.push(row("Nota necesaria", "No alcanzable (haría falta " + val(need) + ")"), row("Nota final máxima posible", val(best)));
    } else if (need.sign() <= 0) {
      steps.push(step("La nota necesaria es 0 o menor: el objetivo ya está asegurado.", "Con un 0 la nota final sería " + val(P.div(W.add(wr)))));
      rows.push(row("Nota necesaria", "0: objetivo asegurado"), row("Nota final con un 0", val(P.div(W.add(wr)))));
    } else {
      steps.push(step("Resultado.", "Necesitas al menos " + val(need)));
      rows.push(row("Nota necesaria", val(need)), row("Media actual (sin la prueba)", val(mean)));
    }
    rows.push(row("Peso total con la prueba pendiente", fx(W.add(wr))));
    return { rows, steps };
  };
  practice["media-ponderada"] = seed => {
    const r = rng(seed);
    const g = [r.int(3, 10), r.int(3, 10), r.int(3, 10)];
    const w = r.pick([[40, 40, 20], [30, 30, 40], [50, 30, 20], [25, 25, 50]]);
    const mean = q(g[0] * w[0] + g[1] * w[1] + g[2] * w[2], 100);
    return { question: "Notas " + g.join(", ") + " con pesos del " + w.join(" %, ") + " %. ¿Cuál es la media ponderada?", inputs: { modo: "media", notas: g.join("; "), pesos: w.join("; "), maxima: "10" }, kind: "exact", expected: mean };
  };
})(typeof EduMath !== "undefined" ? EduMath : require("../core.js"));
