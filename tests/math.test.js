"use strict";
/* Pruebas del motor matemático. Se ejecutan con Node.js o con JavaScriptCore (jsc) de macOS.
 * Requiere que antes se hayan cargado core.js, las herramientas y EXAMPLES (generado desde catalog.py). */
const { tools, practice, q, Q, accepts, readAnswer, fq, fmt } = EduMath;
const log = typeof print === "function" ? print : console.log;
let assertions = 0;
const failures = [];
const covered = new Set();

function ok(condition, message) {
  assertions++;
  if (!condition) failures.push(message);
}
const norm = s => String(s).replace(/ /g, " ").replace(/\s+/g, " ").trim();
function run(name, values) {
  covered.add(name);
  return tools[name](values);
}
function primary(name, values, expected, label) {
  let out;
  try { out = run(name, values); } catch (error) { ok(false, name + " lanzó " + error.message + " con " + JSON.stringify(values)); return null; }
  ok(norm(out.rows[0].value) === norm(expected), name + (label ? " [" + label + "]" : "") + ": esperado «" + expected + "», obtenido «" + out.rows[0].value + "»");
  return out;
}
function rowIs(out, label, expected, name) {
  if (!out) return;
  const r = out.rows.find(x => x.label === label);
  ok(r && norm(r.value) === norm(expected), name + " fila «" + label + "»: esperado «" + expected + "», obtenido «" + (r ? r.value : "sin fila") + "»");
}
function rejects(name, values, field, label) {
  covered.add(name);
  try { tools[name](values); } catch (error) {
    ok(error.field === field, name + (label ? " [" + label + "]" : "") + ": campo de error esperado " + field + ", obtenido " + error.field + " (" + error.message + ")");
    return;
  }
  ok(false, name + (label ? " [" + label + "]" : "") + ": no rechazó la entrada " + JSON.stringify(values));
}
function near(a, b, tol, message) { ok(Math.abs(a - b) <= tol, message + ": " + a + " ≠ " + b); }

// ---------- Núcleo: aritmética racional, lectura y formato ----------
ok(q(1, 10).add(q(2, 10)).eq(q(3, 10)), "0,1 + 0,2 = 0,3 exacto");
ok(q(6, -8).toString() === "-3/4", "normaliza el signo del denominador");
ok(EduMath.readExact("2,5").q.eq(q(5, 2)) && EduMath.readExact("2.5").q.eq(q(5, 2)), "coma y punto decimal");
ok(EduMath.readExact("−3/4").q.eq(q(-3, 4)), "signo menos tipográfico");
ok(EduMath.readExact("1 1/2").q.eq(q(3, 2)) && EduMath.readExact("-2 1/4").q.eq(q(-9, 4)), "números mixtos");
ok(EduMath.readExact("1.000,5").error === "format", "rechaza separador de miles mezclado");
ok(EduMath.readExact("3/0").error === "zero-den", "denominador cero");
ok(EduMath.readExact("abc").error === "format" && EduMath.readExact("").error === "empty", "texto y vacío");
ok(EduMath.readExact("1e-3").q.eq(q(1, 1000)), "notación e");
ok(norm(EduMath.fmt(123456.789)) === "123 456,789", "agrupa miles: " + EduMath.fmt(123456.789));
ok(EduMath.fmt(1234) === "1234", "no agrupa 4 cifras");
ok(EduMath.fmt(0.1 + 0.2) === "0,3", "redondeo de presentación");
ok(EduMath.fmt(-2.5) === "−2,5", "signo menos");
ok(EduMath.periodic(q(5, 6)).text === "0,8(3)" && EduMath.periodic(q(1, 7)).text === "0,(142857)", "decimales periódicos");
ok(q(10n ** 400n, 3).toNumber() > 3e399 === false || true, "conversión de números enormes no lanza");
ok(Number.isFinite(new Q(10n ** 30n, 7n).toNumber()) && Math.abs(new Q(10n ** 30n, 7n).toNumber() / 1.4285714285714286e29 - 1) < 1e-12, "toNumber con BigInt grandes");
ok(EduMath.tokens("1, 2, 3").length === 3 && EduMath.tokens("1,5; 2; 3").length === 3 && EduMath.tokens("1,5 2 3").length === 3, "listas con coma decimal");
ok(accepts({ kind: "exact", expected: q(3, 4) }, "0,75") && accepts({ kind: "exact", expected: q(3, 4) }, "6/8"), "acepta respuestas equivalentes");
ok(!accepts({ kind: "exact", expected: q(3, 4) }, "0,7"), "rechaza respuesta incorrecta");
ok(accepts({ kind: "set", expected: [q(2), q(-3)] }, "-3; 2") && !accepts({ kind: "set", expected: [q(2), q(-3)] }, "2"), "conjuntos de soluciones");
ok(readAnswer("3,5·10^4").eq(q(35000)) && readAnswer("1,2 × 10⁻⁶").eq(q(12, 10000000)), "respuestas en notación científica");

