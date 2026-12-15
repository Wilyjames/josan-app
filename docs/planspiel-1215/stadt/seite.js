// Planspiel 1215 · Stadt 3D — la page : la phrase « d'un regard », les tuiles, les commandes (zoom 5 crans, vues, plans,
// Netz / Abhängigkeiten), la grammaire, la ligne du temps (scénarios déclarés par les couches) et le panneau
// « Alles, was dazugehört » (info des couches + registre élément → moteur → écran). Rien n'est calculé ici.
(() => {
  const A = window.PlanspielAdapter, Z = window.ZS, esc = Z.esc;
  const S = { modus: "3d", sel: null, stufe: 1, sicht: null, plan: null, ansicht: "netz", szen: 0, schritt: -1, spielt: false };
  let app, timer = null;
  const ctx = () => ({ A, S, ZS: Z });

  const ZOOM = [[1, "Stadt", "Unternehmen · Monat"], [2, "Baustelle", "Projekt · Woche"], [3, "Gebäude", "Profil · Tag"], [4, "Zugfahrt", "Ablauf · Schritt"], [5, "Eine Stunde", "Schicht · Stunde"]];
  const SICHT = [["sicht.leitstand", "Leitstand"], ["sicht.mein", "Mein Zwilling"], ["sicht.regler", "Regler"]];
  const PLAN = [["plan.stunde", "Die Stunde"], ["plan.organisation", "Die Organisation"], ["plan.dinge", "Die Dinge"]];
  const GRAMMATIK = [["g-stunde", "goldenes Licht = eine Stunde"], ["g-zug", "Zug = ein Vorgang"], ["g-signal", "Licht steigt zum Turm = ein Signal"], ["g-blitz", "blauer Blitz = eine Störung"],
    ["g-karte", "fliegende Karte = Entscheidung an ein Profil"], ["g-hand", "goldene Hand = der Zwilling handelt selbst"], ["g-puls", "pulsierender Bahnhof = hier hakt es"],
    ["g-trans", "durchsichtig = geschätzt"], ["g-punkt", "gestrichelt = im Konzept, noch nicht programmiert"], ["g-grau", "grau = nicht gemessen · Lohn ohne Link"], ["g-schloss", "Schloss = Schutz, nicht umkehrbar"], ["g-schalter", "Schalter = hinter einem Schlüssel"]];

  // ---- relations : union de ce que chaque couche relie à l'id ----
  function bezug(id) {
    const s = new Set([id]);
    for (const sch of Z.SCHICHTEN) if (sch.bezug) { try { (sch.bezug(id, ctx()) || []).forEach((x) => s.add(x)); } catch (e) { console.error(sch.name, e); } }
    return s;
  }
  function info(id) { for (const sch of Z.SCHICHTEN) if (sch.info) { const r = sch.info(id, ctx()); if (r) return r; } return null; }
  const name = (id) => { const i = info(id); return (i && i.name) || id; };

  // chiffres du registre 1215 branchés sur l'élément (info().register, ou registre élément → moteur « register »)
  function goldZahlen(id, i, mo) {
    const ids = [...new Set([...(i.register || []), ...(mo.register || [])])]; if (!ids.length) return "";
    const z = ids.map((r) => A.goldwert(r)).filter(Boolean); if (!z.length) return "";
    return `<div class="zw-gold"><span class="zw-label">Zahlen im Register 1215</span>${z.map((g) => `<div><code>${esc(g.id)}</code> <b>${esc(g.ziel)}</b>${g.richtig ? "" : `<small class="zps-muted">Die App zeigt das heute noch anders · wird korrigiert (Korrektur ${esc(String(g.korr))})</small>`}<small>${esc(g.schirm)} · ${esc(g.periode || "")}</small></div>`).join("")}</div>`;
  }
  function panel(id) {
    const i = info(id) || { name: id, art: "" }, mo = A.motor(id) || i.motor || {};
    const rel = [...bezug(id)].filter((x) => x !== id);
    const gruppen = {}; rel.forEach((x) => { const g = (info(x) || {}).gruppe || "Weitere"; (gruppen[g] = gruppen[g] || []).push(x); });
    const chip = (x) => { const ix = info(x) || {}; return ix.lohn ? `<span class="zw-chip lohn">${esc(ix.name || x)}</span>` : `<button class="zw-chip" data-k="${esc(x)}">${esc(ix.name || x)}</button>`; };
    const oeffnet = mo.lohn || i.lohn ? `<div class="zw-oeffnet lohn"><b>Lohn bleibt außen: grau, ohne Link.</b></div>`
      : mo.schirm ? `<div class="zw-oeffnet"><span class="zw-label">Öffnet in der App</span><b>${esc(mo.schirm)}</b>${mo.route ? `<code>${esc(mo.route)}</code>` : ""}${mo.komponente ? `<code>${esc(mo.komponente)}</code>` : ""}${mo.rollen ? `<span class="zw-klein-h">für: ${esc(mo.rollen)}</span>` : ""}</div>`
      : `<div class="zw-oeffnet lohn"><b>Noch kein eigenes Fenster in der App.</b></div>`;
    return `<div class="zw-p-kopf"><div><span class="zw-label">${esc(i.art || "")}</span><h3>${esc(i.name || id)}</h3></div><button class="zw-zu" data-zu aria-label="Schließen">×</button></div>
${i.zustand ? `<span class="zw-pille z-${esc(i.zustand)}">${esc(i.zustandText || i.zustand)}</span>` : ""}
${i.satz ? `<p class="zw-klein-h">${esc(i.satz)}</p>` : ""}
<dl class="zw-fakten">${(i.fakten || []).map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join("")}</dl>
${goldZahlen(id, i, mo)}
${i.schluessel ? `<p class="zw-klein-h">Schlüssel: <code>${esc(i.schluessel)}</code></p>` : ""}
${oeffnet}
<div class="zw-motor"><span class="zw-label">Rechnet</span><code>${esc(mo.datei || i.datei || "—")}</code><span>${esc(mo.funktion || i.funktion || "")}</span></div>
<div class="zw-dazu"><span class="zw-label">Alles, was dazugehört · leuchtet in der Stadt</span>${Object.entries(gruppen).map(([g, l]) => `<div class="zw-gruppe"><h4>${esc(g)} <span>${l.length}</span></h4><div class="zw-chips">${l.map(chip).join("")}</div></div>`).join("") || '<p class="zw-klein-h">Nichts weiter.</p>'}</div>`;
  }

  // ---- temps ----
  const szen = () => Z.SZENARIEN[S.szen] || null;
  function zeitAnwenden() {
    const sz = szen(); if (!sz || S.schritt < 0) { S.licht = null; Z.effekte(null); if (!S.sel) Z.fokus(null); return; }
    const st = sz.schritte[S.schritt]; S.licht = st.licht || null; Z.fokus(st.licht || null); Z.effekte(st.effekte || []);
  }
  function Zeitleiste() {
    const sz = szen(); if (!sz) return "";
    const n = sz.schritte.length, akt = sz.schritte[S.schritt];
    return `<section class="zw-zeit" aria-label="Zeitleiste"><div class="zw-zeit-kopf"><div class="zw-seg" role="group" aria-label="Ablauf">${Z.SZENARIEN.map((s, i) => `<button data-szen="${i}" aria-pressed="${S.szen === i}">${esc(s.titel)}</button>`).join("")}</div>
<button class="zw-spiel" data-spiel aria-pressed="${S.spielt}">${S.spielt ? "Anhalten" : "Abspielen"}</button><span class="zw-erf">Übungswelt · erfunden</span></div>
<div class="zw-spur"><input type="range" min="-1" max="${n - 1}" step="1" value="${S.schritt}" data-regler aria-label="Zeit" aria-valuetext="${akt ? esc(akt.t) : "jetzt"}">
<div class="zw-ticks">${sz.schritte.map((s, i) => `<button data-schritt="${i}" class="${i === S.schritt ? "an" : i < S.schritt ? "war" : ""}" style="left:${((i + 1) / n) * 100}%">${esc(s.t)}</button>`).join("")}</div></div>
<p class="zw-zeit-text" aria-live="polite">${akt ? `<b>${esc(akt.t)}</b> ${esc(akt.text)}` : "Ziehen oder Abspielen: die Stadt zeigt, was wann wo geschieht."}</p></section>`;
  }

  // ---- page ----
  function satz() {
    const k = A.kette(), g = A.glied(k.engpass), bed = A.bedingungen().reduce((a, b) => a + (b.key === "kraftstoff" ? 0 : b.offen), 0);
    return `Diese Woche sind <b>${A.zahl(k.luecke)} Std.</b> zu prüfen · es hakt bei <em>${esc(g.label)}</em> · ${bed} offene Fälle halten Stunden fest`;
  }
  function kopf() {
    const k = A.kette(), g = A.glied(k.engpass), bed = A.bedingungen().reduce((a, b) => a + (b.key === "kraftstoff" ? 0 : b.offen), 0);
    return `<header class="zw-kopf"><div><span class="zw-label">Digitaler Zwilling · Planspiel</span><h1>Die Stadt des Zwillings</h1>
<p>Der ganze Zwilling, so wie er programmiert ist, als eine Stadt mit Bahn. Drehen, zoomen, anklicken: ein Klick zeigt alles, was dazugehört, und welches Fenster der App sich öffnet.</p></div>
<div class="zw-kz"><div><span>Stunden zu prüfen</span><b>${A.zahl(k.luecke)} Std.</b></div><div><span>Hier hakt es</span><b>${k.engpass} · ${esc(g.label)}</b></div><div><span>Offene Fälle</span><b>${bed}</b></div><div><span>Heute selbst erledigt</span><b class="zps-muted">nicht gemessen</b></div></div></header>`;
  }
  function steuer() {
    return `<div class="zw-steuer"><div class="zw-seg" role="group" aria-label="Sicht">${SICHT.map(([k, t]) => `<button data-sicht="${k}" aria-pressed="${S.sicht === k}">${t}</button>`).join("")}</div>
<div class="zw-seg" role="group" aria-label="Plan">${PLAN.map(([k, t]) => `<button data-plan="${k}" aria-pressed="${S.plan === k}">${t}</button>`).join("")}</div>
<div class="zw-seg" role="group" aria-label="Darstellung"><button data-modus="3d" aria-pressed="${S.modus === "3d"}">3D-Stadt</button><button data-modus="plan" aria-pressed="${S.modus === "plan"}">Stadtplan</button></div>
<div class="zw-seg" role="group" aria-label="Ansicht"><button data-ansicht="netz" aria-pressed="${S.ansicht === "netz"}">Netz</button><button data-ansicht="abh" aria-pressed="${S.ansicht === "abh"}">Abhängigkeiten</button></div></div>`;
  }
  function zoomKnoepfe() { return ZOOM.map(([n, t, u]) => `<button data-zoom="${n}" aria-pressed="${S.stufe === n}" title="${u}">${n} · ${t}</button>`).join(""); }

  // ---- plan 2D de secours : vue de dessus de TOUS les ids placés par les couches ; clavier et toucher ----
  const PX = 13, QUARTIER = [["kern", "Der Zwilling", 0, 0, 100, 16], ["kette", "Die Kette der Stunde · Bedingungen · Profile", 0, 16, 100, 26], ["netz", "Das Netz · Bereiche · Phasen", 0, 43, 100, 27]];
  function planSvg() {
    const an = S.sel ? bezug(S.sel) : S.licht ? new Set(S.licht) : null;
    const pts = [...Z.PLATZ.entries()].filter(([id]) => !id.startsWith("_"));
    const W = 112 * PX, H = 80 * PX, X = (x) => ((x + 6) * PX).toFixed(1), Y = (z) => ((z + 6) * PX).toFixed(1);
    let s = `<svg class="zs-plan-svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Stadtplan des Zwillings, von oben: ${pts.length} Elemente">`;
    QUARTIER.forEach(([k, t, x, z, w, d]) => { s += `<rect class="pq pq-${k}" x="${X(x)}" y="${Y(z)}" width="${w * PX}" height="${d * PX}" rx="14"/><text class="pq-t" x="${(+X(x) + 12).toFixed(1)}" y="${(+Y(z) + 22).toFixed(1)}">${esc(t)}</text>`; });
    pts.forEach(([id, p]) => {
      const i = info(id) || {}, aus = an && !an.has(id) ? " aus" : "", lohn = i.lohn ? " lohn" : "";
      const r = /^(g\d|zw\.|rk\.|kat$|prof\.|fn\.|bed\.|bs\.|ber\.)/.test(id) ? 7 : 3.6, wichtig = r > 5;
      s += `<g class="pp${aus}${lohn} z-${esc(i.zustand || "x")}" ${i.lohn ? 'aria-disabled="true"' : `data-k="${esc(id)}"`} tabindex="0" role="button" aria-label="${esc(i.name || id)}${i.satz ? ": " + esc(i.satz) : ""}"><circle cx="${X(p.x)}" cy="${Y(p.z)}" r="${r}"/>${wichtig ? `<text x="${X(p.x)}" y="${(+Y(p.z) - r - 4).toFixed(1)}" text-anchor="middle">${esc(i.name || id)}</text>` : ""}</g>`;
    });
    return s + `</svg>`;
  }
  function planZeigen() {
    const plan = app.querySelector("#zs-plan"), b = app.querySelector("#zs-buehne"); if (!plan) return;
    plan.hidden = S.modus !== "plan"; b.hidden = S.modus === "plan";
    if (S.modus === "plan") { Z.plaetzeSammeln(ctx()); plan.innerHTML = planSvg() + `<p class="zs-plan-hinweis">Stadtplan von oben: jedes Element der Stadt, anklickbar und mit der Tastatur erreichbar. Fahren Sie mit dem Finger oder der Maus darüber für die Erklärung.</p>`; }
  }
  let tip = null, tipId = null;
  function tipZeigen(id, x, y, lohn, host) {
    if (!tip) return; if (!id) { tip.classList.remove("an"); tipId = null; return; }
    if (tip.parentNode !== host) host.appendChild(tip);
    if (id !== tipId) { const i = info(id) || { name: id }; tipId = id;
      tip.innerHTML = `<span class="zw-label">${esc(i.art || "")}</span><b>${esc(i.name || id)}</b>${i.zustand ? `<span class="zw-pille z-${esc(i.zustand)}">${esc(i.zustandText || i.zustand)}</span>` : ""}<p>${esc(i.satz || "")}</p>${(i.fakten || []).slice(0, 2).map(([a, b]) => `<small>${esc(a)}: ${esc(b)}</small>`).join("")}<em>${lohn || i.lohn ? "Lohn bleibt außen: ohne Link" : "Klick: alles, was dazugehört"}</em>`; }
    const r = host.getBoundingClientRect(); const lx = Math.min(x - r.left + 16, r.width - 300), ly = Math.min(y - r.top + 16, r.height - 170);
    tip.style.transform = `translate(${Math.max(8, lx)}px, ${Math.max(8, ly)}px)`; tip.classList.add("an");
  }
  function seite() {
    app.innerHTML = `<div class="zw">${kopf()}${steuer()}
<div class="zw-buehne"><div class="zs-plan" id="zs-plan" hidden></div><div class="zs-buehne" id="zs-buehne"><div class="zs-blick"><span class="zs-satz">${satz()}</span></div><div class="zs-zoom" role="group" aria-label="Zoom">${zoomKnoepfe()}</div><span class="zs-hilfe">Ziehen: drehen · Rad oder zwei Finger: zoomen · Klick: alles, was dazugehört</span></div></div>
<div id="zs-zeit">${Zeitleiste()}</div>
<section class="zw-abt"><span class="zw-label">Die Sprache der Stadt</span><ul class="zs-grammatik">${GRAMMATIK.map(([c, t]) => `<li><i class="${c}"></i>${t}</li>`).join("")}</ul></section>
<footer class="zw-fuss"><span>Zahlen: ${esc(A.welt().name)}, ${esc(A.welt().kw)}, gerechnet mit den echten Motoren.</span><span>Im Code: 72 Module · ${A.schalter().gesamt} Schalter <em>(Konzept: 73 / 1017)</em></span><span>Lohn bleibt außen: grau, ohne Link. Personen werden gezählt, nie genannt.</span></footer>
<aside class="zw-panel" id="zs-panel" aria-live="polite" aria-label="Alles, was dazugehört"></aside></div>`;
  }
  function panelZeigen() { const p = app.querySelector("#zs-panel"); p.classList.toggle("offen", !!S.sel); p.innerHTML = S.sel ? panel(S.sel) : ""; }
  function teilNeu() {
    app.querySelector("#zs-zeit").innerHTML = Zeitleiste();
    app.querySelectorAll("[data-zoom]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.zoom === S.stufe)));
    app.querySelectorAll("[data-sicht]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.sicht === S.sicht)));
    app.querySelectorAll("[data-plan]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.plan === S.plan)));
    app.querySelectorAll("[data-ansicht]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.ansicht === S.ansicht)));
    app.querySelectorAll("[data-modus]").forEach((b) => { b.setAttribute("aria-pressed", String(b.dataset.modus === S.modus)); if (b.dataset.modus === "3d") b.disabled = !S.webgl; });
    if (S.modus === "plan") { const plan = app.querySelector("#zs-plan"); if (plan) { const sv = plan.querySelector("svg"); if (sv) sv.outerHTML = planSvg(); } }
  }
  function waehle(id, { kamera = true } = {}) {
    S.sel = id; S.sicht = null; S.plan = null; S.schritt = -1; S.spielt = false; spielen(); Z.effekte(null);
    if (id) { Z.fokus([...bezug(id)]); if (kamera && Z.wo(id)) { S.stufe = Math.max(S.stufe, 3); Z.zoom(S.stufe, Z.wo(id)); } } else Z.fokus(null);
    panelZeigen(); teilNeu();
  }
  function spielen() {
    clearInterval(timer); timer = null; if (!S.spielt) return;
    timer = setInterval(() => { const sz = szen(); if (!sz) return; S.schritt += 1; if (S.schritt >= sz.schritte.length) { S.schritt = -1; S.spielt = false; spielen(); } zeitAnwenden(); teilNeu(); }, 2800);
  }
  function klick(e) {
    const t = e.target.closest("[data-k],[data-modus],[data-zoom],[data-sicht],[data-plan],[data-ansicht],[data-szen],[data-schritt],[data-spiel],[data-zu]");
    if (!t || !app.contains(t) || t.closest(".zs-labels")) return;
    if (t.dataset.modus) { if (t.dataset.modus === "3d" && !S.webgl) return; S.modus = t.dataset.modus; if (S.modus === "3d" && !app.querySelector(".zs-gl")) { Z.aufbauen(app.querySelector("#zs-buehne"), ctx()); Z.ansicht(S.ansicht); } planZeigen(); return teilNeu(); }
    if (t.dataset.zu !== undefined) return waehle(null);
    if (t.dataset.k) return waehle(t.dataset.k);
    if (t.dataset.zoom) { S.stufe = +t.dataset.zoom; Z.zoom(S.stufe, S.sel ? Z.wo(S.sel) : null); return teilNeu(); }
    if (t.dataset.sicht || t.dataset.plan) { const k = t.dataset.sicht || t.dataset.plan, art = t.dataset.sicht ? "sicht" : "plan"; const neu = S[art] === k ? null : k; waehle(null); S[art] = neu; if (neu) { Z.fokus([...bezug(neu)]); S.sel = neu; panelZeigen(); } return teilNeu(); }
    if (t.dataset.ansicht) { S.ansicht = t.dataset.ansicht; Z.ansicht(S.ansicht); return teilNeu(); }
    if (t.dataset.szen) { waehle(null, { kamera: false }); S.szen = +t.dataset.szen; S.schritt = 0; zeitAnwenden(); return teilNeu(); }
    if (t.dataset.schritt) { waehle(null, { kamera: false }); S.schritt = +t.dataset.schritt; zeitAnwenden(); return teilNeu(); }
    if (t.dataset.spiel !== undefined) { if (S.sel) waehle(null, { kamera: false }); S.spielt = !S.spielt; if (S.spielt && S.schritt < 0) S.schritt = 0; zeitAnwenden(); spielen(); return teilNeu(); }
  }

  async function start() {
    app = document.getElementById("app");
    try {
      await A.laden(); seite();
      Z.pick((id, lohn) => { if (lohn) return; waehle(id && id !== S.sel ? id : null, { kamera: false }); });
      const eng = window.matchMedia && window.matchMedia("(max-width: 48rem)").matches;
      S.webgl = Z.webgl(); S.modus = !S.webgl || Z.ruhig() || eng ? "plan" : "3d";
      if (S.webgl) { Z.aufbauen(app.querySelector("#zs-buehne"), ctx()); Z.ansicht(S.ansicht); }
      planZeigen(); teilNeu();
      tip = document.createElement("div"); tip.className = "zs-tip"; tip.setAttribute("role", "tooltip");
      Z.hover((id, x, y, lohn) => tipZeigen(id, x, y, lohn, app.querySelector("#zs-buehne")));
      Z.fps(() => { const h = app.querySelector(".zs-hilfe"); if (h) h.textContent = "Bewegung angehalten, damit die Stadt flüssig bleibt."; });
    } catch (e) { console.error(e); app.innerHTML = `<p class="zs-fehler">Die Stadt konnte nicht geladen werden: ${esc(e.message)}</p>`; }
    app.addEventListener("click", klick);
    app.addEventListener("input", (e) => { if (e.target.matches("[data-regler]")) { waehle(null, { kamera: false }); S.schritt = +e.target.value; zeitAnwenden(); teilNeu(); const r = app.querySelector("[data-regler]"); if (r) r.focus(); } });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && S.sel) waehle(null, { kamera: false }); });
    const host = () => (S.modus === "plan" ? app.querySelector("#zs-plan") : app.querySelector("#zs-buehne"));
    app.addEventListener("focusin", (e) => { const el = e.target.closest && e.target.closest(".pp[data-k], .pp[aria-disabled], .zs-lab[data-k]"); if (!el) return; const r = el.getBoundingClientRect(); tipZeigen(el.dataset.k || null, r.right, r.top, el.classList.contains("lohn"), host()); });
    app.addEventListener("focusout", () => tipZeigen(null));
    app.addEventListener("pointerover", (e) => { const el = e.target.closest && e.target.closest(".pp[data-k]"); if (el) tipZeigen(el.dataset.k, e.clientX, e.clientY, false, host()); });
    app.addEventListener("pointerdown", (e) => { const el = e.target.closest && e.target.closest(".pp[data-k]"); if (el && e.pointerType === "touch") tipZeigen(el.dataset.k, e.clientX, e.clientY, false, host()); });
    app.addEventListener("pointerout", (e) => { if (e.target.closest && e.target.closest(".pp")) tipZeigen(null); });
    app.addEventListener("keydown", (e) => { const el = e.target.closest && e.target.closest(".pp[data-k], .zs-lab[data-k]"); if (el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); waehle(el.dataset.k, { kamera: S.modus === "3d" }); } });
  }
  start();
})();
