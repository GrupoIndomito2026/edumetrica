"use strict";
(M => {
  const { tools, practice, Q, q, ONE, ZERO, fail, exact, real, integer, choice, fmt, fq, fx, val, pq, fbig,
    step, row, figure, rng, sup } = M;

  // kπ con k racional → "3π/4", "−π/2", "2π"
  function piText(k) {
    if (k.isZero()) return "0";
    const sign = k.sign() < 0 ? "−" : "";
    const a = k.abs();
    const num = a.n === 1n ? "π" : fbig(a.n) + "π";
    return sign + (a.d === 1n ? num : num + "/" + fbig(a.d));
  }
  // Grados, minutos y segundos a partir de centésimas de segundo
  function dms(degrees) {
    const neg = degrees < 0;
    let cs = Math.round(Math.abs(degrees) * 360000);
    const d = Math.floor(cs / 360000); cs -= d * 360000;
    const m = Math.floor(cs / 6000); cs -= m * 6000;
    const s = cs / 100;
    return (neg ? "−" : "") + d + "° " + m + "′ " + fmt(s, 6) + "″";
  }
  function dmsExact(x) {
    const neg = x.sign() < 0;
    const cs = x.abs().mul(360000).add(q(1, 2)).floor();
    const d = cs / 360000n, m = (cs % 360000n) / 6000n, s = new Q(cs % 6000n, 100n);
    return (neg ? "−" : "") + fbig(d) + "° " + m + "′ " + fx(s) + "″";
  }

  // ---------------- Grados y radianes ----------------
  tools["grados-radianes"] = v => {
    const mode = choice(v.modo, "modo", "Conversión", ["grados", "radianes", "pi", "gms"]);
    const steps = [];
    let deg, degNum, radNum, radText;
    if (mode === "grados" || mode === "gms") {
      if (mode === "grados") deg = exact(v.grados, "grados", "Ángulo en grados", { min: -1e9, max: 1e9 });
      else {
        const g = exact(v.g, "g", "Grados", { integer: true, min: -1e9, max: 1e9 });
        const m = exact(v.m, "m", "Minutos", { nonnegative: true, max: 59.999999 });
        const s = exact(v.s, "s", "Segundos", { nonnegative: true, max: 59.999999 });
        const frac = m.div(60).add(s.div(3600));
        deg = g.sign() < 0 ? g.sub(frac) : g.add(frac);
        steps.push(step("Pasa a grados decimales: los minutos se dividen entre 60 y los segundos entre 3600.", fx(g) + "° " + fx(m) + "′ " + fx(s) + "″ = " + fx(g.abs()) + " + " + fx(m) + "/60 + " + fx(s) + "/3600 = " + val(deg.abs()) + "°" + (g.sign() < 0 ? " (con signo negativo)" : "")));
      }
      const k = deg.div(180);
      radText = piText(k);
      radNum = k.toNumber() * Math.PI;
      degNum = deg.toNumber();
      steps.push(step("Una vuelta completa son 360° = 2π rad, así que 180° = π rad. Multiplica por π/180.", val(deg) + "° × π/180 = " + fq(k) + " · π = " + radText + " rad"));
      steps.push(step("Valor decimal (π ≈ 3,14159265…).", radText + " ≈ " + fmt(radNum, 10) + " rad"));
      steps.push(step("Resultado.", val(deg) + "° = " + radText + " rad ≈ " + fmt(radNum, 10) + " rad"));
      return {
        rows: [row("Radianes", radText + " rad"), row("Valor decimal", "≈ " + fmt(radNum, 10) + " rad"), row("Grados decimales", val(deg) + "°"), row("Grados, minutos y segundos", dmsExact(deg)), row("Vueltas completas", val(deg.div(360), 8))],
        steps,
        figure: angleFig(degNum),
      };
    }
    if (mode === "pi") {
      const k = exact(v.k, "k", "Coeficiente de π", { min: -1e6, max: 1e6 });
      deg = k.mul(180);
      steps.push(step("Si el ángulo está escrito como un múltiplo de π, sustituye π por 180°.", piText(k) + " rad = " + fq(k) + " × 180° = " + val(deg) + "°"));
      steps.push(step("Resultado.", piText(k) + " rad = " + val(deg) + "°"));
      return { rows: [row("Grados", val(deg) + "°"), row("Grados, minutos y segundos", dmsExact(deg)), row("Valor decimal en radianes", "≈ " + fmt(k.toNumber() * Math.PI, 10) + " rad")], steps, figure: angleFig(deg.toNumber()) };
    }
    radNum = real(v.radianes, "radianes", "Ángulo en radianes", { min: -1e7, max: 1e7 });
    degNum = radNum * 180 / Math.PI;
    steps.push(step("Multiplica por 180/π para pasar de radianes a grados.", fmt(radNum, 10) + " × 180/π ≈ " + fmt(degNum, 10) + "°"));
    steps.push(step("Pasa la parte decimal a minutos y segundos multiplicando por 60.", dms(degNum)));
    steps.push(step("Resultado.", fmt(radNum, 10) + " rad ≈ " + fmt(degNum, 10) + "°"));
    return { rows: [row("Grados", "≈ " + fmt(degNum, 10) + "°"), row("Grados, minutos y segundos", "≈ " + dms(degNum)), row("Como múltiplo de π", "≈ " + fmt(radNum / Math.PI, 10) + "π rad")], steps, figure: angleFig(degNum) };
  };
  function angleFig(deg, label) {
    const fig = figure(260, 260, label || "Ángulo de " + fmt(deg, 6) + "° en la circunferencia");
    const cx = 130, cy = 130, R = 95;
    fig.line(20, cy, 240, cy, "axis"); fig.line(cx, 20, cx, 240, "axis");
    fig.circle(cx, cy, R, "outline");
    const t = deg * Math.PI / 180;
    const ex = cx + R * Math.cos(t), ey = cy - R * Math.sin(t);
    const turns = Math.abs(deg) >= 360 ? Math.floor(Math.abs(deg) / 360) : 0;
    const rem = ((deg % 360) + 360) % 360;
    const r2 = 28;
    const large = (deg >= 0 ? rem : 360 - rem) > 180 ? 1 : 0;
    const sweep = deg >= 0 ? 0 : 1;
    if (Math.abs(rem) > 1e-9) fig.path("M " + (cx + r2) + " " + cy + " A " + r2 + " " + r2 + " 0 " + large + " " + sweep + " " + (cx + r2 * Math.cos(t)).toFixed(2) + " " + (cy - r2 * Math.sin(t)).toFixed(2), "arc");
    fig.line(cx, cy, cx + R, cy, "accent");
    fig.line(cx, cy, ex, ey, "accent");
    fig.circle(ex, ey, 5, "point");
    if (turns) fig.text(cx, 252, "+" + turns + (turns === 1 ? " vuelta" : " vueltas"), "tick");
    return fig;
  }
  practice["grados-radianes"] = seed => {
    const r = rng(seed);
    const k = r.pick([q(1, 6), q(1, 4), q(1, 3), q(1, 2), q(2, 3), q(3, 4), q(5, 6), ONE, q(7, 6), q(5, 4), q(4, 3), q(3, 2), q(5, 3), q(7, 4), q(11, 6), q(2)]);
    return { question: "Convierte " + piText(k) + " rad a grados.", inputs: { modo: "pi", k: k.toString() }, kind: "exact", expected: k.mul(180) };
  };

  // ---------------- Razones trigonométricas ----------------
  const SIN = { 0: "0", 30: "1/2", 45: "√2/2", 60: "√3/2", 90: "1" };
  const TAN = { 0: "0", 30: "√3/3", 45: "1", 60: "√3", 90: null };
  const CSC = { 0: null, 30: "2", 45: "√2", 60: "2√3/3", 90: "1" };
  const SINN = { 0: 0, 30: 0.5, 45: Math.SQRT1_2, 60: Math.sqrt(3) / 2, 90: 1 };
  const TANN = { 0: 0, 30: Math.sqrt(3) / 3, 45: 1, 60: Math.sqrt(3), 90: null };
  const CSCN = { 0: null, 30: 2, 45: Math.SQRT2, 60: 2 * Math.sqrt(3) / 3, 90: 1 };
  const signed = (s, positive) => (s === null ? null : s === "0" ? "0" : positive ? s : "−" + s);
  const signedN = (x, positive) => (x === null ? null : x === 0 ? 0 : positive ? x : -x);

  tools["razones-trigonometricas"] = v => {
    const unit = choice(v.unidad, "unidad", "Unidad del ángulo", ["grados", "radianes", "pi"]);
    let deg = null, degNum, exactDeg = false;
    if (unit === "grados") { deg = exact(v.angulo, "angulo", "Ángulo", { min: -1e7, max: 1e7 }); degNum = deg.toNumber(); exactDeg = true; }
    else if (unit === "pi") { const k = exact(v.angulo, "angulo", "Coeficiente de π", { min: -1e5, max: 1e5 }); deg = k.mul(180); degNum = deg.toNumber(); exactDeg = true; }
    else { const r = real(v.angulo, "angulo", "Ángulo en radianes", { min: -1e5, max: 1e5 }); degNum = r * 180 / Math.PI; }
    const steps = [];
    let reduced;
    if (exactDeg) {
      const turns = deg.div(360).floor();
      reduced = deg.sub(new Q(turns * 360n));
      if (turns !== 0n) steps.push(step("Reduce el ángulo a una vuelta: suma o resta múltiplos de 360°.", fx(deg) + "° − (" + fbig(turns) + ") · 360° = " + fx(reduced) + "°"));
      else if (unit === "pi") steps.push(step("Pasa el ángulo a grados.", fx(deg) + "°"));
    } else {
      reduced = null;
      steps.push(step("Pasa el ángulo a grados para situarlo en la circunferencia.", fmt(degNum, 10) + "°"));
    }
    const A = reduced ? reduced.toNumber() : ((degNum % 360) + 360) % 360;
    const quadrant = A === 0 || A === 90 || A === 180 || A === 270 ? null : A < 90 ? 1 : A < 180 ? 2 : A < 270 ? 3 : 4;
    const ref = A <= 90 ? A : A <= 180 ? 180 - A : A <= 270 ? A - 180 : 360 - A;
    const sinPos = A < 180, cosPos = A <= 90 || A >= 270, tanPos = (A < 90) || (A >= 180 && A < 270);
    const notable = reduced && reduced.isInt() && (Number(reduced.n) % 30 === 0 || Number(reduced.n) % 45 === 0);
    let values;
    if (notable) {
      const r = Math.round(ref), c = 90 - r;
      values = {
        sen: [signed(SIN[r], sinPos), signedN(SINN[r], sinPos)],
        cos: [signed(SIN[c], cosPos), signedN(SINN[c], cosPos)],
        tg: [signed(TAN[r], tanPos), signedN(TANN[r], tanPos)],
        cosec: [signed(CSC[r], sinPos), signedN(CSCN[r], sinPos)],
        sec: [signed(CSC[c], cosPos), signedN(CSCN[c], cosPos)],
        cotg: [signed(TAN[c], tanPos), signedN(TANN[c], tanPos)],
      };
      steps.push(quadrant ? step("El ángulo está en el cuadrante " + ["I", "II", "III", "IV"][quadrant - 1] + "; su ángulo de referencia es " + r + "°.", "Signos: sen " + (sinPos ? "+" : "−") + ", cos " + (cosPos ? "+" : "−") + ", tg " + (tanPos ? "+" : "−")) : step("El ángulo está sobre un eje: el punto de la circunferencia unidad es (cos, sen) = (" + values.cos[0] + "; " + values.sen[0] + ").", ""));
      steps.push(step("Usa los valores exactos del ángulo notable " + r + "° y aplica el signo del cuadrante.", "sen " + fx(reduced) + "° = " + values.sen[0] + ", cos " + fx(reduced) + "° = " + values.cos[0] + ", tg " + fx(reduced) + "° = " + (values.tg[0] === null ? "no definida" : values.tg[0])));
    } else {
      const t = degNum * Math.PI / 180;
      const snap = x => (Math.abs(x) < 1e-12 ? 0 : x);
      const s = snap(Math.sin(t)), c = snap(Math.cos(t));
      values = {
        sen: [null, s], cos: [null, c], tg: [null, c === 0 ? null : s / c],
        cosec: [null, s === 0 ? null : 1 / s], sec: [null, c === 0 ? null : 1 / c], cotg: [null, s === 0 ? null : c / s],
      };
      if (quadrant) steps.push(step("El ángulo está en el cuadrante " + ["I", "II", "III", "IV"][quadrant - 1] + ", con ángulo de referencia " + fmt(ref, 8) + "°.", "Signos: sen " + (sinPos ? "+" : "−") + ", cos " + (cosPos ? "+" : "−") + ", tg " + (tanPos ? "+" : "−")));
      steps.push(step("No es un ángulo notable: el seno y el coseno se calculan numéricamente.", "sen ≈ " + fmt(s, 10) + ", cos ≈ " + fmt(c, 10)));
    }
    steps.push(step("La tangente es seno entre coseno; cosecante, secante y cotangente son las inversas de seno, coseno y tangente.", "tg = sen / cos · cosec = 1 / sen · sec = 1 / cos · cotg = cos / sen"));
    const sv = values.sen[1], cv = values.cos[1];
    steps.push(step("Comprobación con la identidad fundamental.", "sen² + cos² ≈ " + fmt(sv * sv + cv * cv, 10) + " = 1"));
    const out = ([ex, num]) => (num === null ? "No definida" : ex ? ex + (/√/.test(ex) ? " ≈ " + fmt(num, 10) : /\//.test(ex) ? " = " + fmt(num, 10) : "") : "≈ " + fmt(num, 10));
    steps.push(step("Resultado.", "sen = " + out(values.sen) + "; cos = " + out(values.cos)));
    return {
      rows: [row("Seno (sen)", out(values.sen)), row("Coseno (cos)", out(values.cos)), row("Tangente (tg)", out(values.tg)),
        row("Cosecante (cosec)", out(values.cosec)), row("Secante (sec)", out(values.sec)), row("Cotangente (cotg)", out(values.cotg)),
        row("Cuadrante", quadrant ? ["I", "II", "III", "IV"][quadrant - 1] : "Sobre un eje"), row("Ángulo equivalente entre 0° y 360°", (reduced ? val(reduced, 10) : "≈ " + fmt(A, 10)) + "°")],
      steps,
      figure: unitCircle(degNum, sv, cv),
    };
  };
  function unitCircle(deg, s, c) {
    const fig = figure(280, 280, "Circunferencia goniométrica: el punto (cos, sen) = (" + fmt(c, 4) + "; " + fmt(s, 4) + ")");
    const cx = 140, cy = 140, R = 105;
    fig.line(20, cy, 260, cy, "axis"); fig.line(cx, 20, cx, 260, "axis");
    fig.circle(cx, cy, R, "outline");
    const px = cx + R * c, py = cy - R * s;
    fig.line(cx, cy, px, py, "accent");
    fig.line(px, py, px, cy, "dashed-strong");
    fig.line(cx, cy, px, cy, "cos-line");
    fig.circle(px, py, 5, "point");
    fig.text(px + (c >= 0 ? 8 : -8), py - 8, "(cos, sen)", "tick", c >= 0 ? "start" : "end");
    fig.text(270, cy - 6, "1", "tick", "end"); fig.text(cx + 6, 30, "1", "tick", "start");
    return fig;
  }
  practice["razones-trigonometricas"] = seed => {
    const r = rng(seed);
    const angle = r.pick([30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330, 0]);
    const t = angle * Math.PI / 180;
    const which = r.pick(["sen", "cos"]);
    const value = which === "sen" ? Math.sin(t) : Math.cos(t);
    return { question: "Calcula " + which + " " + angle + "°. Escribe el valor decimal con dos decimales (por ejemplo 0,87).", inputs: { unidad: "grados", angulo: String(angle) }, kind: "number", expected: Math.abs(value) < 1e-12 ? 0 : value, tol: 0.006 };
  };
})(typeof EduMath !== "undefined" ? EduMath : require("../core.js"));
