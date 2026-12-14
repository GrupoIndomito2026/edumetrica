"use strict";
/*
 * EduMétrica · núcleo matemático.
 * Aritmética racional exacta con BigInt, lectura segura de entradas (sin eval),
 * formato numérico en español, pasos de resolución y figuras SVG declarativas.
 * Cada herramienta recibe los valores del formulario como texto y devuelve
 * { rows, steps, figure? }. Los errores de entrada lanzan RangeError con `field`.
 */
const EduMath = (() => {
  const tools = {};
  const practice = {};

  // ---------- Errores de entrada ----------
  function fail(field, message) {
    throw Object.assign(new RangeError(message), { field });
  }

  // ---------- Enteros grandes ----------
  const babs = x => (x < 0n ? -x : x);
  function bgcd(a, b) {
    a = babs(a); b = babs(b);
    while (b) [a, b] = [b, a % b];
    return a;
  }
  const blcm = (a, b) => (a === 0n || b === 0n ? 0n : babs(a * b) / bgcd(a, b));
  const digitsOf = x => babs(x).toString().length;
  function bsqrt(n) {
    if (n < 0n) throw new RangeError("raíz negativa");
    if (n < 2n) return n;
    let x = BigInt(Math.floor(Math.sqrt(Number(n))));
    if (x === 0n) x = 1n;
    for (;;) {
      const y = (x + n / x) >> 1n;
      if (y >= x) {
        while (x * x > n) x -= 1n;
        while ((x + 1n) * (x + 1n) <= n) x += 1n;
        return x;
      }
      x = y;
    }
  }
  function factorial(n) {
    let r = 1n;
    for (let i = 2n; i <= BigInt(n); i++) r *= i;
    return r;
  }

  // ---------- Números racionales exactos ----------
  class Q {
    constructor(n, d = 1n) {
      if (typeof n !== "bigint" || typeof d !== "bigint") throw new TypeError("Q requiere BigInt");
      if (d === 0n) throw new RangeError("Denominador cero");
      if (d < 0n) { n = -n; d = -d; }
      const g = bgcd(n, d) || 1n;
      this.n = n / g;
      this.d = d / g;
    }
    static of(x) {
      if (x instanceof Q) return x;
      if (typeof x === "bigint") return new Q(x);
      if (Number.isInteger(x)) return new Q(BigInt(x));
      throw new TypeError("Valor no exacto: " + x);
    }
    add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
    div(o) {
      o = Q.of(o);
      if (o.n === 0n) throw new RangeError("División entre cero");
      return new Q(this.n * o.d, this.d * o.n);
    }
    neg() { return new Q(-this.n, this.d); }
    abs() { return new Q(babs(this.n), this.d); }
    inv() { return Q.of(1).div(this); }
    pow(k) {
      k = BigInt(k);
      if (k === 0n) return Q.of(1);
      if (k < 0n) return this.inv().pow(-k);
      return new Q(this.n ** k, this.d ** k);
    }
    cmp(o) { o = Q.of(o); const x = this.n * o.d - o.n * this.d; return x < 0n ? -1 : x > 0n ? 1 : 0; }
    eq(o) { return this.cmp(o) === 0; }
    sign() { return this.n < 0n ? -1 : this.n > 0n ? 1 : 0; }
    isZero() { return this.n === 0n; }
    isInt() { return this.d === 1n; }
    floor() { const q = this.n / this.d; return this.n < 0n && q * this.d !== this.n ? q - 1n : q; }
    toNumber() {
      if (this.n === 0n) return 0;
      const sign = this.n < 0n ? -1 : 1;
      const n = babs(this.n);
      const k = 20 - (digitsOf(n) - digitsOf(this.d));
      const q = k >= 0 ? (n * 10n ** BigInt(k)) / this.d : n / (this.d * 10n ** BigInt(-k));
      return sign * Number(q.toString() + "e" + (-k));
    }
    toString() { return this.d === 1n ? this.n.toString() : this.n + "/" + this.d; }
  }
  const q = (n, d = 1) => new Q(BigInt(n), BigInt(d));
  const ZERO = q(0), ONE = q(1);

  // ---------- Lectura de entradas ----------
  const MINUS = /[−‒–—]/g;
  const clean = raw => String(raw == null ? "" : raw).trim().replace(MINUS, "-").replace(/\s+/g, " ");

  // Decimal o entero exacto. Acepta coma o punto decimal y notación e/E.
  function decimalQ(text) {
    const m = /^([+-]?)(\d*)(?:[.,](\d*))?(?:[eE]([+-]?\d{1,4}))?$/.exec(text);
    if (!m || (!m[2] && !m[3])) return null;
    const intPart = m[2] || "0";
    const frac = m[3] || "";
    const exp = Number(m[4] || 0) - frac.length;
    if (intPart.length + frac.length > 40) return null;
    let n = BigInt(intPart + frac);
    if (m[1] === "-") n = -n;
    return exp >= 0 ? new Q(n * 10n ** BigInt(exp)) : new Q(n, 10n ** BigInt(-exp));
  }

  // Devuelve { q, kind, n, d, whole } conservando numerador y denominador tal como se escribieron.
  function readExact(raw) {
    const text = clean(raw).replace(/\s*\/\s*/g, "/");
    if (!text) return { error: "empty" };
    let m = /^([+-]?\d{1,15})\/([+-]?\d{1,15})$/.exec(text);
    if (m) {
      const n = BigInt(m[1]), d = BigInt(m[2]);
      if (d === 0n) return { error: "zero-den" };
      return { q: new Q(n, d), kind: "fraction", n, d };
    }
    m = /^([+-]?)(\d{1,12}) (\d{1,12})\/(\d{1,12})$/.exec(text);
    if (m) {
      const whole = BigInt(m[2]), n = BigInt(m[3]), d = BigInt(m[4]);
      if (d === 0n) return { error: "zero-den" };
      let value = new Q(whole * d + n, d);
      if (m[1] === "-") value = value.neg();
      return { q: value, kind: "mixed", whole: m[1] === "-" ? -whole : whole, n, d };
    }
    const value = decimalQ(text);
    if (!value) return { error: "format" };
    return { q: value, kind: /[.,eE]/.test(text) ? "decimal" : "integer", text };
  }

  const MESSAGES = {
    empty: "falta el valor.",
    "zero-den": "el denominador no puede ser cero.",
    format: "escribe un número (ejemplos: 12, −3,5, 3/4). Usa coma o punto para los decimales y no escribas separador de miles.",
  };

  function exact(raw, field, label, opts = {}) {
    const read = readExact(raw);
    if (read.error) fail(field, label + ": " + MESSAGES[read.error]);
    const v = read.q;
    if (digitsOf(v.n) > (opts.digits || 30) || digitsOf(v.d) > (opts.digits || 30)) {
      fail(field, label + ": el número es demasiado largo para calcularlo con exactitud.");
    }
    check(v, field, label, opts);
    return v;
  }

  function check(v, field, label, opts) {
    const nv = v instanceof Q ? v : null;
    const cmp = x => (nv ? nv.cmp(x instanceof Q ? x : decimalQ(String(x))) : Math.sign(v - x));
    if (opts.integer && !(nv ? nv.isInt() : Number.isInteger(v))) fail(field, label + ": introduce un número entero.");
    if (opts.nonzero && cmp(0) === 0) fail(field, label + ": no puede ser cero.");
    if (opts.positive && cmp(0) <= 0) fail(field, label + ": debe ser mayor que cero.");
    if (opts.nonnegative && cmp(0) < 0) fail(field, label + ": no puede ser negativo.");
    if (opts.min !== undefined && cmp(opts.min) < 0) fail(field, label + ": el mínimo admitido es " + fmt(Number(opts.min)) + ".");
    if (opts.max !== undefined && cmp(opts.max) > 0) fail(field, label + ": el máximo admitido es " + fmt(Number(opts.max)) + ".");
  }

  function real(raw, field, label, opts = {}) {
    const v = exact(raw, field, label, Object.assign({ digits: 40 }, opts)).toNumber();
    if (!Number.isFinite(v)) fail(field, label + ": el valor es demasiado grande.");
    return v;
  }

  function integer(raw, field, label, opts = {}) {
    const v = exact(raw, field, label, Object.assign({}, opts, { integer: true }));
    return Number(v.n);
  }

  function choice(raw, field, label, options) {
    if (!options.includes(raw)) fail(field, label + ": elige una opción de la lista.");
    return raw;
  }

  // Listas: separa por punto y coma, saltos de línea, espacios o una coma seguida de espacio.
  function tokens(raw) {
    const text = clean(raw);
    if (!text) return [];
    const parts = text.includes(";") ? text.split(";") : text.split(/\s+|,(?=\s)/);
    return parts.map(s => s.trim().replace(/,$/, "")).filter(Boolean);
  }
  function list(raw, field, label, opts = {}) {
    const items = tokens(raw);
    const min = opts.min || 1, max = opts.max || 1000;
    if (items.length < min) fail(field, label + ": introduce al menos " + min + " valores separados por punto y coma o espacios.");
    if (items.length > max) fail(field, label + ": admite como máximo " + max + " valores.");
    return items.map((item, i) => {
      const read = readExact(item);
      if (read.error) fail(field, label + ": el valor n.º " + (i + 1) + " («" + item + "») no es un número válido. Separa los valores con punto y coma o espacios.");
      if (digitsOf(read.q.n) > 30 || digitsOf(read.q.d) > 30) fail(field, label + ": el valor n.º " + (i + 1) + " es demasiado largo.");
      check(read.q, field, label + " (valor n.º " + (i + 1) + ")", opts.each || {});
      return read.q;
    });
  }

  // ---------- Formato en español ----------
  const SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻" };
  const SUB = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  const sup = x => String(x).split("").map(c => SUP[c] || c).join("");
  const sub = x => String(x).split("").map(c => SUB[c] || c).join("");
  const minus = s => s.replace(/^-/, "−");

  function group(intDigits) {
    if (intDigits.length < 5) return intDigits;
    return intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }
  const fbig = b => (b < 0n ? "−" : "") + group(babs(b).toString());

  // Número de coma flotante con hasta `sig` cifras significativas.
  function fmt(x, sig = 10) {
    if (typeof x === "bigint") return fbig(x);
    if (x instanceof Q) return fmt(x.toNumber(), sig);
    if (!Number.isFinite(x)) return "no definido";
    if (x === 0 || Object.is(x, -0)) return "0";
    const a = Math.abs(x);
    if (a >= 1e15 || a < 1e-6) return sci(x, Math.min(sig, 10));
    let s = Number(x.toPrecision(sig)).toString();
    if (/e/.test(s)) return sci(x, Math.min(sig, 10));
    const neg = s.startsWith("-");
    if (neg) s = s.slice(1);
    const [i, f] = s.split(".");
    return (neg ? "−" : "") + group(i) + (f ? "," + f : "");
  }
  function sci(x, sig = 6) {
    if (x === 0) return "0";
    const [m, e] = x.toExponential(Math.max(0, sig - 1)).split("e");
    const mant = String(Number(m)).replace(".", ",").replace(/^-/, "−");
    return mant + " × 10" + sup(Number(e));
  }

  // ¿La fracción tiene un desarrollo decimal finito?
  function terminating(v) {
    let d = v.d;
    while (d % 2n === 0n) d /= 2n;
    while (d % 5n === 0n) d /= 5n;
    return d === 1n;
  }
  // Decimal exacto de una fracción con desarrollo finito.
  function decExact(v) {
    let d = v.d, k = 0;
    while (d % 2n === 0n || d % 5n === 0n) { d = d % 2n === 0n ? d / 2n : d / 5n; k++; }
    const n = babs(v.n) * 10n ** BigInt(k) / v.d;
    let s = n.toString().padStart(k + 1, "0");
    const intPart = s.slice(0, s.length - k), frac = s.slice(s.length - k).replace(/0+$/, "");
    return (v.n < 0n ? "−" : "") + group(intPart) + (frac ? "," + frac : "");
  }
  // Fracción como texto: 3/4, −5/2, 7.
  const fq = v => (v.d === 1n ? fbig(v.n) : fbig(v.n) + "/" + fbig(v.d));
  // Forma compacta: decimal exacto si es corto, si no fracción.
  function fx(v) {
    if (v.d === 1n) return fbig(v.n);
    if (terminating(v)) {
      const s = decExact(v);
      if (s.length <= 18) return s;
    }
    return fq(v);
  }
  // Valor para un resultado: exacto si es decimal finito, si no aproximado.
  function val(v, sig = 10) {
    if (v.d === 1n) return fbig(v.n);
    if (terminating(v)) {
      const s = decExact(v);
      if (s.replace(/\D/g, "").length <= 16) return s;
    }
    return "≈ " + fmt(v.toNumber(), sig);
  }
  // Escribe un valor entre paréntesis si es negativo (para sustituir en fórmulas).
  const par = s => (/^[−-]/.test(s) ? "(" + s + ")" : s);
  const pq = v => par(fx(v));

  // Desarrollo decimal periódico: 0,8(3)
  function periodic(v) {
    const neg = v.n < 0n;
    const n = babs(v.n), d = v.d;
    const intPart = n / d;
    let r = n % d;
    const seen = new Map();
    let digits = "";
    while (r !== 0n && !seen.has(r) && digits.length < 80) {
      seen.set(r, digits.length);
      r *= 10n;
      digits += (r / d).toString();
      r %= d;
    }
    const sign = neg ? "−" : "";
    if (r === 0n) return { text: sign + group(intPart.toString()) + (digits ? "," + digits : ""), kind: digits ? "exacto" : "entero" };
    if (!seen.has(r)) return { text: sign + group(intPart.toString()) + "," + digits + "…", kind: "periódico de periodo largo" };
    const start = seen.get(r);
    const pre = digits.slice(0, start), rep = digits.slice(start);
    return {
      text: sign + group(intPart.toString()) + "," + pre + "(" + rep + ")",
      kind: pre ? "periódico mixto" : "periódico puro",
      pre, rep,
    };
  }

  // Número mixto: 7/2 → 3 1/2
  function mixed(v) {
    if (v.isInt() || babs(v.n) < v.d) return null;
    const whole = babs(v.n) / v.d, rest = babs(v.n) % v.d;
    return (v.n < 0n ? "−" : "") + fbig(whole) + " " + fbig(rest) + "/" + fbig(v.d);
  }

  // Polinomio o expresión lineal: [[coef Q, "x²"], [coef, "x"], [coef, ""]]
  function poly(terms, empty = "0") {
    let out = "";
    for (const [c, v] of terms) {
      if (c.isZero()) continue;
      const neg = c.sign() < 0;
      const a = c.abs();
      let body;
      if (!v) body = fx(a);
      else if (a.eq(ONE)) body = v;
      else body = (a.isInt() || terminating(a) ? fx(a) : "(" + fq(a) + ")") + v;
      out += out ? (neg ? " − " : " + ") + body : (neg ? "−" : "") + body;
    }
    return out || empty;
  }

  // ---------- Factorización y radicales ----------
  function factorize(n) {
    // n: Number entero positivo seguro (≤ 1e15)
    const out = [];
    let m = n;
    for (const p of [2, 3]) {
      let e = 0;
      while (m % p === 0) { m /= p; e++; }
      if (e) out.push([p, e]);
    }
    for (let p = 5; p * p <= m; p += 6) {
      for (const c of [p, p + 2]) {
        let e = 0;
        while (m % c === 0) { m /= c; e++; }
        if (e) out.push([c, e]);
      }
    }
    if (m > 1) out.push([m, 1]);
    return out;
  }
  const ffact = f => (f.length ? f.map(([p, e]) => fbig(BigInt(p)) + (e > 1 ? sup(e) : "")).join(" · ") : "1");

  // Raíz n-ésima entera exacta de un BigInt no negativo, si existe.
  function iroot(x, n) {
    if (x < 2n) return x;
    let r = BigInt(Math.round(Math.pow(Number(x), 1 / n)));
    for (const c of [r - 1n, r, r + 1n]) if (c >= 0n && c ** BigInt(n) === x) return c;
    if (n === 2) { const s = bsqrt(x); return s * s === x ? s : null; }
    return null;
  }

  // Simplifica ⁿ√x (x BigInt ≥ 0) como k·ⁿ√m. Devuelve { k, m, simplified }.
  function simplifyRoot(x, n) {
    const whole = iroot(x, n);
    if (whole !== null) return { k: whole, m: 1n, simplified: true };
    if (x > 1000000000000n) return { k: 1n, m: x, simplified: false };
    let k = 1n, m = 1n;
    for (const [p, e] of factorize(Number(x))) {
      const P = BigInt(p);
      k *= P ** BigInt(Math.floor(e / n));
      m *= P ** BigInt(e % n);
    }
    return { k, m, simplified: true };
  }
  const radical = (n, m) => (n === 2 ? "√" : n === 3 ? "∛" : n === 4 ? "∜" : sup(n) + "√") + fbig(m);

  // √v exacto para v racional ≥ 0: devuelve { c: Q, m: BigInt } con √v = c·√m
  function qsqrt(v) {
    const s = simplifyRoot(v.n * v.d, 2);
    return { c: new Q(s.k, v.d), m: s.m, simplified: s.simplified };
  }
  // Texto de c·√m (c racional positivo)
  function surd(c, m, n = 2) {
    if (m === 1n) return fq(c);
    const r = radical(n, m);
    if (c.eq(ONE)) return r;
    if (c.isInt()) return fbig(c.n) + r;
    return (c.n === 1n ? "" : fbig(c.n)) + r + "/" + fbig(c.d);
  }

  // ---------- Pasos ----------
  const tidy = s => String(s || "").replace(/= ≈/g, "≈").replace(/=  ≈/g, "≈");
  const step = (t, m, extra) => Object.assign({ t: tidy(t), m: tidy(m) }, extra || {});
  const row = (label, value, extra) => Object.assign({ label, value }, extra || {});

  // ---------- Figuras SVG declarativas ----------
  function figure(w, h, label) {
    const items = [];
    const api = {
      w, h, label, items,
      add(tag, attrs, text) { items.push({ tag, attrs, text }); return api; },
      line(x1, y1, x2, y2, cls) { return api.add("line", { x1, y1, x2, y2, class: cls || "shape" }); },
      rect(x, y, width, height, cls) { return api.add("rect", { x, y, width, height, class: cls || "shape" }); },
      circle(cx, cy, r, cls) { return api.add("circle", { cx, cy, r, class: cls || "shape" }); },
      ellipse(cx, cy, rx, ry, cls) { return api.add("ellipse", { cx, cy, rx, ry, class: cls || "shape" }); },
      poly(points, cls) { return api.add("polygon", { points: points.map(p => p.map(n => +n.toFixed(2)).join(",")).join(" "), class: cls || "shape" }); },
      path(d, cls) { return api.add("path", { d, class: cls || "shape" }); },
      polyline(points, cls) { return api.add("polyline", { points: points.map(p => p.map(n => +n.toFixed(2)).join(",")).join(" "), class: cls || "curve" }); },
      text(x, y, t, cls, anchor) { return api.add("text", { x: +x.toFixed(2), y: +y.toFixed(2), class: cls || "label", "text-anchor": anchor || "middle" }, t); },
    };
    return api;
  }

  // Ejes cartesianos con cuadrícula. Devuelve conversores de coordenadas.
  function plane(fig, box, label) {
    const { x0, x1, y0, y1 } = box;
    const pad = 28, W = fig.w - pad * 2, H = fig.h - pad * 2;
    const X = x => pad + (x - x0) / (x1 - x0) * W;
    const Y = y => pad + (y1 - y) / (y1 - y0) * H;
    const tick = niceStep((x1 - x0) / 8), tickY = niceStep((y1 - y0) / 6);
    for (let t = Math.ceil(x0 / tick) * tick; t <= x1 + 1e-9; t += tick) {
      fig.line(X(t), pad, X(t), fig.h - pad, "gridline");
      if (Math.abs(t) > 1e-9) fig.text(X(t), Math.min(Math.max(Y(0) + 14, pad + 12), fig.h - 6), fmt(+t.toPrecision(6), 4), "tick");
    }
    for (let t = Math.ceil(y0 / tickY) * tickY; t <= y1 + 1e-9; t += tickY) {
      fig.line(pad, Y(t), fig.w - pad, Y(t), "gridline");
      if (Math.abs(t) > 1e-9) fig.text(Math.min(Math.max(X(0) - 5, pad + 18), fig.w - 4), Y(t) + 4, fmt(+t.toPrecision(6), 4), "tick", "end");
    }
    if (y0 <= 0 && y1 >= 0) fig.line(pad, Y(0), fig.w - pad, Y(0), "axis");
    if (x0 <= 0 && x1 >= 0) fig.line(X(0), pad, X(0), fig.h - pad, "axis");
    fig.text(fig.w - pad + 10, Math.min(Math.max(Y(0), pad), fig.h - pad) + 4, "x", "axis-label");
    fig.text(Math.min(Math.max(X(0), pad), fig.w - pad), pad - 10, "y", "axis-label");
    return { X, Y, inside: (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1 };
  }
  function niceStep(raw) {
    if (!(raw > 0)) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(raw)));
    const f = raw / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  }

  // ---------- Generador pseudoaleatorio reproducible ----------
  function rng(seed) {
    let a = seed >>> 0;
    const next = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    return {
      next,
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      pick: arr => arr[Math.floor(next() * arr.length)],
      nonzero: (lo, hi) => { let x = 0; while (x === 0) x = lo + Math.floor(next() * (hi - lo + 1)); return x; },
    };
  }

  // ---------- Corrección de respuestas de práctica ----------
  function readAnswer(raw) {
    const grouped = String(raw).replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, "$1");
    const text = clean(grouped).replace(/\s*[·×*x]\s*10\s*\^\s*\(?\s*([+-]?\d+)\s*\)?$/i, "e$1").replace(/\s*[·×*]\s*10([⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)$/, (_, e) => "e" + e.split("").map(c => Object.keys(SUP).find(k => SUP[k] === c)).join(""));
    const read = readExact(text.replace(/ e/i, "e"));
    return read.error ? null : read.q;
  }
  function accepts(item, raw) {
    if (item.kind === "set" || item.kind === "pair") {
      const parts = clean(raw).split(";").map(s => s.trim()).filter(Boolean);
      if (parts.length !== item.expected.length) return false;
      const values = parts.map(readAnswer);
      if (values.some(v => !v)) return false;
      if (item.kind === "pair") return values.every((v, i) => v.eq(item.expected[i]));
      const pending = item.expected.slice();
      for (const v of values) {
        const i = pending.findIndex(e => e.eq(v));
        if (i < 0) return false;
        pending.splice(i, 1);
      }
      return true;
    }
    const v = readAnswer(raw);
    if (!v) return false;
    if (item.kind === "number") return Math.abs(v.toNumber() - item.expected) <= (item.tol || 0.005) + 1e-12;
    return v.eq(item.expected);
  }

  return {
    tools, practice, Q, q, ZERO, ONE, fail, exact, real, integer, choice, list, tokens, readExact,
    fmt, sci, fq, fx, val, pq, par, fbig, decExact, terminating, periodic, mixed, poly, sup, sub,
    factorize, ffact, iroot, simplifyRoot, radical, qsqrt, surd, bgcd, blcm, bsqrt, babs, digitsOf, factorial,
    step, row, figure, plane, niceStep, rng, accepts, readAnswer, clean,
  };
})();
if (typeof module !== "undefined") module.exports = EduMath;
