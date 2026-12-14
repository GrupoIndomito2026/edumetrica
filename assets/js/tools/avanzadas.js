"use strict";
(M => {
  const { tools, practice, Q, q, ONE, ZERO, fail, exact, real, choice, fmt, fq, fx, val, pq, fbig,
    step, row, rng, sup, sub, clean, digitsOf } = M;

  // ---------------- Logaritmos ----------------
  function readBase(raw) {
    const text = clean(raw).toLowerCase();
    if (text === "e") return { natural: true, num: Math.E, text: "e" };
    const b = exact(raw, "base", "Base", { positive: true, digits: 15 });
    if (b.eq(ONE)) fail("base", "Base: no puede ser 1, porque 1 elevado a cualquier número vale 1.");
    return { q: b, num: b.toNumber(), text: fx(b) };
  }
  // ¿x = b^(p/r) con r pequeño? Devuelve la fracción p/r exacta o null.
  function exactLog(b, x) {
    if (x.eq(ONE)) return q(0);
    if (!b.q) return null;
    const L = Math.log(x.toNumber()) / Math.log(b.num);
    if (!Number.isFinite(L)) return null;
    for (let r = 1; r <= 12; r++) {
      const p = Math.round(L * r);
      if (Math.abs(L * r - p) > 1e-6 || Math.abs(p) > 400) continue;
      const size = (Math.max(digitsOf(b.q.n), digitsOf(b.q.d)) * Math.abs(p)) + (Math.max(digitsOf(x.n), digitsOf(x.d)) * r);
      if (size > 4000) continue;
      if (x.pow(r).eq(b.q.pow(p))) return q(p, r);
    }
    return null;
  }
  tools.logaritmos = v => {
    const base = readBase(v.base);
    const x = exact(v.argumento, "argumento", "Argumento", { digits: 30 });
    if (x.sign() <= 0) fail("argumento", "Argumento: el logaritmo solo está definido para números mayores que 0.");
    const xn = x.toNumber();
    const label = base.natural ? "ln " + fx(x) : "log" + sub(base.text) + " " + fx(x);
    const value = Math.log(xn) / Math.log(base.num);
    const steps = [step("Definición: el logaritmo es el exponente al que hay que elevar la base para obtener el argumento.", label + " = y  ⇔  " + base.text + "ʸ = " + fx(x))];
    const ex = exactLog(base, x);
    const rows = [];
    if (ex) {
      const power = ex.isInt() ? base.text + sup(fq(ex).replace("−", "-")) : base.text + "^(" + fq(ex) + ")";
      steps.push(step("El argumento es una potencia exacta de la base.", fx(x) + " = " + power));
      steps.push(step("Por tanto, el logaritmo es ese exponente.", label + " = " + fq(ex)));
      rows.push(row(label, fq(ex) + (ex.isInt() ? "" : " ≈ " + fmt(ex.toNumber(), 10))));
    } else {
      steps.push(step("No es una potencia exacta de la base. Usa el cambio de base con logaritmos neperianos.", label + " = ln " + fx(x) + " / ln " + base.text + " = " + fmt(Math.log(xn), 10) + " / " + fmt(Math.log(base.num), 10)));
      rows.push(row(label, "≈ " + fmt(value, 12)));
    }
    steps.push(step("Comprobación: eleva la base al resultado.", base.text + "^" + fmt(value, 10) + " ≈ " + fmt(Math.pow(base.num, value), 10)));
    steps.push(step("Resultado.", label + (ex ? " = " + fq(ex) : " ≈ " + fmt(value, 12))));
    rows.push(row("Logaritmo neperiano ln", (x.eq(ONE) ? "" : "≈ ") + fmt(Math.log(xn), 12)), row("Logaritmo decimal log₁₀", (exactLog({ q: q(10), num: 10 }, x) ? "" : "≈ ") + fmt(Math.log10(xn), 12)), row("Logaritmo en base 2", (exactLog({ q: q(2), num: 2 }, x) ? "" : "≈ ") + fmt(Math.log2(xn), 12)));
    return { rows, steps };
  };
  practice.logaritmos = seed => {
    const r = rng(seed);
    const b = r.pick([2, 3, 5, 10]);
    const e = r.int(-3, b === 2 ? 10 : b === 10 ? 6 : 5);
    const x = q(b).pow(e);
    return { question: "Calcula log" + sub(b) + " " + fx(x) + ".", inputs: { base: String(b), argumento: x.toString() }, kind: "exact", expected: q(e) };
  };

  // ---------------- Calculadora científica (analizador sin eval) ----------------
  const FUNCS = {
    sen: "sin", sin: "sin", cos: "cos", tan: "tan", tg: "tan",
    asen: "asin", arcsen: "asin", asin: "asin", arcsin: "asin", acos: "acos", arccos: "acos",
    atan: "atan", arctan: "atan", arctg: "atan", atg: "atan",
    sqrt: "sqrt", raiz: "sqrt", "raíz": "sqrt", cbrt: "cbrt", ln: "ln", log: "log", exp: "exp", abs: "abs",
  };
  const NAMES = { sin: "sen", cos: "cos", tan: "tg", asin: "arcsen", acos: "arccos", atan: "arctg", sqrt: "√", cbrt: "∛", ln: "ln", log: "log", exp: "exp", abs: "abs" };

  function tokenize(src) {
    const out = [];
    let i = 0;
    const text = src.replace(/[−–]/g, "-").replace(/\*\*/g, "^");
    while (i < text.length) {
      const c = text[i];
      if (/\s/.test(c)) { i++; continue; }
      const num = /^(\d+(?:[.,]\d+)?|[.,]\d+)/.exec(text.slice(i));
      if (num) { out.push({ t: "num", v: Number(num[1].replace(",", ".")), s: num[1], at: i }); i += num[1].length; continue; }
      const word = /^[a-záéíóúñ]+/i.exec(text.slice(i));
      if (word) {
        const w = word[0].toLowerCase();
        if (w === "pi") out.push({ t: "const", v: Math.PI, s: "π", at: i });
        else if (w === "e") out.push({ t: "const", v: Math.E, s: "e", at: i });
        else if (FUNCS[w]) out.push({ t: "fn", v: FUNCS[w], at: i });
        else throw new SyntaxError("No se reconoce «" + word[0] + "» (posición " + (i + 1) + ").");
        i += w.length; continue;
      }
      if (c === "π") { out.push({ t: "const", v: Math.PI, s: "π", at: i }); i++; continue; }
      if (c === "√") { out.push({ t: "fn", v: "sqrt", at: i }); i++; continue; }
      if (c === "∛") { out.push({ t: "fn", v: "cbrt", at: i }); i++; continue; }
      const map = { "+": "+", "-": "-", "*": "*", "×": "*", "·": "*", "/": "/", "÷": "/", ":": "/", "^": "^", "!": "!", "%": "%", "(": "(", ")": ")", "[": "(", "]": ")" };
      if (map[c]) { out.push({ t: "op", v: map[c], at: i }); i++; continue; }
      if (c === "²" || c === "³") { out.push({ t: "op", v: "^", at: i }, { t: "num", v: c === "²" ? 2 : 3, s: c === "²" ? "2" : "3", at: i }); i++; continue; }
      throw new SyntaxError("Carácter no admitido «" + c + "» (posición " + (i + 1) + ").");
    }
    return out;
  }

  function parse(src) {
    const toks = tokenize(src);
    if (!toks.length) throw new SyntaxError("Escribe una expresión.");
    if (toks.length > 300) throw new SyntaxError("La expresión es demasiado larga (máximo 300 elementos).");
    let p = 0;
    const peek = () => toks[p];
    const isOp = (v) => peek() && peek().t === "op" && peek().v === v;
    const startsPrimary = tk => tk && (tk.t === "num" || tk.t === "const" || tk.t === "fn" || (tk.t === "op" && tk.v === "("));
    function expr(depth) {
      if (depth > 60) throw new SyntaxError("Demasiados niveles de paréntesis.");
      let node = term(depth);
      while (isOp("+") || isOp("-")) { const op = toks[p++].v; node = { k: "bin", op, l: node, r: term(depth) }; }
      return node;
    }
    function term(depth) {
      let node = unary(depth);
      for (;;) {
        if (isOp("*") || isOp("/")) { const op = toks[p++].v; node = { k: "bin", op, l: node, r: unary(depth) }; }
        else if (startsPrimary(peek())) {
          if (peek().t === "num" && (toks[p - 1].t === "num" || isPostfix(toks[p - 1]))) throw new SyntaxError("Falta un operador antes del número (posición " + (peek().at + 1) + ").");
          node = { k: "bin", op: "*", implicit: true, l: node, r: unary(depth) };
        } else break;
      }
      return node;
    }
    function unary(depth) {
      if (isOp("-")) { p++; return { k: "neg", x: unary(depth) }; }
      if (isOp("+")) { p++; return unary(depth); }
      return power(depth);
    }
    function isPostfix(token) {
      return token.t === "op" && (token.v === "!" || token.v === "%");
    }
    function power(depth) {
      const base = postfix(depth);
      if (isOp("^")) { p++; return { k: "bin", op: "^", l: base, r: unary(depth + 1) }; }
      return base;
    }
    function postfix(depth) {
      let node = primary(depth);
      while (isOp("!") || isOp("%")) node = { k: "post", op: toks[p++].v, x: node };
      return node;
    }
    function primary(depth) {
      const tk = toks[p];
      if (!tk) throw new SyntaxError("La expresión termina de forma incompleta.");
      if (tk.t === "num") { p++; return { k: "num", v: tk.v, s: tk.s }; }
      if (tk.t === "const") { p++; return { k: "const", v: tk.v, s: tk.s }; }
      if (tk.t === "fn") {
        p++;
        if (!toks[p]) throw new SyntaxError("Falta el argumento de " + NAMES[tk.v] + ".");
        return { k: "fn", f: tk.v, x: isOp("(") ? group(depth) : postfix(depth + 1) };
      }
      if (tk.t === "op" && tk.v === "(") return group(depth);
      throw new SyntaxError("Símbolo inesperado «" + (tk.s || tk.v) + "» (posición " + (tk.at + 1) + ").");
    }
    function group(depth) {
      p++;
      const inner = expr(depth + 1);
      if (!isOp(")")) throw new SyntaxError("Falta cerrar un paréntesis.");
      p++;
      return { k: "group", x: inner };
    }
    const tree = expr(0);
    if (p < toks.length) throw new SyntaxError("Sobra «" + (toks[p].s || toks[p].v) + "» (posición " + (toks[p].at + 1) + ").");
    return tree;
  }

  const OPS = { "+": "+", "-": "−", "*": "×", "/": "÷", "^": "^" };
  function show(node) {
    switch (node.k) {
      case "num": return fmt(node.v, 15);
      case "const": return node.s;
      case "group": return "(" + show(node.x) + ")";
      case "neg": return node.x.k === "bin" ? "−(" + show(node.x) + ")" : "−" + show(node.x);
      case "post": return show(node.x) + node.op;
      case "fn": return NAMES[node.f] + (node.f === "sqrt" || node.f === "cbrt" ? "" : " ") + (node.x.k === "group" ? show(node.x) : "(" + show(node.x) + ")");
      default: return show(node.l) + " " + OPS[node.op] + " " + show(node.r);
    }
  }

  function evaluate(tree, degrees) {
    const steps = [];
    const n = x => fmt(x, 12);
    const toRad = x => (degrees ? x * Math.PI / 180 : x);
    const fromRad = x => (degrees ? x * 180 / Math.PI : x);
    const domain = msg => { throw Object.assign(new RangeError(msg), { field: "expresion" }); };
    function finite(value) {
      if (!Number.isFinite(value)) domain("Un valor supera el rango numérico de la calculadora (aprox. 1,8 × 10³⁰⁸).");
      return value;
    }
    function trig(f, x) {
      if (degrees) {
        const r = ((x % 360) + 360) % 360;
        const exactAngles = { sin: { 0: 0, 30: 0.5, 90: 1, 150: 0.5, 180: 0, 210: -0.5, 270: -1, 330: -0.5 }, cos: { 0: 1, 60: 0.5, 90: 0, 120: -0.5, 180: -1, 240: -0.5, 270: 0, 300: 0.5 }, tan: { 0: 0, 45: 1, 135: -1, 180: 0, 225: 1, 315: -1 } };
        if (f === "tan" && (r === 90 || r === 270)) domain("tg " + n(x) + "° no está definida.");
        if (Object.prototype.hasOwnProperty.call(exactAngles[f], r)) return exactAngles[f][r];
      }
      const t = toRad(x);
      if (f === "tan" && Math.abs(Math.cos(t)) < 1e-15) domain("La tangente no está definida en ese ángulo.");
      const y = Math[f](t);
      return Math.abs(y) < 1e-15 ? 0 : y;
    }
    function ev(node) {
      switch (node.k) {
        case "num": case "const": return finite(node.v);
        case "group": return ev(node.x);
        case "neg": { const x = ev(node.x); const y = -x; if (node.x.k !== "num" && node.x.k !== "const") steps.push("Cambia el signo: −(" + n(x) + ") = " + n(y)); return y; }
        case "post": {
          const x = ev(node.x);
          if (node.op === "%") { const y = x / 100; steps.push("Porcentaje: " + n(x) + " % = " + n(x) + " ÷ 100 = " + n(y)); return y; }
          if (!Number.isInteger(x) || x < 0) domain("El factorial solo se define aquí para enteros no negativos.");
          if (x > 170) domain("El factorial de " + n(x) + " es demasiado grande para la precisión de la calculadora.");
          let y = 1; for (let i = 2; i <= x; i++) y *= i;
          steps.push("Factorial: " + n(x) + "! = " + n(y));
          return y;
        }
        case "fn": {
          const x = ev(node.x);
          let y;
          switch (node.f) {
            case "sqrt": if (x < 0) domain("No existe la raíz cuadrada real de un número negativo (" + n(x) + ")."); y = Math.sqrt(x); break;
            case "cbrt": y = Math.cbrt(x); break;
            case "ln": if (x <= 0) domain("El logaritmo neperiano solo está definido para números positivos."); y = Math.log(x); break;
            case "log": if (x <= 0) domain("El logaritmo decimal solo está definido para números positivos."); y = Math.log10(x); break;
            case "exp": y = Math.exp(x); break;
            case "abs": y = Math.abs(x); break;
            case "asin": case "acos": if (x < -1 || x > 1) domain(NAMES[node.f] + " solo admite valores entre −1 y 1."); y = fromRad(Math[node.f](x)); break;
            case "atan": y = fromRad(Math.atan(x)); break;
            default: y = trig(node.f, x);
          }
          finite(y);
          steps.push("Función: " + NAMES[node.f] + "(" + n(x) + (degrees && ["sin", "cos", "tan"].includes(node.f) ? "°" : "") + ") = " + n(y) + (degrees && ["asin", "acos", "atan"].includes(node.f) ? "°" : ""));
          return y;
        }
        default: {
          const a = ev(node.l), b = ev(node.r);
          let y;
          if (node.op === "+") y = a + b;
          else if (node.op === "-") y = a - b;
          else if (node.op === "*") y = a * b;
          else if (node.op === "/") { if (b === 0) domain("División entre cero: " + n(a) + " ÷ 0 no está definida."); y = a / b; }
          else {
            if (a === 0 && b === 0) domain("0^0 es una indeterminación.");
            if (a === 0 && b < 0) domain("0 elevado a un exponente negativo supone dividir entre cero.");
            if (a < 0 && !Number.isInteger(b)) domain("Una potencia de base negativa con exponente no entero no es un número real.");
            y = Math.pow(a, b);
          }
          finite(y);
          const label = node.op === "^" ? "Potencia" : node.op === "*" || node.op === "/" ? (node.op === "*" ? "Multiplicación" : "División") : node.op === "+" ? "Suma" : "Resta";
          const left = node.op === "^" && a < 0 ? "(" + n(a) + ")" : n(a);
          steps.push(label + ": " + left + " " + OPS[node.op] + " " + (b < 0 ? "(" + n(b) + ")" : n(b)) + " = " + n(y));
          return y;
        }
      }
    }
    const value = ev(tree);
    return { value, steps };
  }

  tools["calculadora-cientifica"] = v => {
    const mode = choice(v.angulos, "angulos", "Unidad de los ángulos", ["grados", "radianes"]);
    const src = String(v.expresion == null ? "" : v.expresion);
    if (src.length > 500) fail("expresion", "Expresión: admite como máximo 500 caracteres.");
    let tree;
    try { tree = parse(src); } catch (error) { fail("expresion", "Expresión: " + error.message); }
    const { value, steps } = evaluate(tree, mode === "grados");
    const shown = show(tree);
    const list = [
      step("Interpretación de la expresión (con multiplicaciones implícitas y paréntesis explícitos).", shown),
      step("Orden de las operaciones: paréntesis, funciones, potencias, multiplicaciones y divisiones de izquierda a derecha, y por último sumas y restas.", steps.length ? steps.slice(0, 80).join("\n") + (steps.length > 80 ? "\n… (" + steps.length + " operaciones en total)" : "") : "No hay operaciones: el valor se lee directamente."),
      step("Resultado.", shown + " = " + fmt(value, 12)),
    ];
    return { rows: [row("Resultado", fmt(value, 12)), row("Expresión interpretada", shown), row("Ángulos en", mode === "grados" ? "grados (°)" : "radianes")], steps: list };
  };
  M.expression = { parse, evaluate, show };
})(typeof EduMath !== "undefined" ? EduMath : require("../core.js"));
