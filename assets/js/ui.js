"use strict";
(() => {
  const M = EduMath;
  const SVG = "http://www.w3.org/2000/svg";

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function matrixTable(matrix, caption) {
    const table = el("table", "matrix");
    if (caption) table.setAttribute("aria-label", caption);
    for (const r of matrix) {
      const tr = el("tr");
      for (const c of r) tr.append(el("td", "", c));
      table.append(tr);
    }
    return table;
  }
  function dataTable(spec) {
    const table = el("table", "data");
    const head = el("thead"), tr = el("tr");
    for (const h of spec.head) { const th = el("th", "", h); th.scope = "col"; tr.append(th); }
    head.append(tr);
    const body = el("tbody");
    for (const r of spec.rows) { const row = el("tr"); for (const c of r) row.append(el("td", "", c)); body.append(row); }
    table.append(head, body);
    const wrap = el("div", "table-wrap");
    wrap.append(table);
    return wrap;
  }
  function renderFigure(fig) {
    const wrap = el("figure", "plot");
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("viewBox", "0 0 " + fig.w + " " + fig.h);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", fig.label);
    for (const item of fig.items) {
      const node = document.createElementNS(SVG, item.tag);
      for (const [k, v] of Object.entries(item.attrs)) node.setAttribute(k, v);
      if (item.text !== undefined) node.textContent = item.text;
      svg.append(node);
    }
    wrap.append(svg, el("figcaption", "", fig.label));
    return wrap;
  }
  function renderSteps(list, steps) {
    list.replaceChildren();
    for (const s of steps) {
      const li = el("li");
      li.append(el("p", "", s.t));
      if (s.m) li.append(el("pre", "math", s.m));
      if (s.matrix) li.append(matrixTable(s.matrix));
      if (s.table) li.append(dataTable(s.table));
      list.append(li);
    }
  }

  // ---------- Calculadoras ----------
  for (const form of document.querySelectorAll("form[data-calculator]")) {
    const slug = form.dataset.calculator;
    const tool = M.tools[slug];
    const page = form.closest(".tool-page");
    const result = page.querySelector(".result");
    const box = result.querySelector(".result-content");
    const placeholder = result.querySelector(".result-placeholder");
    const heading = box.querySelector(".result-label");
    const total = box.querySelector(".result-value");
    const details = box.querySelector("dl");
    const figureSlot = box.querySelector(".figure-slot");
    const stepsSection = page.querySelector(".steps");
    const stepsList = stepsSection.querySelector("ol");
    const feedback = form.querySelector(".feedback");
    const conditional = Array.from(form.querySelectorAll("[data-when]"));

    function syncConditional() {
      for (const block of conditional) {
        const [key, values] = block.dataset.when.split("=");
        const control = form.elements.namedItem(key);
        const show = values.split("|").includes(control.value);
        block.hidden = !show;
        for (const input of block.querySelectorAll("input, select, textarea")) input.disabled = !show;
      }
    }
    function clearFeedback() {
      feedback.textContent = "";
      for (const field of form.querySelectorAll("[aria-invalid]")) {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
      }
    }
    function values() {
      const out = {};
      for (const input of form.querySelectorAll("input[name], select[name], textarea[name]")) {
        if (!input.disabled) out[input.name] = input.value;
      }
      return out;
    }
    function hideResult() {
      box.hidden = true;
      placeholder.hidden = false;
      stepsSection.hidden = true;
    }
    function calculate(focusOnError) {
      clearFeedback();
      let output;
      try {
        output = tool(values());
      } catch (error) {
        hideResult();
        if (!error.field) {
          feedback.textContent = "No se ha podido calcular con estos datos. Revisa los valores introducidos.";
          if (window.console) console.error(error);
          return;
        }
        feedback.textContent = error.message;
        const input = form.elements.namedItem(error.field);
        if (input && input.setAttribute) {
          input.setAttribute("aria-invalid", "true");
          input.setAttribute("aria-describedby", feedback.id);
          if (focusOnError) input.focus();
        }
        return;
      }
      const [primary, ...rows] = output.rows;
      heading.textContent = primary.label;
      total.textContent = primary.value;
      details.replaceChildren();
      for (const r of rows) {
        const dt = el("dt", "", r.label);
        const dd = el("dd", "", r.value);
        if (r.matrix) dd.append(matrixTable(r.matrix, r.label));
        details.append(dt, dd);
      }
      if (primary.matrix) total.append(matrixTable(primary.matrix, primary.label));
      figureSlot.replaceChildren();
      if (output.figure) figureSlot.append(renderFigure(output.figure));
      renderSteps(stepsList, output.steps);
      box.hidden = false;
      placeholder.hidden = true;
      stepsSection.hidden = false;
    }

    form.addEventListener("submit", event => { event.preventDefault(); calculate(true); });
    form.addEventListener("reset", () => setTimeout(() => { syncConditional(); calculate(false); }, 0));
    form.addEventListener("input", event => {
      if (event.target.tagName === "SELECT") return;
      clearFeedback();
      hideResult();
    });
    form.addEventListener("change", event => {
      if (event.target.tagName !== "SELECT") return;
      syncConditional();
      calculate(false);
    });
    for (const key of form.querySelectorAll("[data-insert]")) {
      key.addEventListener("click", () => {
        const input = form.elements.namedItem(key.dataset.target);
        const text = key.dataset.insert;
        const start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? input.value.length;
        input.value = input.value.slice(0, start) + text + input.value.slice(end);
        const caret = start + text.length - (text.endsWith("()") ? 1 : 0);
        input.focus();
        input.setSelectionRange(caret, caret);
        hideResult();
      });
    }
    for (const key of form.querySelectorAll("[data-clear]")) {
      key.addEventListener("click", () => {
        const input = form.elements.namedItem(key.dataset.clear);
        input.value = "";
        input.focus();
        hideResult();
      });
    }
    syncConditional();
    calculate(false);
  }

  // ---------- Ejercicios de práctica ----------
  function answerText(item) {
    if (item.kind === "number") return "≈ " + M.fmt(item.expected, 6) + " (se acepta con dos decimales)";
    if (item.kind === "set" || item.kind === "pair") return item.expected.map(M.fq).join("; ");
    const v = item.expected;
    return M.fq(v) + (v.isInt() ? "" : M.terminating(v) ? " = " + M.decExact(v) : " ≈ " + M.fmt(v.toNumber(), 8));
  }
  function newSeed() {
    if (window.crypto && crypto.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
    return Math.floor(Math.random() * 1000000);
  }
  for (const section of document.querySelectorAll("[data-practice]")) {
    const slug = section.dataset.practice;
    const make = M.practice[slug];
    if (!make) continue;
    const question = section.querySelector(".practice-question");
    const number = section.querySelector(".practice-number");
    const form = section.querySelector("form");
    const input = form.querySelector("input");
    const feedback = section.querySelector(".practice-feedback");
    const solution = section.querySelector(".practice-solution");
    const list = solution.querySelector("ol");
    const answer = solution.querySelector(".practice-answer");
    let item;
    function load(seed) {
      item = make(seed);
      number.textContent = "Ejercicio n.º " + seed;
      question.textContent = item.question;
      input.value = "";
      feedback.textContent = "";
      feedback.className = "practice-feedback";
      solution.hidden = true;
      if (item.hint) input.placeholder = item.hint.replace(/^Escribe /, "");
    }
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!input.value.trim()) { feedback.textContent = "Escribe tu respuesta antes de comprobarla."; feedback.className = "practice-feedback"; input.focus(); return; }
      const ok = M.accepts(item, input.value);
      feedback.textContent = ok ? "¡Correcto! Puedes ver la resolución o pedir otro ejercicio." : "Todavía no. Revisa el planteamiento y vuelve a intentarlo, o consulta la solución.";
      feedback.className = "practice-feedback " + (ok ? "is-right" : "is-wrong");
    });
    section.querySelector("[data-action=new]").addEventListener("click", () => { load(newSeed()); question.focus(); });
    section.querySelector("[data-action=solution]").addEventListener("click", () => {
      answer.textContent = "Respuesta: " + answerText(item);
      renderSteps(list, M.tools[slug](item.inputs).steps);
      solution.hidden = false;
      answer.focus();
    });
    load(Number(section.dataset.seed) || 1);
  }

  // ---------- Vista previa autónoma (un único HTML) ----------
  const previewSections = Array.from(document.querySelectorAll("[data-preview-route]"));
  if (previewSections.length) {
    const main = document.getElementById("contenido");
    const showRoute = () => {
      const route = location.hash.slice(1) || "/";
      const [path, anchor] = route.split("#");
      const active = previewSections.find(s => s.dataset.previewRoute === path) || previewSections[0];
      for (const s of previewSections) s.hidden = s !== active;
      const target = anchor && document.getElementById(anchor);
      if (target) target.scrollIntoView(); else { main.focus({ preventScroll: true }); window.scrollTo(0, 0); }
    };
    window.addEventListener("hashchange", showRoute);
    showRoute();
  }
})();