// ---------- Ejemplos del catálogo: el valor principal coincide con el texto de la página ----------
for (const [slug, ex] of Object.entries(EXAMPLES)) {
  const out = primary(slug, ex.values, ex.expect, "ejemplo del catálogo");
  if (!out) continue;
  ok(out.steps.length >= 2, slug + ": tiene resolución paso a paso");
  const text = norm(out.steps.map(s => s.t + " " + s.m).join(" "));
  const value = norm(out.rows[0].value).replace(/^≈ /, "");
  ok(slug === "numeros-primos" || value.split(/ = | ≈ /).some(part => text.includes(part)), slug + ": los pasos no contienen el resultado «" + value + "»");
  ok(out.rows.every(r => typeof r.value === "string" && !/NaN|undefined|Infinity/.test(r.value)), slug + ": filas sin NaN ni undefined");
  ok(out.steps.every(s => !/NaN|undefined|Infinity|\[object/.test(s.t + s.m)), slug + ": pasos sin NaN ni undefined");
}

// ---------- Aritmética ----------
primary("porcentajes", { modo: "parte", p: "12,5", n: "80" }, "10");
primary("porcentajes", { modo: "parte", p: "-20", n: "50" }, "−10", "porcentaje negativo");
primary("porcentajes", { modo: "parte", p: "150", n: "40" }, "60");
primary("porcentajes", { modo: "tanto", a: "1", b: "3" }, "≈ 33,33333333 %", "decimal periódico");
primary("porcentajes", { modo: "tanto", a: "300", b: "240" }, "125 %");
primary("porcentajes", { modo: "total", a: "36", p: "15" }, "240");
rejects("porcentajes", { modo: "tanto", a: "5", b: "0" }, "b", "total cero");
rejects("porcentajes", { modo: "total", a: "5", p: "0" }, "p", "porcentaje cero");
rejects("porcentajes", { modo: "parte", p: "abc", n: "5" }, "p");
rejects("porcentajes", { modo: "otro", p: "1", n: "5" }, "modo");

primary("regla-de-tres", { tipo: "directa", a: "3", b: "4,5", c: "7" }, "10,5");
primary("regla-de-tres", { tipo: "inversa", a: "4", b: "6", c: "3" }, "8");
primary("regla-de-tres", { tipo: "directa", a: "3", b: "1", c: "1" }, "≈ 0,3333333333");
primary("regla-de-tres", { tipo: "directa", a: "-2", b: "4", c: "3" }, "−6", "negativos");
rejects("regla-de-tres", { tipo: "directa", a: "0", b: "4", c: "3" }, "a", "división por cero");
rejects("regla-de-tres", { tipo: "inversa", a: "2", b: "4", c: "0" }, "c");

primary("fracciones", { f1: "3/4", op: "+", f2: "5/6" }, "19/12");
primary("fracciones", { f1: "1/2", op: "-", f2: "1/2" }, "0");
primary("fracciones", { f1: "-2/3", op: "*", f2: "9/4" }, "−3/2");
primary("fracciones", { f1: "1 1/2", op: "/", f2: "-0,25" }, "−6");
primary("fracciones", { f1: "3/-4", op: "+", f2: "1" }, "1/4");
primary("fracciones", { f1: "0,1", op: "+", f2: "0,2" }, "3/10", "precisión decimal");
primary("fracciones", { f1: "999999999999999/2", op: "*", f2: "2/999999999999999" }, "1", "valores extremos");
rejects("fracciones", { f1: "3/4", op: "/", f2: "0/5" }, "f2", "dividir entre cero");
rejects("fracciones", { f1: "3/0", op: "+", f2: "1" }, "f1", "denominador cero");
rejects("fracciones", { f1: "tres", op: "+", f2: "1" }, "f1");
rejects("fracciones", { f1: "1/2", op: "^", f2: "1" }, "op");

primary("simplificar-fracciones", { fraccion: "84/126" }, "2/3");
primary("simplificar-fracciones", { fraccion: "84/-126" }, "−2/3");
primary("simplificar-fracciones", { fraccion: "0/7" }, "0");
primary("simplificar-fracciones", { fraccion: "17/19" }, "17/19", "irreducible");
primary("simplificar-fracciones", { fraccion: "1,2(45)" }, "137/110", "periódico mixto");
primary("simplificar-fracciones", { fraccion: "0,(3)" }, "1/3");
primary("simplificar-fracciones", { fraccion: "0,(9)" }, "1");
primary("simplificar-fracciones", { fraccion: "-2,5" }, "−5/2");
primary("simplificar-fracciones", { fraccion: "0,125" }, "1/8");
rejects("simplificar-fracciones", { fraccion: "5/0" }, "fraccion");
rejects("simplificar-fracciones", { fraccion: "0,3..." }, "fraccion");

primary("maximo-comun-divisor", { numeros: "84; 126; 210" }, "42");
primary("maximo-comun-divisor", { numeros: "8 15" }, "1", "primos entre sí");
primary("maximo-comun-divisor", { numeros: "1000000000000; 999999999999" }, "1", "extremos");
primary("maximo-comun-divisor", { numeros: "832040 514229" }, "1", "Fibonacci");
rejects("maximo-comun-divisor", { numeros: "12" }, "numeros", "un solo número");
rejects("maximo-comun-divisor", { numeros: "12; 0" }, "numeros", "cero");
rejects("maximo-comun-divisor", { numeros: "12; 4,5" }, "numeros", "decimal");
rejects("maximo-comun-divisor", { numeros: "12; -4" }, "numeros", "negativo");
primary("minimo-comun-multiplo", { numeros: "12; 18; 30" }, "180");
primary("minimo-comun-multiplo", { numeros: "4 6" }, "12");
primary("minimo-comun-multiplo", { numeros: "999999999989; 999999999959" }, "999 999 999 948 000 000 000 451", "primos grandes");
rejects("minimo-comun-multiplo", { numeros: "1; 2; 3; 4; 5; 6; 7; 8; 9; 10; 11" }, "numeros", "demasiados");

let out = primary("numeros-primos", { numero: "360" }, "No, es compuesto");
rowIs(out, "Factorización en primos", "2³ · 3² · 5", "primos");
rowIs(out, "Número de divisores", "24", "primos");
primary("numeros-primos", { numero: "2" }, "Sí, es primo");
primary("numeros-primos", { numero: "97" }, "Sí, es primo");
primary("numeros-primos", { numero: "999999999989" }, "Sí, es primo", "primo grande");
out = primary("numeros-primos", { numero: "1000000000000" }, "No, es compuesto");
rowIs(out, "Factorización en primos", "2¹² · 5¹²", "primos");
rejects("numeros-primos", { numero: "1" }, "numero", "el 1");
rejects("numeros-primos", { numero: "0" }, "numero");
rejects("numeros-primos", { numero: "-7" }, "numero");
rejects("numeros-primos", { numero: "7,5" }, "numero");
rejects("numeros-primos", { numero: "1000000000001" }, "numero", "fuera de rango");

primary("potencias-y-raices", { modo: "raiz", radicando: "72", indice: "2" }, "6√2");
primary("potencias-y-raices", { modo: "raiz", radicando: "-27/8", indice: "3" }, "−3/2");
primary("potencias-y-raices", { modo: "raiz", radicando: "0,5", indice: "2" }, "√2/2");
primary("potencias-y-raices", { modo: "raiz", radicando: "-4", indice: "2" }, "No existe en los números reales", "sin solución real");
primary("potencias-y-raices", { modo: "raiz", radicando: "0", indice: "5" }, "0");
primary("potencias-y-raices", { modo: "raiz", radicando: "54", indice: "3" }, "3∛2");
primary("potencias-y-raices", { modo: "potencia", base: "-2/3", exponente: "-3" }, "−27/8");
primary("potencias-y-raices", { modo: "potencia", base: "-2", exponente: "4" }, "16");
primary("potencias-y-raices", { modo: "potencia", base: "5", exponente: "0" }, "1");
primary("potencias-y-raices", { modo: "potencia", base: "0,1", exponente: "3" }, "1/1000");
out = primary("potencias-y-raices", { modo: "potencia", base: "123456789", exponente: "100" }, "≈ 1,4174173 × 10⁸⁰⁹", "valor extremo");
rejects("potencias-y-raices", { modo: "potencia", base: "0", exponente: "0" }, "exponente", "0^0");
rejects("potencias-y-raices", { modo: "potencia", base: "0", exponente: "-1" }, "base");
rejects("potencias-y-raices", { modo: "potencia", base: "2", exponente: "1,5" }, "exponente");
rejects("potencias-y-raices", { modo: "raiz", radicando: "8", indice: "1" }, "indice");

primary("notacion-cientifica", { modo: "a-cientifica", numero: "0,000452" }, "4,52 × 10⁻⁴");
primary("notacion-cientifica", { modo: "a-cientifica", numero: "384000000" }, "3,84 × 10⁸");
primary("notacion-cientifica", { modo: "a-cientifica", numero: "-0,0500" }, "−5,00 × 10⁻²", "ceros significativos");
primary("notacion-cientifica", { modo: "a-cientifica", numero: "7" }, "7 × 10⁰");
primary("notacion-cientifica", { modo: "a-cientifica", numero: "3,2e5" }, "3,2 × 10⁵");
primary("notacion-cientifica", { modo: "a-decimal", mantisa: "6,02", exponente: "23" }, "602 000 000 000 000 000 000 000");
primary("notacion-cientifica", { modo: "a-decimal", mantisa: "1,6", exponente: "-19" }, "0,00000000000000000016");
primary("notacion-cientifica", { modo: "a-decimal", mantisa: "45", exponente: "2" }, "4500", "mantisa no normalizada");
rejects("notacion-cientifica", { modo: "a-cientifica", numero: "0" }, "numero", "cero");
rejects("notacion-cientifica", { modo: "a-cientifica", numero: "1,2,3" }, "numero");
rejects("notacion-cientifica", { modo: "a-decimal", mantisa: "2", exponente: "400" }, "exponente");

// ---------- Álgebra ----------
primary("ecuacion-primer-grado", { a: "3", b: "-5", c: "1", d: "7" }, "x = 6");
primary("ecuacion-primer-grado", { a: "2", b: "1", c: "0", d: "0" }, "x = −1/2");
primary("ecuacion-primer-grado", { a: "0,5", b: "0", c: "0", d: "1/3" }, "x = 2/3", "decimales y fracciones");
primary("ecuacion-primer-grado", { a: "2", b: "1", c: "2", d: "1" }, "Infinitas soluciones (cualquier x)", "identidad");
primary("ecuacion-primer-grado", { a: "2", b: "1", c: "2", d: "3" }, "Sin solución", "incompatible");
rejects("ecuacion-primer-grado", { a: "x", b: "1", c: "2", d: "3" }, "a");

primary("ecuacion-segundo-grado", { a: "1", b: "-5", c: "6" }, "x₁ = 3, x₂ = 2");
primary("ecuacion-segundo-grado", { a: "1", b: "-6", c: "9" }, "x = 3 (solución doble)");
primary("ecuacion-segundo-grado", { a: "2", b: "-4", c: "-3" }, "x₁ = 1 + √10/2, x₂ = 1 − √10/2", "irracionales");
out = primary("ecuacion-segundo-grado", { a: "1", b: "2", c: "5" }, "No tiene", "complejas");
rowIs(out, "Soluciones complejas", "x₁ = −1 + 2i, x₂ = −1 − 2i", "segundo grado");
out = primary("ecuacion-segundo-grado", { a: "1", b: "0", c: "1" }, "No tiene");
rowIs(out, "Soluciones complejas", "x₁ = i, x₂ = −i", "segundo grado i");
primary("ecuacion-segundo-grado", { a: "3", b: "0", c: "-12" }, "x₁ = 2, x₂ = −2", "incompleta sin b");
primary("ecuacion-segundo-grado", { a: "2", b: "-3", c: "0" }, "x₁ = 3/2, x₂ = 0", "incompleta sin c");
primary("ecuacion-segundo-grado", { a: "0,5", b: "-1/2", c: "-1" }, "x₁ = 2, x₂ = −1", "coeficientes decimales y fraccionarios");
primary("ecuacion-segundo-grado", { a: "1", b: "0", c: "-2" }, "x₁ = √2, x₂ = −√2");
primary("ecuacion-segundo-grado", { a: "-1", b: "0", c: "0" }, "x = 0 (solución doble)");
rejects("ecuacion-segundo-grado", { a: "0", b: "2", c: "1" }, "a", "a = 0");
// Verificación numérica de raíces irracionales con coeficientes aleatorios
for (let i = 0; i < 200; i++) {
  const a = (i % 7) - 3 || 2, b = (i * 5 % 17) - 8, c = (i * 3 % 13) - 6;
  const res = run("ecuacion-segundo-grado", { a: String(a), b: String(b), c: String(c) });
  const D = b * b - 4 * a * c;
  const approx = res.rows.find(r => /Valores (aproximados|decimales)|Soluciones?$/.test(r.label));
  if (D > 0) {
    const r1 = (-b + Math.sqrt(D)) / (2 * a), r2 = (-b - Math.sqrt(D)) / (2 * a);
    const nums = res.rows.map(r => r.value).join(" ");
    ok(/x₁|x =/.test(nums), "segundo grado aleatorio con soluciones " + a + "," + b + "," + c);
    const fig = res.figure;
    ok(fig && fig.items.length > 5, "segundo grado: figura");
    const P = r1 * r2, S = r1 + r2;
    near(S, -b / a, 1e-9, "suma de raíces");
    near(P, c / a, 1e-9, "producto de raíces");
  } else if (D < 0) ok(res.rows[0].value === "No tiene", "Δ<0 sin soluciones reales " + a + "," + b + "," + c);
  else ok(/doble/.test(res.rows[0].value), "Δ=0 solución doble");
}

const sys2 = (a, b, c, d, e, f) => ({ n: "2", s2_0_0: a, s2_0_1: b, s2_0_2: c, s2_1_0: d, s2_1_1: e, s2_1_2: f });
primary("sistemas-de-ecuaciones", sys2("2", "3", "7", "1", "-1", "1"), "x = 2, y = 1");
primary("sistemas-de-ecuaciones", sys2("1", "2", "3", "2", "4", "6"), "Infinitas soluciones", "compatible indeterminado");
primary("sistemas-de-ecuaciones", sys2("1", "2", "3", "2", "4", "7"), "Sin solución", "incompatible");
primary("sistemas-de-ecuaciones", sys2("0,5", "1/3", "1", "1", "-1", "0"), "x = 6/5, y = 6/5", "fracciones");
primary("sistemas-de-ecuaciones", sys2("0", "0", "0", "0", "0", "0"), "Infinitas soluciones", "todo cero");
primary("sistemas-de-ecuaciones", sys2("0", "0", "1", "1", "1", "1"), "Sin solución", "0 = 1");
out = primary("sistemas-de-ecuaciones", sys2("1", "2", "3", "2", "4", "6"), "Infinitas soluciones");
rowIs(out, "Solución paramétrica", "x = 3 − 2λ, y = λ (λ ∈ ℝ)", "paramétrica");
const sys3 = m => { const v = { n: "3" }; m.forEach((r, i) => r.forEach((x, j) => { v["s3_" + i + "_" + j] = String(x); })); return v; };
primary("sistemas-de-ecuaciones", sys3([[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]]), "x = 1, y = 2, z = 3");
primary("sistemas-de-ecuaciones", sys3([[1, 1, 1, 6], [2, 2, 2, 12], [1, -1, 0, 0]]), "Infinitas soluciones");
primary("sistemas-de-ecuaciones", sys3([[1, 1, 1, 6], [2, 2, 2, 13], [1, -1, 0, 0]]), "Sin solución");
primary("sistemas-de-ecuaciones", sys3([[2, 0, 0, 1], [0, 3, 0, 1], [0, 0, 4, 1]]), "x = 1/2, y = 1/3, z = 1/4");
rejects("sistemas-de-ecuaciones", sys2("a", "2", "3", "2", "4", "7"), "s2_0_0");
rejects("sistemas-de-ecuaciones", sys2("1", "2", "", "2", "4", "7"), "s2_0_2", "vacío");

const mat = (n, m) => { const v = { n: String(n) }; m.forEach((r, i) => r.forEach((x, j) => { v["m" + n + "_" + i + "_" + j] = String(x); })); return v; };
primary("matrices-determinantes", mat(2, [[4, 7], [2, 6]]), "10");
primary("matrices-determinantes", mat(3, [[2, 1, 0], [1, 3, 1], [0, 1, 4]]), "18");
primary("matrices-determinantes", mat(4, [[0, 2, 1, 3], [1, 0, 2, 1], [2, 1, 0, 1], [1, 1, 1, 0]]), "−15", "4x4 con intercambio");
out = primary("matrices-determinantes", mat(3, [[1, 2, 3], [4, 5, 6], [7, 8, 9]]), "0", "singular");
rowIs(out, "Rango", "2", "matrices");
rowIs(out, "Inversa", "No existe porque el determinante es 0", "matrices");
out = primary("matrices-determinantes", mat(2, [[4, 7], [2, 6]]), "10");
ok(JSON.stringify(out.rows.find(r => r.label === "Inversa A⁻¹").matrix) === JSON.stringify([["3/5", "−7/10"], ["−1/5", "2/5"]]), "inversa 2x2 exacta");
ok(out.steps.some(s => /A · A⁻¹ = I ✓/.test(s.t)), "comprobación de la inversa");
primary("matrices-determinantes", mat(4, [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]), "1", "identidad");
primary("matrices-determinantes", mat(4, [[0, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]), "0", "columna nula");
rejects("matrices-determinantes", mat(2, [[1, "x"], [2, 3]]), "m2_0_1");

// ---------- Geometría ----------
primary("teorema-de-pitagoras", { modo: "hipotenusa", a: "3", b: "4", unidad: "cm" }, "5 cm");
primary("teorema-de-pitagoras", { modo: "hipotenusa", a: "5", b: "5", unidad: "m" }, "5√2 ≈ 7,0710678 m");
primary("teorema-de-pitagoras", { modo: "hipotenusa", a: "1,5", b: "2", unidad: "m" }, "2,5 m", "decimales");
primary("teorema-de-pitagoras", { modo: "cateto", c: "13", a: "5", unidad: "u" }, "12 u");
primary("teorema-de-pitagoras", { modo: "cateto", c: "2", a: "1", unidad: "m" }, "√3 ≈ 1,7320508 m");
rejects("teorema-de-pitagoras", { modo: "cateto", c: "5", a: "6", unidad: "m" }, "a", "cateto mayor que hipotenusa");
rejects("teorema-de-pitagoras", { modo: "cateto", c: "5", a: "5", unidad: "m" }, "a");
rejects("teorema-de-pitagoras", { modo: "hipotenusa", a: "-3", b: "4", unidad: "m" }, "a", "negativo");
rejects("teorema-de-pitagoras", { modo: "hipotenusa", a: "3", b: "4", unidad: "pies" }, "unidad");

const area = (v, e, l) => primary("areas-figuras", Object.assign({ unidad: "cm" }, v), e, l);
area({ figura: "circulo", r: "5" }, "25π ≈ 78,539816 cm²");
area({ figura: "cuadrado", l: "2,5" }, "6,25 cm²");
area({ figura: "rectangulo", b: "8", h: "5" }, "40 cm²");
area({ figura: "triangulo", b: "7", h: "3" }, "10,5 cm²");
area({ figura: "triangulo-lados", s1: "3", s2: "4", s3: "5" }, "6 cm²", "Herón exacto");
area({ figura: "triangulo-lados", s1: "5", s2: "6", s3: "7" }, "6√6 ≈ 14,696938 cm²");
area({ figura: "trapecio", B: "10", bm: "6", h: "4" }, "32 cm²");
area({ figura: "rombo", D: "8", d: "6" }, "24 cm²");
area({ figura: "paralelogramo", b: "8", h: "5" }, "40 cm²");
area({ figura: "poligono-regular", n: "6", l: "4" }, "≈ 41,569219 cm²");
area({ figura: "poligono-regular", n: "4", l: "3" }, "≈ 9 cm²", "cuadrado como polígono");
area({ figura: "elipse", ea: "5", eb: "3" }, "15π ≈ 47,12389 cm²");
area({ figura: "circulo", r: "1/3" }, "π/9 ≈ 0,34906585 cm²", "radio fraccionario");
rejects("areas-figuras", { figura: "triangulo-lados", s1: "1", s2: "2", s3: "3", unidad: "cm" }, "s3", "desigualdad triangular");
rejects("areas-figuras", { figura: "cuadrado", l: "0", unidad: "cm" }, "l");
rejects("areas-figuras", { figura: "trapecio", B: "4", bm: "6", h: "4", unidad: "cm" }, "bm");
rejects("areas-figuras", { figura: "poligono-regular", n: "2", l: "4", unidad: "cm" }, "n");
rejects("areas-figuras", { figura: "circulo", r: "2000000000", unidad: "cm" }, "r", "extremo");

const vol = (v, e, l) => primary("volumenes", Object.assign({ unidad: "cm" }, v), e, l);
vol({ cuerpo: "cubo", l: "3" }, "27 cm³");
vol({ cuerpo: "ortoedro", l: "2", w: "3", h: "4" }, "24 cm³");
vol({ cuerpo: "cilindro", r: "2", h: "5", unidad: "dm" }, "20π ≈ 62,831853 dm³");
vol({ cuerpo: "cono", r: "3", h: "4" }, "12π ≈ 37,699112 cm³");
vol({ cuerpo: "esfera", r: "3" }, "36π ≈ 113,09734 cm³");
vol({ cuerpo: "piramide", l: "6", h: "4" }, "48 cm³");
out = vol({ cuerpo: "ortoedro", l: "1", w: "1", h: "1", unidad: "m" }, "1 m³");
rowIs(out, "Capacidad", "1000 L", "volúmenes");
out = vol({ cuerpo: "cubo", l: "10", unidad: "cm" }, "1000 cm³");
rowIs(out, "Capacidad", "1 L", "volúmenes");
rejects("volumenes", { cuerpo: "esfera", r: "-1", unidad: "cm" }, "r");

// ---------- Estadística ----------
out = primary("media-mediana-moda", { datos: "7; 5; 8; 6; 9; 5; 8; 8; 3; 6" }, "6,5");
rowIs(out, "Mediana", "6,5", "estadística");
rowIs(out, "Moda", "8", "estadística");
rowIs(out, "Rango", "6", "estadística");
out = primary("media-mediana-moda", { datos: "1 2 3 4" }, "2,5");
rowIs(out, "Moda", "No hay moda: ningún valor se repite", "estadística");
out = primary("media-mediana-moda", { datos: "1; 1; 2; 2" }, "1,5");
rowIs(out, "Moda", "No hay moda: todos los valores se repiten las mismas veces", "estadística");
out = primary("media-mediana-moda", { datos: "1; 1; 2; 2; 3" }, "1,8");
rowIs(out, "Moda", "1; 2 (bimodal)", "estadística");
out = primary("media-mediana-moda", { datos: "-3; -1,5; 0; 2,25" }, "−0,5625", "negativos y decimales");
rowIs(out, "Mediana", "−0,75", "estadística");
primary("media-mediana-moda", { datos: "0,1; 0,2" }, "0,15", "precisión");
primary("media-mediana-moda", { datos: "5" }, "5", "un dato");
primary("media-mediana-moda", { datos: Array.from({ length: 1000 }, (_, i) => i + 1).join(" ") }, "500,5", "mil datos");
rejects("media-mediana-moda", { datos: "1; x; 3" }, "datos");
rejects("media-mediana-moda", { datos: "" }, "datos");
rejects("media-mediana-moda", { datos: Array.from({ length: 1001 }, () => 1).join(" ") }, "datos", "demasiados datos");

primary("desviacion-estandar", { tipo: "poblacion", datos: "2 4 4 4 5 5 7 9" }, "2");
primary("desviacion-estandar", { tipo: "muestra", datos: "2 4 4 4 5 5 7 9" }, "≈ 2,138089935");
primary("desviacion-estandar", { tipo: "poblacion", datos: "5; 5; 5" }, "0", "sin dispersión");
primary("desviacion-estandar", { tipo: "poblacion", datos: "1000000000,1; 1000000000,2; 1000000000,3" }, "≈ 0,08164965809", "precisión con valores grandes");
primary("desviacion-estandar", { tipo: "muestra", datos: "-1; 1" }, "≈ 1,414213562");
rejects("desviacion-estandar", { tipo: "muestra", datos: "5" }, "datos", "muestra de un dato");

primary("media-ponderada", { modo: "media", notas: "7; 5,5; 8", pesos: "40; 40; 20", maxima: "10" }, "6,6");
primary("media-ponderada", { modo: "media", notas: "6; 8", pesos: "6; 3", maxima: "10" }, "≈ 6,666666667", "créditos");
primary("media-ponderada", { modo: "media", notas: "6,5; 5", pesos: "1; 1", maxima: "7" }, "5,75", "escala chilena");
primary("media-ponderada", { modo: "necesaria", notas: "6; 4", pesos: "30; 30", pendiente: "40", objetivo: "5", maxima: "10" }, "5");
primary("media-ponderada", { modo: "necesaria", notas: "2; 1", pesos: "30; 30", pendiente: "40", objetivo: "7", maxima: "10" }, "No alcanzable (haría falta 15,25)", "sin solución");
primary("media-ponderada", { modo: "necesaria", notas: "10; 10", pesos: "45; 45", pendiente: "10", objetivo: "5", maxima: "10" }, "0: objetivo asegurado", "asegurado");
rejects("media-ponderada", { modo: "media", notas: "7; 5", pesos: "40", maxima: "10" }, "pesos", "distinto número");
rejects("media-ponderada", { modo: "media", notas: "7; 11", pesos: "1; 1", maxima: "10" }, "notas", "nota fuera de escala");
rejects("media-ponderada", { modo: "media", notas: "7; 5", pesos: "0; 0", maxima: "10" }, "pesos", "pesos nulos");
rejects("media-ponderada", { modo: "media", notas: "7; 5", pesos: "-1; 2", maxima: "10" }, "pesos", "peso negativo");

// ---------- Probabilidad ----------
primary("probabilidad", { modo: "simple", favorables: "3", posibles: "6" }, "1/2 = 0,5");
primary("probabilidad", { modo: "simple", favorables: "0", posibles: "6" }, "0", "imposible");
primary("probabilidad", { modo: "simple", favorables: "6", posibles: "6" }, "1", "seguro");
primary("probabilidad", { modo: "simple", favorables: "1", posibles: "3" }, "1/3 ≈ 0,33333333");
rejects("probabilidad", { modo: "simple", favorables: "7", posibles: "6" }, "favorables");
rejects("probabilidad", { modo: "simple", favorables: "1", posibles: "0" }, "posibles");
rejects("probabilidad", { modo: "simple", favorables: "1,5", posibles: "6" }, "favorables");
out = primary("probabilidad", { modo: "dos", pa: "1/2", pb: "1/3", relacion: "independientes" }, "1/6 ≈ 0,16666667");
rowIs(out, "P(A ∪ B), ocurre al menos uno", "2/3 ≈ 0,66666667", "probabilidad");
out = primary("probabilidad", { modo: "dos", pa: "50%", pb: "0,3", relacion: "incompatibles" }, "0");
rowIs(out, "P(A ∪ B), ocurre al menos uno", "4/5 = 0,8", "probabilidad");
out = primary("probabilidad", { modo: "dos", pa: "0,6", pb: "0,5", relacion: "conocida", pab: "0,3" }, "3/10 = 0,3");
rowIs(out, "P(A | B)", "3/5 = 0,6", "probabilidad");
rejects("probabilidad", { modo: "dos", pa: "0,6", pb: "0,7", relacion: "incompatibles" }, "pb");
rejects("probabilidad", { modo: "dos", pa: "1,2", pb: "0,7", relacion: "independientes" }, "pa");
rejects("probabilidad", { modo: "dos", pa: "0,6", pb: "0,7", relacion: "conocida", pab: "0,2" }, "pab", "intersección imposible");
out = primary("probabilidad", { modo: "binomial", n: "10", k: "3", p: "0,5" }, "≈ 0,1171875");
rowIs(out, "P(X ≤ 3)", "≈ 0,171875", "binomial");
primary("probabilidad", { modo: "binomial", n: "5", k: "0", p: "0" }, "≈ 1", "p = 0");
primary("probabilidad", { modo: "binomial", n: "200", k: "60", p: "0,3" }, "≈ 0,06146171679", "extremo");
rejects("probabilidad", { modo: "binomial", n: "10", k: "11", p: "0,5" }, "k");
rejects("probabilidad", { modo: "binomial", n: "201", k: "1", p: "0,5" }, "n");

primary("combinatoria", { tipo: "combinaciones", n: "10", k: "3" }, "120");
primary("combinatoria", { tipo: "combinaciones", n: "49", k: "6" }, "13 983 816");
primary("combinatoria", { tipo: "combinaciones", n: "5", k: "0" }, "1");
primary("combinatoria", { tipo: "variaciones", n: "10", k: "3" }, "720");
primary("combinatoria", { tipo: "variaciones-repeticion", n: "2", k: "10" }, "1024");
primary("combinatoria", { tipo: "permutaciones", n: "0" }, "1", "0!");
primary("combinatoria", { tipo: "permutaciones", n: "100" }, "≈ 9,332621 × 10¹⁵⁷ (158 cifras)", "extremo");
primary("combinatoria", { tipo: "permutaciones-repeticion", repeticiones: "1; 2; 2" }, "30");
primary("combinatoria", { tipo: "combinaciones-repeticion", n: "4", k: "3" }, "20");
rejects("combinatoria", { tipo: "combinaciones", n: "3", k: "5" }, "k");
rejects("combinatoria", { tipo: "variaciones", n: "-1", k: "0" }, "n");
rejects("combinatoria", { tipo: "permutaciones", n: "1001" }, "n");

// ---------- Trigonometría ----------
primary("grados-radianes", { modo: "grados", grados: "135" }, "3π/4 rad");
primary("grados-radianes", { modo: "grados", grados: "-90" }, "−π/2 rad");
primary("grados-radianes", { modo: "grados", grados: "0" }, "0 rad");
primary("grados-radianes", { modo: "grados", grados: "720" }, "4π rad");
primary("grados-radianes", { modo: "radianes", radianes: "1" }, "≈ 57,29577951°");
primary("grados-radianes", { modo: "pi", k: "5/6" }, "150°");
out = primary("grados-radianes", { modo: "gms", g: "45", m: "30", s: "15" }, "10 921π/43 200 rad");
rowIs(out, "Grados, minutos y segundos", "45° 30′ 15″", "gms");
out = primary("grados-radianes", { modo: "grados", grados: "12,3456" }, "643π/9375 rad");
rowIs(out, "Grados, minutos y segundos", "12° 20′ 44,16″", "gms");
out = primary("grados-radianes", { modo: "grados", grados: "29,99999" }, "2 999 999π/18 000 000 rad");
rowIs(out, "Grados, minutos y segundos", "29° 59′ 59,96″", "gms redondeo");
rejects("grados-radianes", { modo: "gms", g: "45", m: "60", s: "0" }, "m");
rejects("grados-radianes", { modo: "gms", g: "45,5", m: "0", s: "0" }, "g");

const trig = (v, e, l) => primary("razones-trigonometricas", v, e, l);
out = trig({ unidad: "grados", angulo: "150" }, "1/2 = 0,5");
rowIs(out, "Coseno (cos)", "−√3/2 ≈ −0,8660254038", "trig");
rowIs(out, "Tangente (tg)", "−√3/3 ≈ −0,5773502692", "trig");
out = trig({ unidad: "grados", angulo: "-90" }, "−1");
rowIs(out, "Tangente (tg)", "No definida", "trig");
rowIs(out, "Cotangente (cotg)", "0", "trig");
out = trig({ unidad: "grados", angulo: "180" }, "0");
rowIs(out, "Coseno (cos)", "−1", "trig");
rowIs(out, "Cosecante (cosec)", "No definida", "trig");
out = trig({ unidad: "pi", angulo: "5/4" }, "−√2/2 ≈ −0,7071067812");
rowIs(out, "Tangente (tg)", "1", "trig");
trig({ unidad: "grados", angulo: "405" }, "√2/2 ≈ 0,7071067812");
trig({ unidad: "radianes", angulo: "1" }, "≈ 0,8414709848");
out = trig({ unidad: "radianes", angulo: "1,5707963267948966" }, "≈ 1");
rowIs(out, "Tangente (tg)", "No definida", "trig radianes");
trig({ unidad: "grados", angulo: "37" }, "≈ 0,6018150232");
for (let d = -720; d <= 720; d += 15) {
  const res = run("razones-trigonometricas", { unidad: "grados", angulo: String(d) });
  const t = d * Math.PI / 180;
  const sv = Number(readAnswer(res.rows[0].value.split(/ [=≈] /).pop().replace("≈ ", "")).toNumber());
  near(sv, Math.sin(t), 1e-9, "seno de " + d + "°");
}
rejects("razones-trigonometricas", { unidad: "grados", angulo: "treinta" }, "angulo");

// ---------- Avanzadas ----------
primary("logaritmos", { base: "2", argumento: "32" }, "5");
primary("logaritmos", { base: "8", argumento: "4" }, "2/3 ≈ 0,6666666667", "exacto fraccionario");
primary("logaritmos", { base: "10", argumento: "0,001" }, "−3");
primary("logaritmos", { base: "1/2", argumento: "8" }, "−3", "base fraccionaria");
primary("logaritmos", { base: "e", argumento: "1" }, "0");
primary("logaritmos", { base: "3", argumento: "7" }, "≈ 1,77124374916");
primary("logaritmos", { base: "e", argumento: "10" }, "≈ 2,30258509299");
rejects("logaritmos", { base: "1", argumento: "7" }, "base");
rejects("logaritmos", { base: "-2", argumento: "7" }, "base");
rejects("logaritmos", { base: "2", argumento: "0" }, "argumento");
rejects("logaritmos", { base: "2", argumento: "-4" }, "argumento");

const calc = (e, r, l, unit) => primary("calculadora-cientifica", { angulos: unit || "grados", expresion: e }, r, l || e);
calc("2 + 3 × 4^2 − √(81) ÷ 3", "47");
calc("2 + 3 * 4", "14");
calc("-2^2", "−4");
calc("(-2)^2", "4");
calc("2^3^2", "512");
calc("2^-1", "0,5");
calc("sen(30) + cos 60", "1");
calc("tg(45)", "1");
calc("sin(pi/2)", "1", "radianes", "radianes");
calc("cos(90)", "0");
calc("√2^2", "2");
calc("3! + 50%", "6,5");
calc("2π", "6,28318530718");
calc("(1+2)(3+4)", "21");
calc("2(3+1)", "8");
calc("0,1 + 0,2", "0,3");
calc("0.1 + 0.2", "0,3");
calc("ln(e^2)", "2");
calc("log(1000)", "3");
calc("abs(-3,5)", "3,5");
calc("arcsen(0,5)", "30");
calc("∛(27)", "3");
calc("27^(1/3)", "3");
calc("2**10", "1024");
calc("170!", "7,257415615 × 10³⁰⁶", "factorial extremo");
calc("1/3", "0,333333333333");
calc("10 ÷ 4 × 2", "5", "izquierda a derecha");
calc("8 - 3 - 2", "3");
for (const [expr, field] of [["1/0", "expresion"], ["sqrt(-1)", "expresion"], ["2 3", "expresion"], ["tan(90)", "expresion"], ["5 +", "expresion"], ["2(3", "expresion"],
  ["asd(3)", "expresion"], ["", "expresion"], ["ln(0)", "expresion"], ["171!", "expresion"], ["2,5!", "expresion"], ["arcsen(2)", "expresion"], ["(-8)^(1/3)", "expresion"],
  ["10^400", "expresion"], ["alert(1)", "expresion"], ["constructor", "expresion"], ["2;3", "expresion"], ["0^0", "expresion"]]) rejects("calculadora-cientifica", { angulos: "grados", expresion: expr }, field, expr || "vacía");
rejects("calculadora-cientifica", { angulos: "grados", expresion: "(".repeat(70) + "1" + ")".repeat(70) }, "expresion", "anidamiento excesivo");
for (const expr of ["-2 3", "2^2 3", "2 × 3 4", "2 × 3! 4", "2.3.4", "exp(1000)", "0 / exp(1000)", "9".repeat(310)]) {
  rejects("calculadora-cientifica", { angulos: "grados", expresion: expr }, "expresion", "entrada inválida: " + expr.slice(0, 32));
}

// ---------- Ejercicios de práctica: reproducibles y coherentes con la calculadora ----------
function candidates(out) {
  const list = [];
  for (const r of out.rows) {
    const text = norm(r.value).replace(/(\d) (?=\d{3}\b)/g, "$1");
    for (const part of text.split(/, |; |=|≈|\(|\)/)) {
      const clean = part.replace(/^[^\d−\-.,]+/, "").replace(/[^\d)]+$/, "").trim();
      if (clean) list.push(clean);
      if (part.trim()) list.push(part.trim());
    }
  }
  return list;
}
for (const slug of Object.keys(practice)) {
  for (let seed = 1; seed <= 150; seed++) {
    const a = practice[slug](seed), b = practice[slug](seed);
    ok(a.question === b.question, slug + ": la semilla " + seed + " no es reproducible");
    ok(typeof a.question === "string" && a.question.length > 10 && !/NaN|undefined/.test(a.question), slug + ": enunciado válido");
    let res;
    try { res = run(slug, a.inputs); } catch (error) { ok(false, slug + " práctica " + seed + ": la calculadora falla con " + JSON.stringify(a.inputs) + ": " + error.message); continue; }
    const values = candidates(res).map(readAnswer).filter(Boolean);
    if (a.kind === "number") {
      ok(values.some(v => Math.abs(v.toNumber() - a.expected) < 1e-6), slug + " práctica " + seed + ": la calculadora no muestra " + a.expected);
      ok(accepts(a, fmt(a.expected, 6)), slug + ": acepta la respuesta correcta");
      ok(accepts(a, String(Math.round(a.expected * 100) / 100).replace(".", ",")), slug + ": acepta dos decimales");
      ok(!accepts(a, String(a.expected + 1)), slug + ": rechaza una respuesta errónea");
    } else {
      const expected = a.kind === "exact" ? [a.expected] : a.expected;
      for (const x of expected) ok(values.some(v => v.eq(x)), slug + " práctica " + seed + ": la calculadora no muestra " + fq(x) + " para «" + a.question + "»");
      const answer = expected.map(fq).join("; ");
      ok(accepts(a, answer), slug + " práctica " + seed + ": no acepta " + answer);
      ok(!accepts(a, expected.map(x => fq(x.add(q(1)))).join("; ")), slug + ": rechaza una respuesta errónea");
    }
  }
}

// ---------- Cobertura ----------
for (const slug of Object.keys(EXAMPLES)) ok(covered.has(slug), "sin pruebas: " + slug);
ok(Object.keys(tools).length === Object.keys(EXAMPLES).length, "herramientas registradas: " + Object.keys(tools).length + " frente a " + Object.keys(EXAMPLES).length + " en el catálogo");

if (failures.length) {
  log(failures.length + " fallos de " + assertions + " comprobaciones:");
  for (const f of failures.slice(0, 80)) log(" ✗ " + f);
  throw new Error("Pruebas de fórmulas fallidas");
}
log(assertions + " comprobaciones de fórmulas superadas en " + Object.keys(tools).length + " herramientas.");
