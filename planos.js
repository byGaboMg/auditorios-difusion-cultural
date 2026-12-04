"use strict";
/* Geometría y catálogo compartidos por index.html e iluminacion.html */
const NS = "http://www.w3.org/2000/svg";
const f = n => Math.round(n * 1000) / 1000;
const deg = r => r * 180 / Math.PI;
const fmt = (n, d = 2) => n.toFixed(d);
function el(tag, attrs, parent){
  const e = document.createElementNS(NS, tag);
  if (attrs) for (const k in attrs) if (attrs[k] != null) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function txt(parent, x, d, s, size, cls, extra){
  const t = el("text", Object.assign({x: f(x), y: f(-d), "font-size": size, "text-anchor": "middle", class: cls}, extra || {}), parent);
  t.textContent = s;
  return t;
}
/* Coordenadas del mundo en metros: x a la derecha, d = distancia "hacia el público". En SVG: Y = -d (escenario abajo). */
const P = (x, d) => `${f(x)},${f(-d)}`;
const polar = (C, R, t) => [C[0] + R * Math.sin(t), C[1] + R * Math.cos(t)];
function sector(C, R1, R2, t1, t2){
  const a = polar(C, R1, t1), b = polar(C, R1, t2), c = polar(C, R2, t2), d = polar(C, R2, t1);
  return `M${P(...a)}A${R1} ${R1} 0 0 1 ${P(...b)}L${P(...c)}A${R2} ${R2} 0 0 0 ${P(...d)}Z`;
}
function arcPath(C, R, t1, t2){ return `M${P(...polar(C, R, t1))}A${f(R)} ${f(R)} 0 0 1 ${P(...polar(C, R, t2))}`; }
function stairs(g, x1, x2, d1, d2, n){
  el("rect", {class: "feature", x: f(Math.min(x1, x2)), y: f(-d2), width: f(Math.abs(x2 - x1)), height: f(d2 - d1)}, g);
  for (let i = 1; i < n; i++){ const d = d1 + (d2 - d1) * i / n; el("line", {class: "tread", x1: f(x1), x2: f(x2), y1: f(-d), y2: f(-d)}, g); }
}
function dim(g, x1, d1, x2, d2, label, o){
  o = Object.assign({side: 1, fs: .5, at: .5}, o || {});
  const X1 = x1, Y1 = -d1, X2 = x2, Y2 = -d2;
  el("line", {class: "dim", x1: f(X1), y1: f(Y1), x2: f(X2), y2: f(Y2)}, g);
  const ang = Math.atan2(Y2 - Y1, X2 - X1), t = .22;
  for (const [X, Y] of [[X1, Y1], [X2, Y2]]){
    const a = ang - Math.PI / 4;
    el("line", {class: "dim", x1: f(X - Math.cos(a) * t), y1: f(Y - Math.sin(a) * t), x2: f(X + Math.cos(a) * t), y2: f(Y + Math.sin(a) * t)}, g);
    const p = ang + Math.PI / 2;
    el("line", {class: "dim", x1: f(X - Math.cos(p) * t * .9), y1: f(Y - Math.sin(p) * t * .9), x2: f(X + Math.cos(p) * t * .9), y2: f(Y + Math.sin(p) * t * .9)}, g);
  }
  let a = deg(ang); if (a > 90) a -= 180; if (a <= -90) a += 180;
  const mx = X1 + (X2 - X1) * o.at, my = Y1 + (Y2 - Y1) * o.at;
  const tg = el("g", {transform: `translate(${f(mx)} ${f(my)}) rotate(${f(a)})`}, g);
  const y = o.side > 0 ? -.16 : o.fs * .8 + .12;
  const t2 = el("text", {x: 0, y: f(y), "font-size": o.fs, "text-anchor": "middle", class: "dim-t"}, tg);
  t2.textContent = label;
}
function ext(g, x1, d1, x2, d2){ el("line", {class: "ext", x1: f(x1), y1: f(-d1), x2: f(x2), y2: f(-d2)}, g); }
function note(g, x, d, lines, o){
  o = Object.assign({fs: .5, anchor: "start", head: true}, o || {});
  lines.forEach((s, i) => txt(g, x, d - i * o.fs * 1.45, s, o.fs, i === 0 && o.head ? "bp-h" : "bp-t", {"text-anchor": o.anchor}));
}
function gridDefs(svg, pfx){
  const defs = el("defs", null, svg);
  const p1 = el("pattern", {id: pfx + "g1", width: 1, height: 1, patternUnits: "userSpaceOnUse"}, defs);
  el("path", {d: "M1 0H0V1", class: "g1"}, p1);
  const p5 = el("pattern", {id: pfx + "g5", width: 5, height: 5, patternUnits: "userSpaceOnUse"}, defs);
  el("rect", {width: 5, height: 5, fill: `url(#${pfx}g1)`}, p5);
  el("path", {d: "M5 0H0V5", class: "g5"}, p5);
  return `url(#${pfx}g5)`;
}
function person(g, hx, hb){
  el("circle", {class: "person", cx: f(hx), cy: f(-(hb + 1.58)), r: .12}, g);
  el("path", {class: "person", d: `M${P(hx, hb + 1.46)}L${P(hx, hb + .85)}L${P(hx - .18, hb)}M${P(hx, hb + .85)}L${P(hx + .18, hb)}M${P(hx - .3, hb + 1.05)}L${P(hx, hb + 1.35)}L${P(hx + .3, hb + 1.05)}`}, g);
}

/* ======================================================================
   Catálogo de equipo (tipo → nombre, modelo, color y forma del símbolo)
   ====================================================================== */
const EQ = {
  IS7:   {cat: "audio", name: "Arreglo lineal", model: "Adamson IS7", color: "#e8590c", shape: "array"},
  IS118: {cat: "audio", name: "Subwoofer", model: "Adamson IS118", color: "#7048e8", shape: "sub"},
  PT8:   {cat: "audio", name: "Monitor de escenario", model: "Adamson Point 8", color: "#0ca678", shape: "wedge"},
  KPT:   {cat: "audio", name: "Altavoz surround / cine", model: "Klipsch KPT 80860 H", color: "#1c7ed6", shape: "box"},
  KI398: {cat: "audio", name: "Arreglo lineal", model: "Klipsch KI-398-RGL", color: "#e8590c", shape: "array"},
  KPT684:{cat: "audio", name: "Subwoofer", model: "Klipsch KPT-684-SW", color: "#7048e8", shape: "sub"},
  KI172: {cat: "audio", name: "Monitor de escenario", model: "Klipsch KI-172-B-SMA II", color: "#0ca678", shape: "wedge"},
  TVL:   {cat: "luces", name: "Reflector LED especial", model: "Elation TVL2000", color: "#f59f00", shape: "bigrect"},
  ORQ:   {cat: "luces", name: "Reflector LED pequeño (luz de orquesta)", model: "", color: "#20c997", shape: "mini"},
  PHX:   {cat: "luces", name: "Reflector LED elipsoidal (leko)", model: "Altman PHX 1 RGBW", color: "#d6336c", shape: "ellip"},
  SPAR:  {cat: "luces", name: "Reflector PAR", model: "Altman Spectra PAR", color: "#4263eb", shape: "par"},
  SIX:   {cat: "luces", name: "Barra LED", model: "Elation SIX 098", color: "#1098ad", shape: "bar"},
  QW7:   {cat: "luces", name: "Cabeza móvil wash", model: "ADJ Vizi Q Wash 7", color: "#ae3ec9", shape: "head"},
  BSW:   {cat: "luces", name: "Cabeza móvil beam / spot / wash", model: "ADJ Vizi BSW 300", color: "#74b816", shape: "head"},
  CUE:   {cat: "luces", name: "Cegadora (minibrutos)", model: "Elation CUE242", color: "#a0522d", shape: "blinder"},
  ICHIP: {cat: "luces", name: "Cañón seguidor", model: "Strong ICHIP", color: "#e03131", shape: "spot"},
  ENC:   {cat: "luces", name: "Luminaria elipsoidal", model: "ADJ Encore Profile 1000", color: "#d6336c", shape: "ellip"},
  HEX:   {cat: "luces", name: "Luminaria PAR LED", model: "ADJ 7P HEX IP", color: "#4263eb", shape: "par"},
  UB9:   {cat: "luces", name: "Luminaria barra LED", model: "ADJ UB 9H", color: "#1098ad", shape: "bar"},
  PROJ:  {cat: "video", name: "Proyector", model: "", color: "#f76707", shape: "proj"}
};
const SHAPES = {
  array: g => { el("rect", {class: "s", x: -.55, y: -.28, width: 1.1, height: .56, rx: .06}, g); el("line", {class: "wl", x1: -.45, x2: .45, y1: -.09, y2: -.09}, g); el("line", {class: "wl", x1: -.45, x2: .45, y1: .09, y2: .09}, g); },
  sub: g => { el("rect", {class: "s", x: -.38, y: -.38, width: .76, height: .76, rx: .06}, g); el("circle", {class: "w", cx: 0, cy: 0, r: .2}, g); },
  wedge: g => { el("polygon", {class: "s", points: "-.38,-.2 .38,-.2 .28,.22 -.28,.22"}, g); },
  box: g => { el("rect", {class: "s", x: -.27, y: -.24, width: .54, height: .48, rx: .05}, g); el("circle", {class: "w", cx: 0, cy: .05, r: .12}, g); },
  ellip: g => { el("rect", {class: "s", x: -.12, y: -.4, width: .24, height: .44, rx: .05}, g); el("circle", {class: "s", cx: 0, cy: .12, r: .17}, g); el("circle", {class: "w", cx: 0, cy: .12, r: .07}, g); },
  par: g => { el("circle", {class: "s", cx: 0, cy: 0, r: .22}, g); el("circle", {class: "w", cx: 0, cy: 0, r: .09}, g); },
  bar: g => { el("rect", {class: "s", x: -.48, y: -.09, width: .96, height: .18, rx: .04}, g); },
  bigrect: g => { el("rect", {class: "s", x: -.5, y: -.25, width: 1, height: .5, rx: .05}, g); el("rect", {class: "w", x: -.38, y: -.13, width: .76, height: .26, rx: .02}, g); },
  mini: g => { el("circle", {class: "s", cx: 0, cy: 0, r: .14}, g); el("circle", {class: "w", cx: 0, cy: 0, r: .055}, g); },
  panel: g => { el("rect", {class: "s", x: -.21, y: -.21, width: .42, height: .42, rx: .04}, g); el("rect", {class: "w", x: -.11, y: -.11, width: .22, height: .22}, g); },
  head: g => { el("circle", {class: "s", cx: 0, cy: 0, r: .25}, g); el("circle", {class: "w", cx: 0, cy: .05, r: .1}, g); },
  spot: g => { el("polygon", {class: "s", points: "-.13,-.6 .13,-.6 .2,.25 -.2,.25"}, g); el("circle", {class: "s", cx: 0, cy: .28, r: .18}, g); el("circle", {class: "w", cx: 0, cy: .28, r: .07}, g); },
  blinder: g => { el("rect", {class: "s", x: -.28, y: -.2, width: .56, height: .4, rx: .05}, g); el("circle", {class: "w", cx: -.12, cy: 0, r: .08}, g); el("circle", {class: "w", cx: .12, cy: 0, r: .08}, g); },
  proj: g => { el("rect", {class: "s", x: -.5, y: -.32, width: 1, height: .64, rx: .08}, g); el("circle", {class: "w", cx: .18, cy: .2, r: .13}, g); }
};
function eqRot(it){
  if (it.rot != null) return it.rot;
  if (!it.aim) return 0;
  return deg(Math.atan2(-(it.aim[0] - it.x), it.d - it.aim[1]));
}
/* Monitores de escenario: opcionales (no siempre están montados) */
const MONITORS = ["PT8", "KI172"];
function drawEq(g, it, sc){
  const T = EQ[it.type];
  const eg = el("g", {class: "eq", "data-type": it.type, transform: `translate(${f(it.x)} ${f(-it.d)}) rotate(${f(eqRot(it))}) scale(${sc})`}, g);
  eg.style.setProperty("--ec", T.color);
  SHAPES[T.shape](eg);
  eg._item = it;
  if (MONITORS.includes(it.type)) eg.classList.add("mon");
  if (it.qty > 1) txt(g, it.x + (it.qx || 0), it.d + (it.qd != null ? it.qd : -.95 * sc), "×" + it.qty, .42 * sc, "qty");
  return eg;
}

/* ======================================================================
   AUDITORIO A · "Ing. Alejo Peralta"
   ====================================================================== */
function buildA(){
  const C = [0, -5.5], sw = .5, W = .53, RW = 39.0;
  const pol = (R, t) => polar(C, R, t), pp = (R, t) => P(...pol(R, t));
  const seats = [];
  const range = (n, fn) => Array.from({length: n}, (_, j) => fn(j));
  const side = (n, start, R, s) => range(n, j => s * (start + (j + .5) * sw / R));
  const mid = (n, R) => range(n, j => (j - (n - 1) / 2) * sw / R);
  const LEVEL = {PI: "Inferior", PC: "Inferior", PD: "Inferior", SR: "Inferior", AL: "Superior", AI: "Superior", AC: "Superior", AJ: "Superior", AR: "Superior", FP: "Superior"};
  const rowLabels = [];
  function pushRow(row, R, list){
    list.sort((a, b) => a.t - b.t);
    let n = 0, sr = 0;
    for (const s of list){
      const [x, d] = pol(R, s.t);
      const o = {row, sec: s.sec, level: LEVEL[s.sec], x, d, rot: deg(s.t)};
      if (s.sec === "SR"){ o.num = null; o.id = "SR" + (++sr); o.name = "Silla de ruedas " + sr; o.rowName = "Fila A (frente)"; }
      else {
        o.num = ++n;
        if (row === "Post"){ o.id = "POST" + n; o.name = "Posterior " + n; o.rowName = "Fila posterior"; }
        else { o.id = row + n; o.name = row + n; o.rowName = "Fila " + row; }
      }
      seats.push(o);
    }
  }
  const low = {L: [10,11,11,12,12,13,13,14], C: [12,13,13,14,15,16,16,16], R: [7,11,11,12,12,13,14,14]};
  [..."ABCDEFGH"].forEach((row, i) => {
    const R = 20 + i * .95, list = [];
    side(low.L[i], .21, R, -1).forEach(t => list.push({sec: "PI", t}));
    mid(low.C[i], R).forEach(t => list.push({sec: "PC", t}));
    side(low.R[i], .21, R, 1).forEach(t => list.push({sec: "PD", t}));
    if (row === "A") for (let k = 0; k < 3; k++) list.push({sec: "SR", t: .21 + (7 * sw + (k + .5) * .75) / R});
    pushRow(row, R, list);
    rowLabels.push([row, R, -.505]);
  });
  const up = {
    AL: [9,11,11,12,12,12,12,12,12,13,13],
    AI: [0,0,0,7,7,7,8,8,8,9,9],
    // Bloque central de I a P; en Q y R está la cabina de control (más profunda)
    AC: [9,11,12,13,13,14,14,15,16,0,0],
    AJ: [0,0,0,7,7,7,8,8,9,9,9],
    AR: [9,11,12,12,12,12,12,12,12,13,13]
  };
  [..."IJKLMNÑOPQR"].forEach((row, k) => {
    const R = 28.6 + k * .9, list = [];
    side(up.AL[k], .295, R, -1).forEach(t => list.push({sec: "AL", t}));
    side(up.AI[k], .14, R, -1).forEach(t => list.push({sec: "AI", t}));
    mid(up.AC[k], R).forEach(t => list.push({sec: "AC", t}));
    side(up.AJ[k], .14, R, 1).forEach(t => list.push({sec: "AJ", t}));
    side(up.AR[k], .295, R, 1).forEach(t => list.push({sec: "AR", t}));
    pushRow(row, R, list);
    rowLabels.push([row, R, -.508]);
  });
  { const R = 38.45, list = [];
    side(28, .14, R, -1).forEach(t => list.push({sec: "FP", t}));
    side(28, .14, R, 1).forEach(t => list.push({sec: "FP", t}));
    pushRow("Post", R, list); }

  const sections = [
    ["PI", "Platea izquierda"], ["PC", "Platea central"], ["PD", "Platea derecha"],
    ["AL", "Anfiteatro lateral izq."], ["AI", "Anfiteatro interior izq."], ["AC", "Anfiteatro central"],
    ["AJ", "Anfiteatro interior der."], ["AR", "Anfiteatro lateral der."], ["FP", "Fila posterior"],
    ["SR", "Silla de ruedas"]
  ].map(([k, name]) => ({k, name, level: LEVEL[k]}));

  const R0 = (9.7 + 5.5) / Math.cos(W);
  const CAB0 = 36.3; // frente de la cabina (radio), justo detrás de la fila P
  function drawBase(g){
    el("path", {class: "house", d: `M${P(8,1.2)}L${P(8,8)}L${pp(R0,W)}L${pp(RW,W)}A${RW} ${RW} 0 0 0 ${pp(RW,-W)}L${pp(R0,-W)}L${P(-8,8)}L${P(-8,1.2)}Q${P(0,-1.2)} ${P(8,1.2)}Z`}, g);
    el("path", {class: "stage", d: `M${P(-8,1.2)}Q${P(0,-1.2)} ${P(8,1.2)}L${P(8,9.7)}L${P(7.9,9.7)}Q${P(0,16.7)} ${P(-7.9,9.7)}L${P(-8,9.7)}Z`}, g);
    [1, -1].forEach(s => el("line", {class: "wall", x1: s * 7.9, y1: -9.7, x2: f(s * R0 * Math.sin(W)), y2: -9.7}, g));
    el("line", {class: "pantalla", x1: -5, y1: -5.6, x2: 5, y2: -5.6}, g);
    [2.6, 4.4].forEach(d => [1, -1].forEach(s => el("line", {class: "pierna", x1: s * 5.8, y1: -d, x2: s * 7.95, y2: -d}, g)));
    [1, -1].forEach(s => stairs(g, s * 3.05, s * 4.15, 12.45, 13.6, 4));
    el("path", {class: "parapet", d: arcPath(C, 28.2, -W, W)}, g);
    [[.14, .262], [-.262, -.14]].forEach(([t1, t2]) => {
      el("path", {class: "feature", d: sector(C, 28.25, 30.85, t1, t2)}, g);
      for (let r = 28.6; r < 30.7; r += .35) el("path", {class: "tread", d: arcPath(C, r, t1 + .008, t2 - .008)}, g);
    });
    el("path", {class: "feature", d: sector(C, CAB0, RW, -.12, .12)}, g);
  }
  function drawLabels(g){
    txt(g, 0, 8.3, "ESCENARIO", .8, "lbl normal-only");
    txt(g, 0, 5.85, "PANTALLA", .34, "lbl-s");
    txt(g, 0, .55, "CICLORAMA", .34, "lbl-s");
    [1, -1].forEach(s => txt(g, s * 6.85, 3.3, "PIERNAS", .3, "lbl-s"));
    txt(g, 0, 32.0, "CABINA DE CONTROL", .42, "lbl-s");
    [.2, -.2].forEach(t => { const [x, d] = pol(29.55, t); txt(g, x, d + .15, "ACCESO", .3, "lbl-s"); txt(g, x, d - .3, "PÚBLICO", .3, "lbl-s"); });
    for (const [row, R, t] of rowLabels){ const [x, d] = pol(R, t); txt(g, x, d - .15, row, .42, "rowlbl"); }
    txt(g, -15.0, 18.4, "NIVEL INFERIOR", .62, "lbl", {"text-anchor": "end"});
    txt(g, -15.0, 17.6, "filas A–H · 305 butacas", .45, "lbl-s", {"text-anchor": "end"});
    txt(g, -20.4, 27.0, "NIVEL SUPERIOR", .62, "lbl", {"text-anchor": "end"});
    txt(g, -20.4, 26.2, "filas I–R + posterior · 559", .45, "lbl-s", {"text-anchor": "end"});
  }
  function drawTech(g){
    [.8, 1.7, 3.5, 7.8, 8.8].forEach(d => el("line", {class: "vara", x1: -7.6, x2: 7.6, y1: -d, y2: -d}, g));
    txt(g, 7.75, 8.65, "varas", .3, "bp-t", {"text-anchor": "start"});
    dim(g, -7.175, 6.2, -5, 6.2, "2.17", {fs: .4});
    dim(g, -5, 6.2, 5, 6.2, "10.00 pantalla", {fs: .42, at: .22});
    dim(g, 5, 6.2, 7.175, 6.2, "2.17", {fs: .4});
    dim(g, -7.175, 7.0, 7.175, 7.0, "14.35", {fs: .45, at: .25});
    ext(g, -7.175, 5.6, -7.175, 7.2); ext(g, 7.175, 5.6, 7.175, 7.2);
    dim(g, -7.9, 9.7, 7.9, 9.7, "15.80 boca de escena", {fs: .48, at: .74});
    dim(g, -1.5, 0, -1.5, 13.2, "13.20", {fs: .48});
    dim(g, 1.5, 0, 1.5, 5.6, "5.60", {fs: .45, side: -1});
    dim(g, 1.5, 5.6, 1.5, 13.2, "7.60", {fs: .45, side: -1});
    dim(g, 0, 5.6, 0, 22.7, "17.10", {fs: .5, at: .5});
    ext(g, -1.8, 13.2, 1.8, 13.2); ext(g, -1.8, 0, 1.8, 0);
    note(g, -26, 6.6, ["ALTURAS (desde piso de escenario)", "Piso → luces / varas: 6.00 m", "Piso → plafón: 7.50 m"], {fs: .5});
    el("path", {class: "leader", d: `M${P(-14.4, 6.2)}L${P(-8.4, 6.2)}`}, g);
    note(g, 10.5, 1.6, ["CICLORAMA", "6 m de largo · caída 4 m", "ojillos a cada 50 cm"], {fs: .45});
    el("path", {class: "leader", d: `M${P(10.3, 1.2)}L${P(6.5, .5)}`}, g);
    el("circle", {class: "mark", cx: -8.35, cy: -9.1, r: .2}, g);
    note(g, -9.0, 10.6, ["CENTROS DE CARGA"], {fs: .4, anchor: "end"});
    note(g, 12.4, 14.4, ["3 LUGARES PARA SILLA", "DE RUEDAS (frente, fila A)"], {fs: .4});
    dim(g, -3.4, 30.8, -3.4, 33.5, "≈2.70", {fs: .38});
    dim(g, -4.35, 31.05, 4.35, 31.05, "≈8.70 cabina", {fs: .38, at: .28});
  }

  /* ---- Audio (plano "Sistema de audio") ---- */
  const audio = [];
  [-1, 1].forEach(s => {
    audio.push({type: "IS7", x: s * 8.5, d: 10.7, aim: [0, 24], qty: 4, tag: "Arreglo lateral, colgado junto al proscenio"});
    audio.push({type: "IS118", x: s * 7.15, d: 11.05, aim: [0, 24], tag: "Al pie del arreglo lateral"});
    audio.push({type: "PT8", x: s * 4.9, d: 10.7, aim: [s * 4.9, 2], tag: "Borde del escenario, apunta a los artistas"});
    audio.push({type: "PT8", x: s * 2.0, d: 12.1, aim: [s * 2.0, 2], tag: "Borde del escenario, apunta a los artistas"});
    [21.5, 25.0].forEach(R => { const [x, d] = pol(R, s * .508); audio.push({type: "KPT", x, d, aim: [0, 20], tag: "Surround · muro lateral, nivel inferior"}); });
    [31.5, 35.0].forEach(R => { const [x, d] = pol(R, s * .508); audio.push({type: "KPT", x, d, aim: [0, 26], tag: "Surround · muro lateral, nivel superior"}); });
    [.40, .19].forEach(t => { const [x, d] = pol(38.75, s * t); audio.push({type: "KPT", x, d, aim: [0, 18], tag: "Back surround · muro posterior"}); });
  });
  audio.push({type: "IS7", x: 0, d: 10.3, aim: [0, 24], qty: 4, qd: 1.15, tag: "Arreglo central, colgado sobre el proscenio"});

  /* ---- Iluminación (plano "Sistema de iluminación") ---- */
  const luces = [], VARAS = [1.0, 3.0, 5.0, 7.2, 8.8];
  const L = (type, x, d, o) => luces.push(Object.assign({type, x, d}, o || {}));
  [0, 3.2, -3.2, 6.4, -6.4].forEach(x => { L("SIX", x, 1.0, {rot: 0, tag: "Vara 1 (ciclorama)"}); L("SIX", x, 3.0, {rot: 0, tag: "Vara 2"}); });
  [1.6, -1.6, 4.8, -4.8].forEach(x => L("TVL", x, 1.0, {rot: 0, tag: "Vara 1 (ciclorama)"}));
  [4.8, -4.8].forEach(x => L("SPAR", x, 3.0, {tag: "Vara 2"}));
  [1.6, -1.6, 4.8, -4.8].forEach(x => L("QW7", x, 5.0, {tag: "Vara 3"}));
  [3.2, -3.2, 6.4, -6.4].forEach(x => L("SPAR", x, 5.0, {tag: "Vara 3"}));
  [1.6, -1.6, 4.8, -4.8].forEach(x => L("BSW", x, 7.2, {tag: "Vara 4"}));
  [0, 3.2, -3.2, 6.4, -6.4].forEach(x => L("TVL", x, 7.2, {rot: 0, tag: "Vara 4"}));
  [1.2, -1.2, 3.6, -3.6, 6.0, -6.0].forEach(x => L("TVL", x, 8.8, {rot: 0, tag: "Vara 5"}));
  L("TVL", 0, 11.7, {rot: 0, tag: "Proscenio, al centro"});
  [-1, 1].forEach(s => [1.7, 3.9, 6.1, 8.3].forEach((d0, i) => {
    const tag = `Barra lateral de escenario ${i + 1}`;
    [d0 - .85, d0 - .3, d0 + .25].forEach(d => L("SPAR", s * 7.6, d, {aim: [0, d0], tag}));
    L("PHX", s * 7.6, d0 + .82, {aim: [0, d0], tag});
  }));
  [-1, 1].forEach(s => [["PHX", 18.7], ["CUE", 19.4], ["SPAR", 20.1], ["SPAR", 20.75], ["SPAR", 21.4]].forEach(([type, R]) => {
    const [x, d] = pol(R, s * .512); L(type, x, d, {aim: [0, 9], tag: "Barra lateral de sala"});
  }));
  const FRONT = [[-.42, -.24], [-.1, .1], [.24, .42]];
  [25.0, 28.6].forEach((R, a) => FRONT.forEach(([t1, t2], b) => {
    for (let i = 0; i < 5; i++){ const [x, d] = pol(R, t1 + (t2 - t1) * i / 4); L("PHX", x, d, {aim: [0, 8], tag: `Barra frontal ${a * 3 + b + 1} (puente sobre la sala)`}); }
  }));
  [-1, 1].forEach(s => { const [x, d] = pol(38.2, s * .135); L("ICHIP", x, d, {aim: [0, 8], tag: "Junto a la cabina de control"}); });
  function drawPipes(g){
    VARAS.forEach(d => el("line", {class: "pipe", x1: -7.1, x2: 7.1, y1: -d, y2: -d}, g));
    [-1, 1].forEach(s => [1.7, 3.9, 6.1, 8.3].forEach(d0 => el("line", {class: "pipe", x1: s * 7.6, x2: s * 7.6, y1: f(-(d0 - 1.15)), y2: f(-(d0 + 1.1))}, g)));
    [-1, 1].forEach(s => el("path", {class: "pipe", d: `M${pp(18.3, s * .512)}L${pp(21.8, s * .512)}`}, g));
    [25.0, 28.6].forEach(R => FRONT.forEach(([t1, t2]) => el("path", {class: "pipe", d: arcPath(C, R, t1 - .015, t2 + .015)}, g)));
    VARAS.forEach((d, i) => txt(g, -7.4, d - .12, "V" + (i + 1), .34, "lbl-s", {"text-anchor": "end"}));
  }

  // Barras como segmentos rectos (las frontales son arcos cortos: la cuerda difiere < 10 cm)
  const side_ = s => s < 0 ? "izq." : "der.";
  const bars = [
    ...VARAS.map((d, i) => ({name: "Vara " + (i + 1), x1: -7.1, d1: d, x2: 7.1, d2: d})),
    ...[-1, 1].flatMap(s => [1.7, 3.9, 6.1, 8.3].map((d0, i) => ({name: `Lat. esc. ${side_(s)} ${i + 1}`, x1: s * 7.6, d1: d0 - 1.15, x2: s * 7.6, d2: d0 + 1.1}))),
    ...[-1, 1].map(s => { const a = pol(18.3, s * .512), b = pol(21.8, s * .512); return {name: `Lateral sala ${side_(s)}`, x1: a[0], d1: a[1], x2: b[0], d2: b[1]}; }),
    ...[25.0, 28.6].flatMap((R, a) => FRONT.map(([t1, t2], b) => { const p = pol(R, t1 - .015), q = pol(R, t2 + .015); return {name: "Frontal " + (a * 3 + b + 1), x1: p[0], d1: p[1], x2: q[0], d2: q[1]}; }))
  ];

  /* ---- Video ---- */
  const video = {
    projector: "Epson Pro L1490UNL (láser, WUXGA 16:10)", aspect: 1.6, availH: 7.5, availLabel: "piso de escenario → plafón 7.50 m",
    fondoD: x => { const t = (x + 8) / 16; return 1.2 * (1 - 4 * t * (1 - t)); },
    defaultW: 10, minW: 4, maxW: 16,
    positions: [
      {key: "cabina", label: "Cabina de control", x: 0, d: 31.15, cx: 31.15, ch: 8.4, note: "Desde la ventana de la cabina, al fondo del nivel superior.",
        target: {label: "la pantalla", fondoD: () => 5.6, corteFondo: {x: 5.6, hb: .3}, availH: 6.0, availLabel: "piso de escenario → varas 6.00 m", maxImgW: 10}},
      {key: "centro", label: "Centro (entre H e I)", x: 0, d: 22.05, cx: 22.05, ch: 3.75, note: "En el eje, en el descanso entre la fila H de la platea central y la fila I del anfiteatro central."}
    ],
    corteFondo: {x: .25, hb: .3}
  };

  function drawCorte(svg){
    svg.setAttribute("viewBox", "-4 -16.2 41 17");
    const fill = gridDefs(svg, "ca");
    el("rect", {x: -10, y: -30, width: 60, height: 40, fill}, svg);
    const g = el("g", null, svg);
    el("rect", {class: "solid", x: -1, y: 0, width: 35.3, height: .45}, g);
    el("rect", {class: "solid", x: -.5, y: -10.6, width: .3, height: 10.6}, g);
    el("rect", {class: "solid", x: 33.5, y: -12.8, width: .3, height: 12.8}, g);
    el("rect", {class: "ln fillsoft", x: -.2, y: -.3, width: 13.4, height: .3}, g);
    el("polyline", {class: "ln", points: [[-.2,7.8],[13.2,7.8],[32,10.4],[33.5,10.4]].map(p => P(...p)).join(" ")}, g);
    el("polyline", {class: "ln", points: [[-.2,10.6],[13.2,10.6],[32,12.8],[33.5,12.8]].map(p => P(...p)).join(" ")}, g);
    txt(g, 21.5, 10.75, "PASO DE OPERACIONES", .38, "bp-t");
    el("line", {class: "ln", x1: .6, x2: 12.6, y1: -6.3, y2: -6.3}, g);
    for (let x = 1.2; x < 12.6; x += 1.6) el("path", {class: "ln-s", d: `M${P(x, 6.3)}L${P(x, 6.05)}M${P(x - .15, 6.05)}L${P(x + .15, 6.05)}L${P(x + .1, 5.8)}L${P(x - .1, 5.8)}Z`}, g);
    txt(g, 6.6, 6.55, "VARAS", .32, "bp-t");
    el("line", {class: "ln", x1: .25, x2: .25, y1: -.3, y2: -4.3}, g);
    txt(g, .5, 4.5, "CICLORAMA (caída 4 m)", .32, "bp-t", {"text-anchor": "start"});
    el("line", {class: "ln-s", x1: 5.6, x2: 5.6, y1: -.3, y2: -6.3, "stroke-dasharray": ".3 .2"}, g);
    txt(g, 5.75, 3.3, "PANTALLA", .3, "bp-t", {"text-anchor": "start"});
    person(g, 3.2, .3);
    const pts = [[13.2, 0]];
    for (let i = 0; i < 8; i++){ pts.push([14.05 + i * .95, i * .28]); pts.push([14.05 + (i + 1) * .95, i * .28]); }
    pts.push([21.65, 2.3], [22.7, 2.3]);
    // En el eje: filas I–P del bloque central; detrás, la cabina (ocupa el lugar de Q y R)
    for (let k = 0; k < 9; k++){ pts.push([22.7 + k * .9, 2.75 + k * .45]); pts.push([22.7 + (k + 1) * .9, 2.75 + k * .45]); }
    pts.push([30.8, 7.6], [33.5, 7.6], [33.5, 0]);
    el("polygon", {class: "ln fillsoft", points: pts.map(p => P(...p)).join(" ")}, g);
    const chair = (x, h) => el("path", {class: "chair", d: `M${P(x + .4, h)}L${P(x + .4, h + .42)}M${P(x + .18, h + .42)}L${P(x + .6, h + .42)}L${P(x + .7, h + .9)}`}, g);
    for (let i = 0; i < 8; i++) chair(14.05 + i * .95 + .15, i * .28);
    for (let k = 0; k < 9; k++) chair(22.7 + k * .9 + .1, 2.75 + k * .45);
    el("rect", {class: "ln", x: 30.8, y: -10.1, width: 2.7, height: 2.5}, g);
    txt(g, 32.15, 8.55, "CABINA", .36, "bp-t");
    txt(g, 7.3, 1.2, "ESCENARIO", .48, "bp-h");
    txt(g, 17.8, 3.6, "NIVEL INFERIOR", .42, "bp-t");
    txt(g, 26.4, 8.6, "NIVEL SUPERIOR", .42, "bp-t");
    txt(g, 27, 1.0, "ACCESO / ESCLUSAS", .32, "bp-t");
    const gd = el("g", {class: "tech-only"}, g);
    dim(gd, 0, 13.9, 13, 13.9, "13.00", {fs: .45});
    dim(gd, 13, 13.9, 20.65, 13.9, "7.65", {fs: .45});
    dim(gd, 20.65, 13.9, 32.9, 13.9, "12.25", {fs: .45});
    dim(gd, -.5, 15.0, 33.48, 15.0, "33.98 m", {fs: .5});
    [-.5, 0, 13, 20.65, 32.9, 33.48].forEach(x => ext(gd, x, 13.3, x, 15.2));
    dim(gd, 9.2, .3, 9.2, 6.3, "6.00 a varas", {fs: .38});
    dim(gd, 11.4, .3, 11.4, 7.8, "7.50 a plafón", {fs: .38});
    dim(gd, 30.8, 11.3, 33.5, 11.3, "≈2.70 cabina", {fs: .34});
    [30.8, 33.5].forEach(x => ext(gd, x, 10.2, x, 11.5));
    return el("g", {class: "ev ev-video"}, g);
  }
  return {
    key: "A", title: "Auditorio A", full: "“Ing. Alejo Peralta”",
    seats, sections, viewBox: {x: -27, y: -35, w: 54, h: 37.6}, eqScale: 1.55,
    drawBase, drawLabels, drawTech, drawCorte, drawPipes,
    audio, luces, video, bars,
    corteNote: {
      tech: "Esquema del corte A–A' (esc. 1:100) con las cotas del plano y las alturas anotadas a lápiz (medidas desde piso de escenario). Gradas y techos dibujados de forma esquemática.",
      video: "Haz de proyección hacia el fondo del escenario visto en corte. Alturas aproximadas; el alto de la imagen depende del ancho elegido."
    },
    blockGroup: s => s.sec === "FP" ? "FP" + (s.x < 0 ? "L" : "R") : s.sec,
    blockSector: (minT, maxT, minR, maxR) => sector(C, minR - .35, maxR + .35, minT - .012, maxT + .012),
    seatAngle: s => s.rot * Math.PI / 180, C
  };
}

/* ======================================================================
   AUDITORIO B · "Ing. Manuel Moreno Torres"
   Coordenadas convertidas desde el plano a escala 1:100 (≈ 0.0342 m por unidad).
   ====================================================================== */
function buildB(){
  const k = .0342, bx = px => (845 - px) * k, bd = py => (py - 172) * k;
  const seats = [], pitch = 327 / 22;
  [..."ABCDEFGHIJKLMN"].forEach((row, i) => {
    const d = bd(360 + i * 25.4), n = (row === "D" || row === "E") ? 20 : 22;
    for (let j = 0; j < n; j++){
      const px = 846.5 + (j - (n - 1) / 2) * pitch;
      const num = n - j;
      seats.push({row, num, id: row + num, name: row + num, rowName: "Fila " + row, sec: "LU", level: "Única", x: bx(px), d, rot: 0});
    }
  });
  const sections = [{k: "LU", name: "Luneta (filas A–N)", level: "Única"}];
  const X = 7.42, D = bd(812);
  function drawBase(g){
    el("rect", {class: "house", x: f(bx(742)), y: 0, width: f(bx(628) - bx(742)), height: f(-bd(92))}, g);
    el("rect", {class: "house", x: -X, y: f(-D), width: f(2 * X), height: f(D)}, g);
    el("path", {class: "stage", d: `M${P(bx(632), 0)}L${P(bx(632), bd(262))}Q${P(0, bd(362))} ${P(bx(1058), bd(262))}L${P(bx(1058), 0)}Z`}, g);
    stairs(g, bx(632), bx(667), bd(277), bd(305), 4);
    stairs(g, bx(1025), bx(1060), bd(277), bd(305), 4);
    for (const [p1, p2] of [[668, 682], [1012, 1026]]) for (const [q1, q2] of [[434, 447], [703, 716]])
      el("rect", {class: "pillar", x: f(Math.min(bx(p1), bx(p2))), y: f(-bd(q2)), width: f(Math.abs(bx(p2) - bx(p1))), height: f(bd(q2) - bd(q1))}, g);
    el("rect", {class: "feature", x: f(bx(782)), y: f(-D), width: f(bx(678) - bx(782)), height: f(D - bd(733))}, g);
    el("rect", {class: "feature", x: f(bx(1014)), y: f(-D), width: f(bx(912) - bx(1014)), height: f(D - bd(733))}, g);
    el("polygon", {class: "feature", points: [[bx(782), bd(733)], [bx(797), bd(717)], [bx(897), bd(717)], [bx(912), bd(733)], [bx(912), D], [bx(782), D]].map(p => P(...p)).join(" ")}, g);
    for (const s of [1, -1]){
      const x1 = s * bx(676);
      el("path", {class: "door", d: `M${P(x1, D)}L${P(x1, D + 1.4)}A1.4 1.4 0 0 ${s > 0 ? 1 : 0} ${P(x1 + s * 1.4, D)}`}, g);
    }
  }
  function drawLabels(g){
    txt(g, 0, 1.9, "ESCENARIO", .8, "lbl normal-only");
    txt(g, (bx(742) + bx(628)) / 2, -1.5, "CAMERINOS", .42, "lbl-s");
    txt(g, (bx(782) + bx(912)) / 2, 20.1, "CABINA DE", .38, "lbl-s");
    txt(g, (bx(782) + bx(912)) / 2, 19.6, "CONTROL", .38, "lbl-s");
    txt(g, (bx(678) + bx(782)) / 2, 20.4, "SANITARIOS", .32, "lbl-s");
    txt(g, (bx(678) + bx(782)) / 2, 19.95, "HOMBRES", .32, "lbl-s");
    txt(g, (bx(912) + bx(1014)) / 2, 20.4, "SANITARIOS", .32, "lbl-s");
    txt(g, (bx(912) + bx(1014)) / 2, 19.95, "MUJERES", .32, "lbl-s");
    [1, -1].forEach(s => txt(g, s * 6.6, D + .6, "ACCESO", .34, "lbl-s"));
    [..."ABCDEFGHIJKLMN"].forEach((row, i) => { const d = bd(360 + i * 25.4); [1, -1].forEach(s => txt(g, s * 6.75, d - .15, row, .42, "rowlbl")); });
  }
  function drawTech(g){
    const vx = [630, 680, 780, 912, 1012, 1062], hy = [94, 172, 441, 709, 812];
    vx.forEach((px, i) => {
      const x = bx(px);
      el("line", {class: "eje", x1: f(x), x2: f(x), y1: 3.4, y2: -24.3}, g);
      el("circle", {class: "eje-b", cx: f(x), cy: -24.75, r: .42}, g);
      txt(g, x, 24.62, String(i + 1), .42, "eje-t");
    });
    hy.forEach((py, i) => {
      const d = bd(py);
      el("line", {class: "eje", x1: -9.0, x2: 8.9, y1: f(-d), y2: f(-d)}, g);
      el("circle", {class: "eje-b", cx: -9.45, cy: f(-d), r: .42}, g);
      txt(g, -9.45, d - .15, "ABCDE"[i], .42, "eje-t");
    });
    dim(g, -X, 23.0, X, 23.0, "≈ 14.84 m", {fs: .48, at: .3});
    dim(g, -8.05, 0, -8.05, D, "≈ 21.89 m", {fs: .48, at: .62});
    dim(g, 8.1, bd(92), 8.1, 0, "≈ 2.74", {fs: .38, side: -1});
    dim(g, bx(683), 5.6, bx(1010), 5.6, "≈ 11.18 (22 butacas)", {fs: .38});
    dim(g, 1.1, 0, 1.1, bd(312), "≈ 4.79", {fs: .38, side: -1});
    dim(g, 6.0, bd(360 + 12 * 25.4), 6.0, bd(360 + 13 * 25.4), "≈ 0.87", {fs: .3, side: -1});
    note(g, 0, 26.0, ["MEDIDAS APROXIMADAS · escaladas del plano 1:100 · verificar en sitio"], {fs: .42, anchor: "middle"});
  }

  /* ---- Audio (plano "Sistema de audio") ---- */
  const audio = [];
  [[4.8, "izquierdo del escenario"], [0, "central"], [-4.8, "derecho del escenario"]].forEach(([x, t]) => audio.push({type: "KI398", x, d: 1.25, aim: [0, 15], qty: 2, tag: `Arreglo ${t}, sobre el escenario`}));
  [[6.0, 3.3], [1.6, 4.15], [-1.6, 4.15], [-6.0, 3.3]].forEach(([x, d]) => audio.push({type: "KI172", x, d, aim: [x, 0], tag: "Borde del escenario, apunta a los artistas"}));
  [3.7, -3.7].forEach(x => audio.push({type: "KPT684", x, d: 5.3, aim: [0, 15], tag: "Frente al escenario, al nivel de la sala"}));
  [-1, 1].forEach(s => [7.5, 9.9, 12.3, 15.0].forEach(d => audio.push({type: "KPT", x: s * 6.85, d, aim: [0, d], tag: "Surround · muro lateral"})));
  [5.3, 2.7, -2.7, -5.3].forEach(x => audio.push({type: "KPT", x, d: 18.9, aim: [x * .5, 6], tag: "Back surround · muro posterior"}));

  /* ---- Iluminación (plano "Sistema de iluminación") ---- */
  const luces = [], VB = [1.14, 3.0];
  VB.forEach((d, i) => {
    [0, 2.25, -2.25].forEach(x => luces.push({type: "HEX", x, d, tag: `Vara ${i + 1} del escenario`}));
    [1.1, -1.1, 3.4, -3.4].forEach(x => luces.push({type: "UB9", x, d, rot: 0, tag: `Vara ${i + 1} del escenario`}));
  });
  for (let i = 0; i < 6; i++){ const x = -3.3 + i * 1.32; luces.push({type: "ENC", x, d: 5.67, aim: [x, 1], tag: "Barra frontal"}); }
  [-1, 1].forEach(s => [5.2, 6.15].forEach(d => luces.push({type: "ENC", x: s * 6.5, d, aim: [0, 2.2], tag: "Barra lateral de sala"})));
  function drawPipes(g){
    VB.forEach((d, i) => { el("line", {class: "pipe", x1: -4.4, x2: 4.4, y1: -d, y2: -d}, g); txt(g, -4.6, d - .12, "V" + (i + 1), .34, "lbl-s", {"text-anchor": "end"}); });
    el("line", {class: "pipe", x1: -3.9, x2: 3.9, y1: -5.67, y2: -5.67}, g);
    [-1, 1].forEach(s => el("line", {class: "pipe", x1: s * 6.5, x2: s * 6.5, y1: -4.75, y2: -6.6}, g));
  }

  const bars = [
    ...VB.map((d, i) => ({name: "Vara " + (i + 1), x1: -4.4, d1: d, x2: 4.4, d2: d})),
    {name: "Frontal", x1: -3.9, d1: 5.67, x2: 3.9, d2: 5.67},
    ...[-1, 1].map(s => ({name: "Lateral sala " + (s < 0 ? "izq." : "der."), x1: s * 6.5, d1: 4.75, x2: s * 6.5, d2: 6.6}))
  ];

  /* ---- Video ---- */
  const video = {
    projector: "Optoma ZH406 (láser, 1080p 16:9)", aspect: 16 / 9, availH: 3.6, availLabel: "escenario −0.30 → losa +3.30",
    fondoD: () => .1, defaultW: 6, minW: 3, maxW: 14,
    positions: [{key: "techo", label: "Centro de la sala (techo)", x: 0, d: 11.0, cx: 21.87 - 11.0, ch: 2.62, note: "Fijo al techo, al centro de la sala (posición aproximada)."}],
    corteFondo: {x: 21.78, hb: -.3}
  };

  function drawCorte(svg){
    svg.setAttribute("viewBox", "-4.6 -6.9 30.5 12.6");
    const fill = gridDefs(svg, "cb");
    el("rect", {x: -10, y: -20, width: 50, height: 40, fill}, svg);
    const g = el("g", null, svg);
    el("rect", {class: "solid", x: -.3, y: 1.4, width: 25.25, height: .32}, g);
    el("rect", {class: "solid", x: -1.4, y: 0, width: 1.1, height: .3}, g);
    el("rect", {class: "solid", x: -.3, y: 0, width: .3, height: 1.72}, g);
    el("rect", {class: "ln fillsoft", x: 0, y: -3.8, width: 24.6, height: .5}, g);
    el("rect", {class: "solid", x: 0, y: -3.3, width: .16, height: 4.7}, g);
    el("rect", {class: "solid", x: 3.18, y: -3.3, width: .19, height: 3.3}, g);
    el("rect", {class: "solid", x: 21.78, y: -3.3, width: .17, height: 4.7}, g);
    el("rect", {class: "solid", x: 24.47, y: -3.3, width: .15, height: 4.7}, g);
    el("line", {class: "ln", x1: .16, x2: 3.18, y1: -.9, y2: -.9}, g);
    el("line", {class: "ln", x1: 0, x2: 3.37, y1: 0, y2: 0}, g);
    el("rect", {class: "ln fillsoft", x: 3.37, y: -3.3, width: 13.41, height: .5}, g);
    const pts = [[3.37, 0], [3.6, 0]];
    for (let i = 0; i < 14; i++){ const h = -(i + 1) * .1; pts.push([3.6 + i * .87, h], [3.6 + (i + 1) * .87, h]); }
    pts.push([17.13, -1.4], [17.13, -1.6], [3.37, -1.6]);
    el("polygon", {class: "ln fillsoft", points: pts.map(p => P(...p)).join(" ")}, g);
    for (let i = 0; i < 14; i++){
      const x = 3.6 + i * .87 + .2, h = -(i + 1) * .1;
      el("path", {class: "chair", d: `M${P(x + .25, h)}L${P(x + .25, h + .42)}M${P(x + .05, h + .42)}L${P(x + .45, h + .42)}M${P(x + .05, h + .42)}L${P(x - .05, h + .9)}`}, g);
    }
    el("rect", {class: "ln fillsoft", x: 17.13, y: .3, width: 4.65, height: 1.1}, g);
    for (let i = 1; i < 4; i++) el("line", {class: "ln-s", x1: 17.13 + (i - 1) * .16, x2: 17.13 + i * .16, y1: f(1.4 - i * .275), y2: f(1.4 - i * .275)}, g);
    el("line", {class: "ln", x1: 21.95, x2: 24.47, y1: .3, y2: .3}, g);
    el("line", {class: "ln", x1: 17.0, x2: 21.6, y1: -3.05, y2: -3.05}, g);
    for (let x = 17.4; x < 21.6; x += .9) el("path", {class: "ln-s", d: `M${P(x, 3.05)}L${P(x, 2.85)}M${P(x - .12, 2.85)}L${P(x + .12, 2.85)}L${P(x + .08, 2.6)}L${P(x - .08, 2.6)}Z`}, g);
    person(g, 19.5, -.3);
    txt(g, 1.7, 1.9, "CABINA", .36, "bp-t");
    txt(g, 9.8, 1.4, "SALA", .48, "bp-h");
    txt(g, 19.4, 2.1, "ESCENARIO", .38, "bp-h");
    txt(g, 23.2, 1.2, "CAMERINOS", .32, "bp-t");
    [[3.3, "+3.30"], [2.8, "+2.80"], [.9, "+0.90"], [0, "±0.00"], [-.3, "−0.30"], [-1.4, "−1.40"]].forEach(([h, s]) => {
      el("path", {class: "mark", d: `M${P(-1.95, h)}L${P(-1.75, h + .2)}L${P(-2.15, h + .2)}Z`}, g);
      el("line", {class: "ext", x1: -2.6, x2: -.2, y1: f(-h), y2: f(-h)}, g);
      txt(g, -2.7, h + (h === 0 ? .12 : h === -.3 ? -.14 : .03), s, .3, "dim-t", {"text-anchor": "end"});
    });
    const gd = el("g", {class: "tech-only"}, g);
    dim(gd, 0, 4.4, 3.37, 4.4, "≈ 3.4", {fs: .3});
    dim(gd, 3.37, 4.4, 15.78, 4.4, "≈ 12.4 sala", {fs: .32});
    dim(gd, 15.78, 4.4, 17.13, 4.4, "≈ 1.4", {fs: .26});
    dim(gd, 17.13, 4.4, 21.87, 4.4, "≈ 4.7 escenario", {fs: .3});
    dim(gd, 21.87, 4.4, 24.6, 4.4, "≈ 2.7", {fs: .3});
    dim(gd, 0, 5.2, 24.6, 5.2, "≈ 24.6 m", {fs: .36});
    [0, 3.37, 15.78, 17.13, 21.87, 24.6].forEach(x => ext(gd, x, 3.9, x, 5.35));
    dim(gd, 16.4, -1.4, 16.4, 2.8, "4.20 libre", {fs: .3});
    dim(gd, 21.2, -.3, 21.2, 3.3, "3.60 libre", {fs: .3, side: -1});
    return el("g", {class: "ev ev-video"}, g);
  }
  return {
    key: "B", title: "Auditorio B", full: "“Ing. Manuel Moreno Torres”",
    seats, sections, viewBox: {x: -11, y: -26.8, w: 22, h: 30.4}, eqScale: 1.0,
    drawBase, drawLabels, drawTech, drawCorte, drawPipes,
    audio, luces, video, bars,
    corteNote: {
      tech: "Niveles tomados del corte A–A' del plano. Las alturas libres (4.20 y 3.60 m) se calculan con esos niveles; las cotas horizontales marcadas con ≈ están escaladas del dibujo y hay que verificarlas en sitio.",
      video: "Proyector fijo al techo al centro de la sala, proyectando hacia el muro del fondo del escenario. La altura libre del escenario (3.60 m) limita el alto de la imagen."
    },
    blockGroup: () => "LU",
    blockSector: null
  };
}

/* ====================================================================== */
const MODELS = {A: buildA(), B: buildB()};
