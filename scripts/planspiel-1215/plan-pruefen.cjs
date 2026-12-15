// Planspiel 1215 · V19 — banc complet de la maquette : la ville (validée) ET tout ce qui est branché dessus.
// Usage : node scripts/planspiel-1215/plan-pruefen.cjs        (NODE_PATH doit contenir playwright)
// Il reconstruit la page (plan-bauen.mjs) dans un dossier temporaire, la sert en local, l'ouvre en 1440 × 900 et en 390 × 760,
// puis écrit docs/planspiel-1215/plan/PRUEFUNG.md. Sortie 1 s'il y a du rouge.
// Partie 1 (les deux tailles) : la ville — rien ne casse, rien ne déborde, chaque lieu a son bâtiment, chaque élément réel et chaque
//   ligne du catalogue a sa maison, les maisons se laissent toucher, les cinq questions, une fiche, une histoire.
// Partie 2 (1440, tout) : les 51 lieux × 4 onglets, chaque élément, chaque ligne du catalogue, chaque réglage (à son lieu, essayé puis
//   jeté ; un échantillon gardé puis repris), toutes les histoires pas à pas, les mots, la paie, la faisabilité, « Ich bin », « Alles finden ».
const fs = require("fs"), path = require("path"), os = require("os"), http = require("http"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const WURZEL = path.resolve(__dirname, "../.."), D = path.join(WURZEL, "docs/planspiel-1215"), AUS = fs.mkdtempSync(path.join(os.tmpdir(), "plan-pruefen-")), PORT = 8776;
const TYP = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".css": "text/css" };
// mots interdits dans ce qui se lit (« Regelkreis » reste permis comme nom de la vue : « Der Regelkreis », « Den Regelkreis ansehen »)
const VERBOTEN = "\\b(Glied(?:er|ern|s)?|Totzeit|Lücke|Regelkreis|Engpass|Quelle|Soll|Median|Beobachter)\\b";
// ce qui ressemble à du code : un_nom_technique, UN_NOM, famille:cle, un fichier
const CODE = "[a-zäöü][a-zäöü0-9]*(?:_[a-zäöü0-9]+)+|\\b[A-Z]{2,}(?:_[A-Z0-9]+)+\\b|\\b[a-z]{3,}:[a-z][a-z_0-9#.*]+|\\.(?:jsx?|mjs|sql)\\b";

// ---------- partie 1 : la ville et la page, dans les deux tailles ----------
async function stadt(page, verbotenQ) {
  return page.evaluate(async (vq) => {
    const VERB = new RegExp(vq), K = PL.karte, O = K.ORT, ids = Object.keys(O), svg = K.svg(), H = K.haeuser(), zone = (i, j) => (i >= 23 && j >= 23 ? "feld" : i < j ? "west" : "ost");
    const warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), elemente = PL.ids().filter((id) => !PL.ORT.has(id) && PL.info(id)), q = (id) => (window.CSS && CSS.escape ? CSS.escape(id) : id), aus = {};
    aus.orte = ids.length; aus.ortePL = PL.ORTE().length; aus.orteNichtImPlan = PL.ORTE().map((o) => o.id).filter((id) => !O[id]);
    aus.ohneBild = ids.filter((id) => !svg.querySelector(`.orte .o[data-o="${q(id)}"]`)); aus.ohneChip = ids.filter((id) => !svg.querySelector(`.chips .o[data-o="${q(id)}"]`));
    aus.haeuser = H.length; aus.elemente = elemente.length; aus.zeilen = PL.kat().length; aus.elementeOhneHaus = elemente.filter((id) => !K.haus(id)).length;
    aus.zeilenMitHaus = new Set(H.filter((z) => z.zeile != null).map((z) => z.zeile)).size; aus.doppelt = H.length - new Set(H.map((z) => z.i * 1000 + z.j)).size;
    aus.fremd = H.filter((z) => { const o = O[z.ort]; return !/^(org|zw|bed)/.test(z.ort) && zone(Math.floor(o.i), Math.floor(o.j)) !== zone(z.i, z.j); }).length;
    aus.geist = H.filter((z) => z.geist).length; aus.lohn = H.filter((z) => z.lohn).length; aus.frei = K.frei(); aus.ohneName = H.filter((z) => !K.hausName(z)).length;
    aus.viertel = ids.map((id) => [PL.name(id), K.viertel(id).n]).filter((x) => x[1] > 0).sort((p, r) => r[1] - p[1]);
    // les étiquettes : textes à tous les zooms, chevauchements à la vue d'ouverture
    const chipTexte = () => [...svg.querySelectorAll(".chips .o")].filter((g) => g.style.display !== "none").map((g) => [...g.querySelectorAll("text")].map((t) => t.textContent).join(" · "));
    const texte = new Set(); K.anfang(); await warte(120); aus.lod = svg.dataset.lod; aus.k0 = Math.round(K.kamera().k * 1000) / 1000; chipTexte().forEach((t) => texte.add(t));
    const boxen = [...svg.querySelectorAll(".chips .o")].filter((g) => g.style.display !== "none").map((g) => [g.dataset.o, g.getBoundingClientRect()]); const ueber = [];
    for (let i = 0; i < boxen.length; i += 1) for (let j = i + 1; j < boxen.length; j += 1) { const p = boxen[i][1], r = boxen[j][1], bx = Math.min(p.right, r.right) - Math.max(p.left, r.left), by = Math.min(p.bottom, r.bottom) - Math.max(p.top, r.top); if (bx > 3 && by > 3) ueber.push(`${boxen[i][0]}×${boxen[j][0]}`); }
    aus.chipsSichtbar = boxen.length; aus.chipsUeber = ueber; { const n = svg.querySelector(".chips .chip-n"); aus.chipSchrift = n ? Math.round(+n.getAttribute("font-size") * (n.getBoundingClientRect().height / n.getBBox().height) * 10) / 10 : 0; }
    aus.bahnhof = [1, 2, 3, 4, 5, 6, 7].map((n) => [...svg.querySelectorAll(`.chips .o[data-o="g${n}"] text`)].map((t) => t.textContent).join(" · "));
    K.ganz(0); await warte(80); chipTexte().forEach((t) => texte.add(t));
    for (const k of [0.8, 1.3, 2.2]) { K.fliegen({ x: K.W / 2, y: K.H / 2, k }, 0); await warte(80); chipTexte().forEach((t) => texte.add(t)); }
    document.querySelector(".pl-zeichen").open = true; const sicht = [document.querySelector(".pl-kopf").innerText, document.querySelector(".pl-zeichen").innerText, ...texte, ...[...svg.querySelectorAll(".t-boden")].map((t) => t.textContent)]; aus.zeichen = document.querySelectorAll(".pl-zeichen li").length; document.querySelector(".pl-zeichen").open = false;
    const hausNamen = H.map((z) => K.hausName(z));
    aus.verbotenSicht = sicht.filter((t) => VERB.test(t || "") || /\d\s?h\b/.test(t || "")).slice(0, 12); aus.verbotenHaus = [...new Set(hausNamen.filter((t) => VERB.test(t) || /\d\s?h\b/.test(t)))]; aus.woerter = sicht.length + hausNamen.length;
    // toucher une maison : on vole dessus, on clique son toit ; la fiche de cette maison (ou de celle qui la cache, devant elle) doit s'ouvrir
    let treffer = 0, davor = 0, daneben = 0, held = 0, ohneKarte = 0; const proben = []; for (let n = 0; n < 60; n += 1) proben.push(H[Math.floor((n + 0.5) * (H.length / 60))]);
    const gehoert = []; K.an("haus", (z) => gehoert.push(z)); K.an("klick", (id) => gehoert.push({ held: id }));
    for (const z of proben) { PL.blatt.schliessen(); K.fliegen({ x: z.x, y: z.y - z.h / 2, k: 3 }, 0); await warte(30); const s = K.zuSchirm(z.x, z.y - z.h), r = document.querySelector(".pl-karte").getBoundingClientRect(), x = r.left + s.x, y = r.top + s.y, n0 = gehoert.length;
      const ziel = document.elementFromPoint(x, y); if (ziel && ziel.closest(".pl-karte")) { ziel.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 7, pointerType: "mouse", bubbles: true, isPrimary: true })); ziel.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: y, pointerId: 7, pointerType: "mouse", bubbles: true, isPrimary: true })); }
      const g = gehoert[n0]; if (!g) daneben += 1; else if (g.held) held += 1; else if (g === z) treffer += 1; else if (g.i + g.j > z.i + z.j) davor += 1; else daneben += 1;
      if (g && !PL.blatt.id() && PL.blatt.zeile() == null) ohneKarte += 1; }
    aus.klick = { proben: proben.length, treffer, davor, held, daneben, ohneKarte }; PL.blatt.schliessen();
    // un grand bâtiment : le clic ouvre la fiche (4 onglets) et la ville trace ses liens
    K.anfang(); await warte(100); { const g = svg.querySelector('.orte .o[data-o="prof.einsatzleiter"]'), r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.45; g.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 9, pointerType: "mouse", bubbles: true, isPrimary: true })); g.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: y, pointerId: 9, pointerType: "mouse", bubbles: true, isPrimary: true })); await warte(150);
      const bl = document.querySelector(".pl-blatt"); aus.fiche = { name: (bl.querySelector("h2") || {}).textContent || "", reiter: bl.querySelectorAll(".pl-reiter button").length, boegen: svg.querySelectorAll(".bezuege .bz").length, id: PL.blatt.id() }; }
    // la fiche ouverte tient dans la fenêtre ; la page ne déborde pas
    { const s = document.querySelector(".pl-seite").getBoundingClientRect(); aus.seiteIn = s.left >= -1 && s.right <= window.innerWidth + 1 && s.bottom <= window.innerHeight + 1 && s.top >= 0; aus.breitMitKarte = document.documentElement.scrollWidth; }
    PL.blatt.schliessen();
    // les cinq questions : chacune ouvre son panneau, avec du contenu
    aus.fragen = []; for (const f of ["ueberblick", "laeuft", "platz", "wenn", "stellen"]) { PL_SEITE.frage(f, true); await warte(60); const el = document.querySelector(".pl-frage"); aus.fragen.push([f, !el.hidden && el.innerText.length > 120, (el.querySelector("h2") || {}).textContent || ""]); }
    aus.fragenKnopf = document.querySelectorAll(".pl-fragen button").length; PL_SEITE.frage(null);
    // une histoire : le lecteur apparaît, les pas avancent, la fin ferme
    PL.ruf("spiel", "ev:krank"); await warte(60); { const sp = document.querySelector(".pl-spiel"); let n = 1; aus.spiel = { sichtbar: !sp.hidden, text: sp.innerText.length > 40 }; while (PL.spiel.aktiv() && n < 60 && sp.querySelector('[data-sp="weiter"]')) { const ja = sp.querySelector('[data-sp="ja"]'); if (ja) ja.click(); PL.spiel.taste({ key: "ArrowRight" }); n += 1; } aus.spiel.schritte = n; PL.spiel.ende(); aus.spielZu = sp.hidden; }
    // paie : grise, sans lien, jamais jouée
    aus.lohnBild = !!svg.querySelector('.orte .o.o-lohn[data-o="prof.lohn"]'); aus.lohnText = [...svg.querySelectorAll('.chips .o[data-o="prof.lohn"] text')].map((t) => t.textContent).join(" · ");
    aus.lichter = svg.querySelectorAll(".lichter .licht").length; aus.zuege = svg.querySelectorAll(".zuege .o").length; aus.linien = svg.querySelectorAll(".linien .ln").length;
    aus.dom = { select: document.querySelectorAll("select").length, datum: document.querySelectorAll('input[type="date"],input[type="time"],input[type="datetime-local"]').length };
    aus.breit = { doc: document.documentElement.scrollWidth, fenster: window.innerWidth };
    K.ganz(0); let n = 0; const t = performance.now(); await new Promise((ok) => { const f = () => { n += 1; K.fliegen({ x: 900 + (n % 80) * 10, y: 760, k: 0.7 + (n % 40) * 0.02 }, 0); if (performance.now() - t < 2000) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); aus.fps = Math.round(n / 2); K.anfang();
    return aus;
  }, verbotenQ);
}

// ---------- partie 2 : tout ce qui est branché (1440) ----------
const vorspann = (vq, cq) => `window.__B = (() => { const VERB = new RegExp(${JSON.stringify(vq)}), CODE = new RegExp(${JSON.stringify(cq)}, "g");
  const erlaubt = (t) => String(t || "").replace(/(Der|Den|den|der|Im|im|zum|Zum) Regelkreis(?: ansehen)?/g, "").replace(/› Regelkreis[^\\n]*/g, "");
  const schlecht = (t) => { const s = erlaubt(t); const out = []; const m = VERB.exec(s); if (m) out.push("mot: " + m[0] + " … " + s.slice(Math.max(0, m.index - 30), m.index + 40).replace(/\\s+/g, " ")); const h = /\\d\\s?h\\b/.exec(s); if (h) out.push("h: " + s.slice(Math.max(0, h.index - 20), h.index + 12).replace(/\\s+/g, " ")); return out; };
  const code = (t) => { const s = String(t || ""); const m = s.match(CODE); return m ? [...new Set(m)].slice(0, 3).map((x) => "code: " + x + " … " + s.slice(Math.max(0, s.indexOf(x) - 30), s.indexOf(x) + 50).replace(/\\s+/g, " ")) : []; };
  const kaputt = (t) => /undefined|\\bNaN\\b|\\[object |\\bnull\\b/.test(String(t || ""));
  return { schlecht, code, kaputt }; })();`;

async function orte(page) {
  return page.evaluate(() => { const B = PL.blatt, bl = document.querySelector(".pl-blatt"), aus = { n: 0, reiter: 0, leer: [], kaputt: [], worte: [], code: [], stell: 0 };
    for (const o of PL.ORTE()) { aus.n += 1; for (const r of ["was", "passiert", "stellen", "wenn"]) { B.oeffnen(o.id, r); const t = bl.innerText; aus.reiter += 1; if (!bl.querySelector("h2") || bl.querySelector(".pl-blatt-i").innerText.trim().length < 12) aus.leer.push(`${o.id}/${r}`); if (__B.kaputt(t)) aus.kaputt.push(`${o.id}/${r}`); __B.schlecht(t).forEach((x) => aus.worte.push(`${o.id}/${r} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${o.id}/${r} ${x}`)); }
      aus.stell += B.stListe(o.id).length; }
    B.schliessen(); return aus; });
}
async function elemente(page) {
  return page.evaluate(() => { const B = PL.blatt, bl = document.querySelector(".pl-blatt"), L = PL.ids().filter((id) => !PL.ORT.has(id)), aus = { n: 0, offen: 0, leer: [], kaputt: [], worte: [], code: [], mitPassiert: 0, lohn: 0, lohnOffen: [], gruppen: {} };
    for (const id of L) { const i = PL.info(id); if (!i) continue; aus.n += 1; aus.gruppen[i.gruppe] = (aus.gruppen[i.gruppe] || 0) + 1; PL_SEITE.oeffne(id); if (B.id() !== id) { aus.leer.push(id); continue; } aus.offen += 1; let t = bl.innerText; if (B.reiter() === "passiert") aus.mitPassiert += 1;
      if (!bl.querySelector("h2").textContent.trim() || bl.querySelector(".pl-blatt-i").innerText.trim().length < 8) aus.leer.push(id);
      if (i.lohn) { aus.lohn += 1; if (bl.querySelector(".pl-blatt-f .pl-kn")) aus.lohnOffen.push(id); }
      if (aus.n % 3 === 0) { B.oeffnen(id, "was"); t += " " + bl.innerText; B.oeffnen(id, "wenn"); t += " " + bl.innerText; }
      if (__B.kaputt(t)) aus.kaputt.push(id); __B.schlecht(t).forEach((x) => aus.worte.push(`${id} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${id} ${x}`)); }
    B.schliessen(); return aus; });
}
async function zeilen(page) {
  return page.evaluate(() => { const B = PL.blatt, bl = document.querySelector(".pl-blatt"), K = PL.kat(), aus = { n: K.length, offen: 0, leer: [], kaputt: [], worte: [], code: [], lohn: 0, lohnOffen: [], art: {} };
    K.forEach((z, n) => { PL_SEITE.oeffneZeile(n); if (B.zeile() !== n) { aus.leer.push(n); return; } aus.offen += 1; aus.art[z.art] = (aus.art[z.art] || 0) + 1; const t = bl.innerText; if (!bl.querySelector("h2").textContent.trim()) aus.leer.push(n);
      const lohn = (z.v || [])[0] === "lohn" || z.d === "lohn" || /lohn/i.test(z.m || ""); if (lohn) { aus.lohn += 1; if (!bl.querySelector(".pl-schutz") || /Selbstständigkeit einstellen/.test(t)) aus.lohnOffen.push(n); }
      if (__B.kaputt(t)) aus.kaputt.push(n); __B.schlecht(t).forEach((x) => aus.worte.push(`#${n} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`#${n} ${x}`)); });
    B.schliessen(); return aus; });
}
async function stellen(page) {
  return page.evaluate(() => { const B = PL.blatt, M = PL.motor, K = PL.karte, bl = document.querySelector(".pl-blatt"), S = M.katalog(), q = (k) => (window.CSS && CSS.escape ? CSS.escape(k) : k);
    const aus = { n: S.length, art: {}, ohneOrt: [], fremderOrt: [], amLohn: 0, fest: 0, nichtGebaut: 0, probiert: 0, abgelehnt: 0, gesten: 0, ohneBlock: [], kaputt: [], worte: [], code: [], rechte: 0, grund: {}, optZu: 0, optZuKlickbar: 0 };
    PL_SEITE.ich("chefin");
    const wert = (s) => { const v0 = M.wert(s); if (s.art === "zahl") { const st = M.schritt(s), b = typeof v0 === "number" ? v0 : typeof s.s === "number" ? s.s : s.min || 0; let v = Math.round((b + st) * 100) / 100; if (s.max != null && v > s.max) v = Math.round((b - st) * 100) / 100; return v; } if (s.art === "schalter") return !(v0 === true);
      if (s.art === "wahl" || s.art === "stufe") { const o = (s.opt || []).find((x) => x.w !== "" && String(x.w) !== String(v0) && !M.optSperre(x)); return o ? o.w : undefined; } return null; };
    const jeOrt = new Map(); S.forEach((s) => { aus.art[s.art] = (aus.art[s.art] || 0) + 1; if (!s.orte.length) aus.ohneOrt.push(s.k); s.orte.forEach((o) => { if (!K.ORT[o]) aus.fremderOrt.push(`${s.k}@${o}`); }); const ort = s.orte.find((x) => !PL.info(x).lohn); if (!ort) { aus.amLohn += 1; return; } if (!jeOrt.has(ort)) jeOrt.set(ort, new Map()); const G = jeOrt.get(ort); if (!G.has(s.g)) G.set(s.g, []); G.get(s.g).push(s); });
    for (const [ort, G] of jeOrt) for (const [g, ss] of G) { B.oeffnen(ort, "stellen", { offen: [`sg:${g}`, `sga:${g}`] });
      { const t = bl.innerText; if (__B.kaputt(t)) aus.kaputt.push(`${ort}/${g}`); __B.schlecht(t).forEach((x) => aus.worte.push(`${ort}/${g} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${ort}/${g} ${x}`)); }
      aus.optZu += bl.querySelectorAll(".pl-wahl button.zu").length; aus.optZuKlickbar += bl.querySelectorAll(".pl-wahl button.zu:not([disabled])").length;
      for (const s of ss) { if (!bl.querySelector(`[data-st="${q(s.k)}"]`)) { aus.ohneBlock.push(`${s.k}@${ort}`); continue; }
        if (s.art === "sperre" || s.zu) { aus.fest += 1; if (bl.querySelector(`[data-st="${q(s.k)}"] [data-pm],[data-st="${q(s.k)}"] [data-wahl],[data-st="${q(s.k)}"] [data-schalt],[data-st="${q(s.k)}"] [data-geste]`)) aus.ohneBlock.push(`fest-mais-réglable ${s.k}`); continue; }
        if (s.prog === false) aus.nichtGebaut += 1;
        if (s.art === "geste") { aus.gesten += 1; const nein = M.pruefen(s, null); if (nein) { aus.abgelehnt += 1; aus.grund[nein.slice(0, 44)] = (aus.grund[nein.slice(0, 44)] || 0) + 1; } continue; }
        const v = wert(s); if (v === undefined) continue; B.probeSetzen(s, v); aus.probiert += 1; const blk = bl.querySelector(`[data-st="${q(s.k)}"] .pl-probe`); if (!blk) { aus.ohneBlock.push(`sans essai ${s.k}@${ort}`); B.probeAus(); continue; }
        const t = blk.innerText; if (__B.kaputt(t)) aus.kaputt.push(`essai ${s.k}`); __B.schlecht(t).forEach((x) => aus.worte.push(`essai ${s.k} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`essai ${s.k} ${x}`));
        const nein = M.pruefen(s, v); if (nein) { aus.abgelehnt += 1; aus.grund[nein.slice(0, 44)] = (aus.grund[nein.slice(0, 44)] || 0) + 1; if (blk.querySelector("[data-ja]")) aus.ohneBlock.push(`refus avec « Ja » ${s.k}`); } else if (!blk.querySelector("[data-ja]")) aus.ohneBlock.push(`sans « Ja » ${s.k}`);
        B.probeAus(); } }
    B.schliessen(); aus.nachProbe = Object.keys(M.MOTOR.w).length;
    // les droits : un autre profil se voit refuser le Ziel
    PL_SEITE.ich("einsatzleiter"); const z3 = M.eins("soll.glied.3"); aus.rechtNein = M.pruefen(z3, 90); aus.rechte = S.filter((s) => s.art !== "sperre" && !s.zu && s.wer.length && !s.wer.includes("einsatzleiter")).length; PL_SEITE.ich("chefin"); aus.rechtJa = M.pruefen(z3, 90);
    return aus; });
}
async function speichern(page) {
  return page.evaluate(async () => { const B = PL.blatt, M = PL.motor, K = PL.karte, bl = document.querySelector(".pl-blatt"), warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), aus = {};
    M.allesZurueck(); M.neu(); const vor = M.ketteJetzt(), z3 = M.eins("soll.glied.3");
    PL_SEITE.oeffne("g3", "stellen"); B.probeSetzen(z3, 90); await warte(30);
    aus.probeTabelle = bl.querySelectorAll(".pl-wirk tbody tr").length; aus.probeChip = [...K.svg().querySelectorAll('.chips .o[data-o="g3"] text')].map((t) => t.textContent).join(" · "); aus.vorSpeichern = Object.keys(M.MOTOR.w).length;
    bl.querySelector("[data-ja]").click(); await warte(30); const nach = M.ketteJetzt();
    aus.ziel = [vor.glieder[2].zielAnteil, nach.glieder[2].zielAnteil]; aus.zielStd = [vor.glieder[2].zielStd, nach.glieder[2].zielStd]; aus.unter = [vor.glieder[2].unterZiel, nach.glieder[2].unterZiel]; aus.echt = nach.echt; aus.gespeichert = M.hat(z3); aus.verlauf = M.MOTOR.v.length;
    aus.chipNach = [...K.svg().querySelectorAll('.chips .o[data-o="g3"] text')].map((t) => t.textContent).join(" · ");
    PL_SEITE.frage("stellen", true); await warte(30); const fr = document.querySelector(".pl-frage"); aus.inListe = !!fr.querySelector("[data-zurueck]"); if (aus.inListe) fr.querySelector("[data-zurueck]").click(); await warte(30);
    const wieder = M.ketteJetzt(); aus.zurueck = wieder.glieder[2].zielAnteil === vor.glieder[2].zielAnteil && !M.hat(z3) && M.MOTOR.v.length === 0;
    // les 5 crans : le vrai moteur dit ce que le Zwilling a le droit de faire
    const sg = M.eins("selbst.global"); aus.stufen = []; for (const n of [1, 2, 3, 4]) { const o = sg.opt.find((x) => +String(x.w)[0] === n || +x.w === n); const st = M.domStand("netz", { "selbst.global": o ? o.w : n }); aus.stufen.push([n, st.stufe, st.art]); }
    aus.stufe5 = M.pruefen(sg, (sg.opt.find((x) => +String(x.w)[0] === 5) || { w: 5 }).w); aus.lohnStufe = M.selbstStufe("lohn");
    PL_SEITE.frage(null); return aus; });
}
async function geschichten(page) {
  return page.evaluate(async () => { const S = PL.spiel, A = PL.A, sp = document.querySelector(".pl-spiel"), aus = { arten: {}, n: 0, schritte: 0, ohne: [], kaputt: [], worte: [], code: [], lohnGespielt: [], entscheidungen: 0, machbar: [] };
    const L = []; A.ablaeufe().forEach((a) => L.push(`abl:${a.id}`)); PL.ids().filter((id) => /^kette\.[a-z_]+$/.test(id)).forEach((id) => L.push(`kette:${id.slice(6)}`));
    A.stadt().konzept.ereignisse.forEach((e) => L.push(`ev:${e.id}`)); A.signale().forEach((s) => L.push(`sig:${s.typ}`)); S.ausloeser().forEach((d) => L.push(`dr:${d.id}`)); PL.Z.SZENARIEN.forEach((s) => L.push(`sz:${s.id}`));
    [...PL.PROFILE, "mitarbeiter", "sakra"].forEach((p) => { L.push(`profil:${p}`); if (p !== "mitarbeiter" && p !== "sakra") L.push(`ausfall:${p}`); }); L.push("kreis", "stunde", "tour");
    PL.ORTE().forEach((o) => { L.push(`warum:${o.id}`, `verlauf:${o.id}`); }); PL.ids().filter((id, n) => !PL.ORT.has(id) && n % 9 === 0).forEach((id) => { L.push(`warum:${id}`, `verlauf:${id}`, `undwenn:${id}`); });
    for (const k of L) { const art = k.split(":")[0], g = S.geschichte(k); aus.arten[art] = aus.arten[art] || { n: 0, gespielt: 0, schritte: 0 }; aus.arten[art].n += 1;
      if (!g || !g.schritte || !g.schritte.length) { if (!/^(warum|verlauf|undwenn|kette|ausfall|profil)/.test(art)) aus.ohne.push(k); else aus.arten[art].leer = (aus.arten[art].leer || 0) + 1; continue; }
      if (/machbar/i.test(k)) aus.machbar.push(k);
      g.schritte.forEach((st, n) => { if (st.grau && st.ent) aus.lohnGespielt.push(`${k}#${n + 1}`); if (st.ent) aus.entscheidungen += 1; });
      if (!S.start(k)) { aus.ohne.push(`${k} (start)`); continue; } aus.n += 1; aus.arten[art].gespielt += 1; let n = 0, weiter = true;
      while (weiter && n < 80) { n += 1; const t = sp.innerText; if (sp.hidden || t.length < 20) aus.kaputt.push(`${k}#${n} vide`); if (__B.kaputt(t)) aus.kaputt.push(`${k}#${n}`); __B.schlecht(t).forEach((x) => aus.worte.push(`${k}#${n} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${k}#${n} ${x}`));
        const ja = sp.querySelector('[data-sp="ja"]'); if (ja) { (n % 2 ? ja : sp.querySelector('[data-sp="nein"]')).click(); }
        weiter = !!sp.querySelector('[data-sp="weiter"]') && S.taste({ key: "ArrowRight" }); }
      aus.schritte += n; aus.arten[art].schritte += n; S.ende(); if (S.aktiv()) aus.kaputt.push(`${k} reste ouvert`); }
    // « Zusehen » : la ville travaille seule, histoire après histoire
    PL_SEITE.dauerStart(); await new Promise((ok) => setTimeout(ok, 120)); aus.dauer = { laeuft: PL_SEITE.stand().dauer && S.aktiv(), titel: (sp.querySelector(".pl-fam") || {}).textContent || "" }; S.ende(); aus.dauer.aus = !PL_SEITE.stand().dauer && !S.aktiv();
    return aus; });
}
async function seite(page) {
  return page.evaluate(async () => { const B = PL.blatt, S = PL.spiel, warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), decke = document.querySelector(".pl-decke"), fr = document.querySelector(".pl-frage"), aus = { fragen: [], worte: [], code: [], kaputt: [] };
    // les cinq panneaux, tous tiroirs ouverts
    for (const f of ["ueberblick", "laeuft", "platz", "wenn", "stellen"]) { PL_SEITE.frage(f, true); let g = 0; while (g < 60) { const zu = fr.querySelector('.pl-fach-k[aria-expanded="false"]:not([data-fach="technik"])'); if (!zu) break; zu.click(); g += 1; }
      const t = fr.innerText; aus.fragen.push([f, t.length]); if (__B.kaputt(t)) aus.kaputt.push(f); __B.schlecht(t).forEach((x) => aus.worte.push(`${f} ${x}`)); __B.code(t).forEach((x) => aus.code.push(`${f} ${x}`)); }
    PL_SEITE.frage(null);
    // « Ich bin … » : la paie n'est pas un choix ; changer de profil ouvre « Mein Platz »
    document.querySelector(".pl-wk.ich").click(); await warte(30); aus.ichKarten = decke.querySelectorAll("button.pl-ich-k").length; aus.ichLohn = decke.querySelectorAll("div.pl-ich-k.lohn").length; aus.ichLohnKnopf = decke.querySelectorAll('button[data-ich="lohn"]').length;
    decke.querySelector('button[data-ich="fuhrpark"]').click(); await warte(60); aus.ichNach = PL_SEITE.stand(); aus.platzBoegen = PL.karte.svg().querySelectorAll(".bezuege .bz").length;
    PL_SEITE.ich("chefin"); PL_SEITE.frage(null);
    // « Alles finden »
    document.querySelector(".pl-wk.finden").click(); await warte(30); const inp = decke.querySelector("input"); inp.value = "krank"; inp.dispatchEvent(new Event("input", { bubbles: true })); await warte(30);
    aus.fundGruppen = [...decke.querySelectorAll(".pl-fund .pl-h4")].map((h) => h.textContent); aus.fund = decke.querySelectorAll(".pl-fund button.pl-z").length; { const t = decke.innerText; __B.schlecht(t).forEach((x) => aus.worte.push(`finden ${x}`)); __B.code(t).forEach((x) => aus.code.push(`finden ${x}`)); }
    inp.value = "lohn"; inp.dispatchEvent(new Event("input", { bubbles: true })); await warte(30); aus.fundLohnGrau = decke.querySelectorAll(".pl-fund div.pl-z.lohn").length;
    inp.value = "krank"; inp.dispatchEvent(new Event("input", { bubbles: true })); await warte(30); decke.querySelector(".pl-fund button.pl-z").click(); await warte(60); aus.fundOeffnet = !!(B.id() || B.zeile() != null) && decke.hidden;
    // Échap : d'abord le dialogue, puis l'histoire, puis la fiche, puis la question
    const esc = () => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); B.schliessen(); PL_SEITE.frage("ueberblick", true); PL_SEITE.oeffne("g3"); PL.ruf("spiel", "kreis"); document.querySelector(".pl-wk.ich").click(); await warte(30);
    const z = []; esc(); z.push(decke.hidden && S.aktiv()); esc(); z.push(!S.aktiv() && !!B.id()); esc(); z.push(!B.id() && PL_SEITE.stand().frage === "ueberblick"); esc(); z.push(!PL_SEITE.stand().frage); aus.escape = z;
    // un réglage trouvé par la recherche mène à son lieu, onglet « Einstellen »
    document.querySelector(".pl-wk.finden").click(); await warte(20); const i2 = decke.querySelector("input"); i2.value = "gesamt-ziel"; i2.dispatchEvent(new Event("input", { bubbles: true })); await warte(30); const st = decke.querySelector(".pl-fund [data-stgeh]"); aus.stGefunden = !!st; if (st) { st.click(); await warte(40); aus.stOrt = `${B.id()} / ${B.reiter()}`; } B.schliessen(); if (!decke.hidden) esc();
    return aus; });
}

(async () => {
  console.log(execFileSync("node", [path.join(__dirname, "plan-bauen.mjs"), AUS], { encoding: "utf8" }).trim());
  const server = http.createServer((req, res) => { const f = path.join(AUS, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html"); if (!f.startsWith(AUS) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "Content-Type": TYP[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch(), M = {}; let T = null; const zeiten = {};
  for (const [name, w, h] of [["1440", 1440, 900], ["390", 390, 760]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: w < 700 }), fehler = [];
    page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); }); page.on("pageerror", (e) => fehler.push(`PAGE ${e.message}`));
    const t0 = Date.now(); await page.goto(`http://localhost:${PORT}/index.html`); await page.waitForFunction(() => window.PL_BEREIT, null, { timeout: 30000 }); const ladeMs = Date.now() - t0;
    await page.waitForTimeout(600); await page.evaluate(vorspann(VERBOTEN, CODE));
    const r = await stadt(page, VERBOTEN); r.ladeMs = ladeMs;
    if (name === "1440") { await page.emulateMedia({ reducedMotion: "reduce" }); T = {}; for (const [k, fn] of [["orte", orte], ["elemente", elemente], ["zeilen", zeilen], ["stellen", stellen], ["speichern", speichern], ["geschichten", geschichten], ["seite", seite]]) { const t = Date.now(); T[k] = await fn(page); zeiten[k] = Date.now() - t; console.log(" ·", k, `${zeiten[k]} ms`); } }
    r.fehler = fehler; M[name] = r; await page.close();
  }
  await browser.close(); server.close();

  // le style : aucune unité px sauf 1px, aucun #000 ; le gabarit : aucun <select>, aucun champ date/heure
  const css = fs.readFileSync(path.join(D, "plan/plan.css"), "utf8") + (fs.readFileSync(path.join(D, "plan.html"), "utf8").match(/<style>[\s\S]*?<\/style>/) || [""])[0];
  const px = (css.match(/[\d.]+px/g) || []).filter((x) => x !== "1px"), schwarz = (css.match(/#000(?:000)?\b/gi) || []).length;
  const quellen = ["plan/p1-daten.js", "plan/p2-motor.js", "plan/p3-karte.js", "plan/p4-blatt.js", "plan/p5-spiel.js", "plan/p6-seite.js"].map((f) => fs.readFileSync(path.join(D, f), "utf8")).join("\n");
  const sel = (quellen.match(/<select\b/g) || []).length, dat = (quellen.match(/type=["'](?:date|time|datetime-local)["']/g) || []).length;
  const tuer = (quellen.match(/zwilling\/machbarkeit|machbarkeit\.js/g) || []).length;

  const a = M["1440"], b = M["390"], rot = [], pruef = (ok, text) => { if (!ok) rot.push(text); return ok ? "oui" : "**NON**"; };
  const kurz = (l, n) => (l || []).slice(0, n || 4).join(" ¦ "), Z = [], z1 = [], z2 = [];
  const o = T.orte, e = T.elemente, k = T.zeilen, s = T.stellen, sp = T.speichern, g = T.geschichten, se = T.seite;
  fs.writeFileSync(path.join(os.tmpdir(), "plan-pruefen-detail.json"), JSON.stringify({ T, a: { fehler: a.fehler, verbotenSicht: a.verbotenSicht, verbotenHaus: a.verbotenHaus, chipsUeber: a.chipsUeber, klick: a.klick, fiche: a.fiche, fragen: a.fragen, spiel: a.spiel }, b: { fehler: b.fehler, verbotenSicht: b.verbotenSicht, chipsUeber: b.chipsUeber, klick: b.klick, fiche: b.fiche, fragen: b.fragen, spiel: b.spiel, seiteIn: b.seiteIn } }, null, 1));
  Z.push("# Planspiel-Maquette V19 — banc complet (la ville + le moteur branché)", "");
  Z.push(`Généré par \`scripts/planspiel-1215/plan-pruefen.cjs\` le ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Page reconstruite par \`plan-bauen.mjs\`, ouverte en 1440 × 900 et en 390 × 760.`, "");
  Z.push("Le dessin de la ville a été validé par la propriétaire le 15.12. Ce banc prouve en plus tout ce qui est branché dessus : fiches, réglages (essai puis « Ja »), histoires, cinq questions, « Ich bin … », « Alles finden ».", "");

  z1.push(`| Erreurs console | ${a.fehler.length} | ${b.fehler.length} | 0 | ${pruef(a.fehler.length + b.fehler.length === 0, `erreurs console : ${kurz([...a.fehler, ...b.fehler], 2)}`)} |`);
  z1.push(`| Débordement horizontal (page / fenêtre), aussi fiche ouverte | ${Math.max(a.breit.doc, a.breitMitKarte)} / ${a.breit.fenster} | ${Math.max(b.breit.doc, b.breitMitKarte)} / ${b.breit.fenster} | page ≤ fenêtre | ${pruef(Math.max(a.breit.doc, a.breitMitKarte) <= a.breit.fenster && Math.max(b.breit.doc, b.breitMitKarte) <= b.breit.fenster, "débordement")} |`);
  z1.push(`| La fiche ouverte tient dans la fenêtre | ${a.seiteIn ? "oui" : "non"} | ${b.seiteIn ? "oui" : "non"} | oui | ${pruef(a.seiteIn && b.seiteIn, "fiche hors de la fenêtre")} |`);
  z1.push(`| Lieux du Zwilling dessinés (bâtiment + étiquette) | ${a.orte - a.ohneBild.length} / ${a.ortePL} | ${b.orte - b.ohneBild.length} / ${b.ortePL} | tous | ${pruef(a.ohneBild.length + a.ohneChip.length + a.orteNichtImPlan.length + b.ohneBild.length + b.ohneChip.length === 0 && a.orte === a.ortePL, "lieux sans bâtiment ou sans étiquette")} |`);
  z1.push(`| Éléments réels du relevé ayant leur maison | ${a.elemente - a.elementeOhneHaus} / ${a.elemente} | ${b.elemente - b.elementeOhneHaus} / ${b.elemente} | tous | ${pruef(a.elementeOhneHaus + b.elementeOhneHaus === 0, "éléments sans maison")} |`);
  z1.push(`| Lignes du catalogue ayant leur maison | ${a.zeilenMitHaus} / ${a.zeilen} | ${b.zeilenMitHaus} / ${b.zeilen} | toutes | ${pruef(a.zeilenMitHaus === a.zeilen && b.zeilenMitHaus === b.zeilen, "lignes du catalogue sans maison")} |`);
  z1.push(`| Maisons au total (= éléments + lignes, aucun décor) | ${a.haeuser} | ${b.haeuser} | ${a.elemente + a.zeilen} | ${pruef(a.haeuser === a.elemente + a.zeilen && b.haeuser === a.haeuser, "nombre de maisons")} |`);
  z1.push(`| Deux maisons sur la même parcelle · maisons sur la mauvaise rive · sans nom | ${a.doppelt} · ${a.fremd} · ${a.ohneName} | ${b.doppelt} · ${b.fremd} · ${b.ohneName} | 0 · 0 · 0 | ${pruef(a.doppelt + b.doppelt + a.fremd + b.fremd + a.ohneName + b.ohneName === 0, "parcelles, rives ou noms")} |`);
  z1.push(`| Toucher une maison (60 essais) : elle-même · celle de devant · un grand bâtiment · raté · sans fiche | ${a.klick.treffer} · ${a.klick.davor} · ${a.klick.held} · ${a.klick.daneben} · ${a.klick.ohneKarte} | ${b.klick.treffer} · ${b.klick.davor} · ${b.klick.held} · ${b.klick.daneben} · ${b.klick.ohneKarte} | raté = 0, sans fiche = 0 | ${pruef(a.klick.daneben + b.klick.daneben + a.klick.ohneKarte + b.klick.ohneKarte === 0, "maisons non touchables ou sans fiche")} |`);
  z1.push(`| Clic sur un grand bâtiment : fiche à 4 onglets + ses liens tracés sur la ville | ${a.fiche.name} · ${a.fiche.reiter} onglets · ${a.fiche.boegen} liens | ${b.fiche.name} · ${b.fiche.reiter} onglets · ${b.fiche.boegen} liens | 4 onglets, ≥ 3 liens | ${pruef(a.fiche.reiter === 4 && b.fiche.reiter === 4 && a.fiche.boegen >= 3 && b.fiche.boegen >= 3, "fiche ou liens d'un bâtiment")} |`);
  z1.push(`| Les cinq questions ouvrent leur panneau | ${a.fragen.filter((x) => x[1]).length} / 5 | ${b.fragen.filter((x) => x[1]).length} / 5 | 5 | ${pruef(a.fragen.every((x) => x[1]) && b.fragen.every((x) => x[1]) && a.fragenKnopf === 5 && b.fragenKnopf === 5, "cinq questions")} |`);
  z1.push(`| Une histoire (Krankmeldung) : lecteur visible, pas joués, fermé à la fin | ${a.spiel.schritte} pas | ${b.spiel.schritte} pas | ≥ 5, fermé | ${pruef(a.spiel.sichtbar && b.spiel.sichtbar && a.spiel.schritte >= 5 && b.spiel.schritte >= 5 && a.spielZu && b.spielZu, "lecteur d'histoire")} |`);
  z1.push(`| Étiquettes visibles à l'ouverture · qui se chevauchent | ${a.chipsSichtbar} · ${a.chipsUeber.length} | ${b.chipsSichtbar} · ${b.chipsUeber.length} | 0 chevauchement | ${pruef(a.chipsUeber.length + b.chipsUeber.length === 0, `étiquettes qui se chevauchent : ${kurz([...a.chipsUeber, ...b.chipsUeber], 6)}`)} |`);
  z1.push(`| Taille des noms à l'ouverture (px à l'écran) | ${a.chipSchrift} | ${b.chipSchrift} | ≥ 10,5 | ${pruef(a.chipSchrift >= 10.5 && b.chipSchrift >= 10.5, "noms trop petits")} |`);
  z1.push(`| Mots interdits : en-tête, ${a.zeichen} signes, étiquettes · noms des ${a.haeuser} maisons | ${a.verbotenSicht.length} · ${a.verbotenHaus.length} | ${b.verbotenSicht.length} · ${b.verbotenHaus.length} | 0 · 0 | ${pruef(a.verbotenSicht.length + b.verbotenSicht.length + a.verbotenHaus.length + b.verbotenHaus.length === 0, `mots interdits : ${kurz([...a.verbotenSicht, ...a.verbotenHaus], 4)}`)} |`);
  z1.push(`| Paie : bâtiment gris, « bleibt außen », maisons grises | ${a.lohnBild ? "gris" : "NON"} · ${a.lohn} maisons | ${b.lohnBild ? "gris" : "NON"} · ${b.lohn} maisons | gris | ${pruef(a.lohnBild && b.lohnBild && /bleibt außen/.test(a.lohnText), "paie")} |`);
  z1.push(`| \`<select>\` · champs date/heure (page et sources) | ${a.dom.select + sel} · ${a.dom.datum + dat} | ${b.dom.select + sel} · ${b.dom.datum + dat} | 0 · 0 | ${pruef(a.dom.select + b.dom.select + sel + a.dom.datum + b.dom.datum + dat === 0, "select ou champ date")} |`);
  z1.push(`| Style : unités px autres que 1px · \`#000\` | ${px.length} · ${schwarz} | — | 0 · 0 | ${pruef(px.length + schwarz === 0, `px ou #000 : ${px.slice(0, 5).join(" ")}`)} |`);
  z1.push(`| Images par seconde en déplacement (informatif, machine du banc sans carte graphique) | ${a.fps} | ${b.fps} | — | — |`);
  z1.push(`| Chargement jusqu'à la page prête (ms) | ${a.ladeMs} | ${b.ladeMs} | — | — |`);

  const wc = (x) => `${x.worte.length} · ${x.code.length} · ${x.kaputt.length}`;
  z2.push(`| Les ${o.n} lieux × 4 onglets s'ouvrent, avec du contenu | ${o.reiter - o.leer.length} / ${o.reiter} | ${o.n * 4} | ${pruef(o.leer.length === 0 && o.reiter === o.n * 4, `onglets vides : ${kurz(o.leer)}`)} |`);
  z2.push(`| Chaque élément réel ouvre sa fiche | ${e.offen - e.leer.length} / ${e.n} | tous | ${pruef(e.leer.length === 0 && e.offen === e.n, `éléments sans fiche : ${kurz(e.leer)}`)} |`);
  z2.push(`| Chaque ligne du catalogue ouvre sa fiche | ${k.offen - k.leer.length} / ${k.n} | toutes | ${pruef(k.leer.length === 0 && k.offen === k.n, `lignes sans fiche : ${kurz(k.leer)}`)} |`);
  z2.push(`| Chaque réglage a un lieu existant sur la ville | ${s.n - s.ohneOrt.length} / ${s.n} | tous | ${pruef(s.ohneOrt.length + s.fremderOrt.length === 0, `réglages sans lieu : ${kurz([...s.ohneOrt, ...s.fremderOrt])}`)} |`);
  z2.push(`| Chaque réglage s'affiche à son lieu ; essai → bloc « Probe » avec « Ja » ou refus | ${s.probiert} essayés · ${s.gesten} gestes · ${s.fest} fermés (cadenas) · ${s.amLohn} à la paie (jamais réglables) | aucun manquant | ${pruef(s.ohneBlock.length === 0, `réglages mal affichés : ${kurz(s.ohneBlock)}`)} |`);
  z2.push(`| Après tous les essais : rien n'est gardé | ${s.nachProbe} valeur gardée | 0 | ${pruef(s.nachProbe === 0, "un essai a été gardé")} |`);
  z2.push(`| Droits : un autre profil se voit refuser le Ziel ; la Geschäftsführung peut | « ${String(s.rechtNein).slice(0, 60)} » · ${s.rechte} réglages fermés à l'Einsatzleitung | refus / accepté | ${pruef(!!s.rechtNein && !s.rechtJa, "droits du Ziel")} |`);
  z2.push(`| Choix nommant la paie ou la Machbarkeit : gris, non cliquables | ${s.optZu} choix fermés · ${s.optZuKlickbar} cliquables | 0 cliquable | ${pruef(s.optZuKlickbar === 0 && s.optZu > 0, "un choix paie/Machbarkeit est cliquable")} |`);
  z2.push(`| Un Ziel réglé (Bahnhof 3 : 97 → 90 %) : le vrai moteur recalcule | Ziel ${sp.ziel.join(" → ")} · ${sp.zielStd.join(" → ")} Std. · sous le Ziel ${sp.unter.join(" → ")} Std. | recalculé par l'app | ${pruef(sp.echt && sp.gespeichert && sp.ziel[1] === 0.9 && sp.unter[0] !== sp.unter[1] && sp.probeTabelle >= 1 && sp.vorSpeichern === 0, "effet d'un Ziel")} |`);
  z2.push(`| … puis « zurück » : tout revient | ${sp.zurueck ? "revenu" : "NON"} | revenu | ${pruef(sp.zurueck && sp.inListe, "retour d'un réglage")} |`);
  z2.push(`| Les 5 crans, demandés au vrai moteur (domaine « Abläufe ») | ${sp.stufen.map((x) => `${x[0]} → ${x[2]}`).join(" · ")} · cran 5 : « ${String(sp.stufe5).slice(0, 40)} » · paie : cran ${sp.lohnStufe} | 1–2 vorschlag · 3 ja · 4 allein · paie 1 | ${pruef(sp.stufen[0][2] === "vorschlag" && sp.stufen[2][2] === "ja" && sp.stufen[3][2] === "allein" && sp.lohnStufe === 1, "crans d'autonomie")} |`);
  z2.push(`| Toutes les histoires se jouent jusqu'au bout | ${g.n} histoires · ${g.schritte} pas · ${g.entscheidungen} décisions | aucune cassée | ${pruef(g.ohne.length + g.kaputt.length === 0, `histoires cassées : ${kurz([...g.ohne, ...g.kaputt])}`)} |`);
  z2.push(`| Paie jamais jouée (aucun pas gris avec décision) · aucune histoire « Machbarkeit » | ${g.lohnGespielt.length} · ${g.machbar.length} | 0 · 0 | ${pruef(g.lohnGespielt.length + g.machbar.length === 0, `paie ou faisabilité jouée : ${kurz([...g.lohnGespielt, ...g.machbar])}`)} |`);
  z2.push(`| Éléments de la paie : fiche sans geste · lignes de la paie : fermées | ${e.lohn} éléments · ${k.lohn} lignes · ${e.lohnOffen.length + k.lohnOffen.length} ouverts | 0 ouvert | ${pruef(e.lohnOffen.length + k.lohnOffen.length === 0, `paie ouverte : ${kurz([...e.lohnOffen, ...k.lohnOffen])}`)} |`);
  z2.push(`| « Zusehen » (la ville travaille seule) : démarre, s'arrête | ${g.dauer.laeuft ? "démarre" : "NON"} · ${g.dauer.aus ? "s'arrête" : "NON"} | oui | ${pruef(g.dauer.laeuft && g.dauer.aus, "mode Zusehen")} |`);
  z2.push(`| « Ich bin … » : ${se.ichKarten} profils au choix, la paie n'en est pas un ; le choix ouvre « Mein Platz » | paie : ${se.ichLohn} carte grise, ${se.ichLohnKnopf} bouton · après choix : ${se.ichNach.ich} / ${se.ichNach.frage} · ${se.platzBoegen} liens | 0 bouton paie | ${pruef(se.ichLohnKnopf === 0 && se.ichNach.ich === "fuhrpark" && se.ichNach.frage === "platz" && se.platzBoegen >= 2, "Ich bin")} |`);
  z2.push(`| « Alles finden » (« krank ») : ${se.fund} résultats en ${se.fundGruppen.length} groupes ; un clic ouvre ; la paie reste grise | ${se.fundOeffnet ? "ouvre" : "NON"} · ${se.fundLohnGrau} entrées paie grises · réglage trouvé → ${se.stOrt || "—"} | ouvre | ${pruef(se.fund > 0 && se.fundOeffnet && se.fundLohnGrau > 0 && /stellen/.test(se.stOrt || ""), "Alles finden")} |`);
  z2.push(`| Échap ferme dans l'ordre : dialogue, histoire, fiche, question | ${se.escape.map((x) => (x ? "oui" : "NON")).join(" · ")} | 4 × oui | ${pruef(se.escape.every(Boolean), "touche Échap")} |`);
  z2.push(`| Mots interdits · noms techniques · texte cassé — fiches des lieux | ${wc(o)} | 0 · 0 · 0 | ${pruef(o.worte.length + o.code.length + o.kaputt.length === 0, `lieux : ${kurz([...o.worte, ...o.code, ...o.kaputt], 3)}`)} |`);
  z2.push(`| … fiches des éléments | ${wc(e)} | 0 · 0 · 0 | ${pruef(e.worte.length + e.code.length + e.kaputt.length === 0, `éléments : ${kurz([...e.worte, ...e.code, ...e.kaputt], 3)}`)} |`);
  z2.push(`| … fiches des lignes du catalogue | ${wc(k)} | 0 · 0 · 0 | ${pruef(k.worte.length + k.code.length + k.kaputt.length === 0, `catalogue : ${kurz([...k.worte, ...k.code, ...k.kaputt], 3)}`)} |`);
  z2.push(`| … réglages et essais | ${wc(s)} | 0 · 0 · 0 | ${pruef(s.worte.length + s.code.length + s.kaputt.length === 0, `réglages : ${kurz([...s.worte, ...s.code, ...s.kaputt], 3)}`)} |`);
  z2.push(`| … histoires (mots · noms techniques) | ${g.worte.length} · ${g.code.length} | 0 · 0 | ${pruef(g.worte.length + g.code.length === 0, `histoires : ${kurz([...g.worte, ...g.code], 3)}`)} |`);
  z2.push(`| … cinq panneaux, « Alles finden » | ${wc(se)} | 0 · 0 · 0 | ${pruef(se.worte.length + se.code.length + se.kaputt.length === 0, `panneaux : ${kurz([...se.worte, ...se.code, ...se.kaputt], 3)}`)} |`);
  z2.push(`| Moteur de faisabilité : aucune référence dans les sources du dessin | ${tuer} | 0 | ${pruef(tuer === 0, "référence au moteur de faisabilité")} |`);

  Z.push("## Résumé", "", rot.length ? `**ROUGE : ${rot.length} point(s).** ${rot.join(" · ")}` : "**Tout est vert.**", "");
  Z.push("### 1 · La ville et la page, dans les deux tailles", "", "| Mesure | 1440 | 390 | Attendu | Tient |", "|---|---|---|---|---|", ...z1, "");
  Z.push("### 2 · Tout ce qui est branché sur la ville (1440)", "", "| Mesure | Résultat | Attendu | Tient |", "|---|---|---|---|", ...z2, "");
  Z.push("## Ce que la ville contient", "");
  Z.push(`- ${a.orte} lieux, chacun un grand bâtiment : 8 organes du Zwilling (dont les tours), 15 profils, le Mitarbeiter, le Sakra, la Kommunikation, 7 gares, 8 Bedingungen (ponts à barrière), 3 Baustellen (erfunden), les Störungen, 5 halles du Fundament, le fleuve des Bedingungen.`);
  Z.push(`- ${a.haeuser} maisons : ${a.elemente} éléments réels du relevé + ${a.zeilen} lignes du catalogue. ${a.geist} en pointillé (prévu, pas encore construit), ${a.lohn} grises (paie). ${a.frei} parcelles restent libres.`);
  Z.push(`- ${s.n} réglages et gestes, chacun à son lieu : ${Object.entries(s.art).map(([x, n]) => `${n} ${x}`).join(" · ")}. ${s.fest} sont fermés par un cadenas (valeur fixe ou garde), ${s.nichtGebaut} en pointillé (pas encore programmés), ${s.amLohn} se trouvent à la paie et ne s'y règlent jamais.`);
  Z.push(`- ${g.n} histoires jouables : ${Object.entries(g.arten).map(([x, v]) => `${x} ${v.gespielt}`).join(" · ")}.`);
  Z.push(`- Refus rencontrés pendant les essais (${s.abgelehnt}) : ${Object.entries(s.grund).sort((p, q) => q[1] - p[1]).slice(0, 6).map(([t, n]) => `« ${t}… » × ${n}`).join(" · ")}.`, "");
  Z.push("Les gares, telles qu'elles s'affichent à la vue d'ensemble :", "", ...a.bahnhof.map((t, n) => `${n + 1}. ${t}`), "");
  Z.push("Maisons par quartier :", "", "| Quartier | Maisons |", "|---|---|", ...a.viertel.map(([n, c]) => `| ${n} | ${c} |`), "");
  Z.push("## Ce que ce banc ne prouve pas", "");
  Z.push("- La justesse métier des chiffres : ils viennent du monde d'exercice (inventé) et sont calculés par les fonctions de l'app empaquetées (`stadt/motor-echt.gen.js`, banc à part : `scripts/planspiel-1215/motor-pruefen.mjs`).");
  Z.push("- L'écriture dans l'app : la maquette n'écrit rien en production. Un réglage gardé reste dans le « Motor der Übung » de ce navigateur. Le branchement sur les gestes réels de l'app (même fonction serveur, mêmes droits, même Verlauf) est prévu après la validation de la maquette.");
  Z.push("- Le confort réel sur un téléphone lent : les images par seconde ci-dessus viennent d'une machine sans carte graphique.", "");
  Z.push(`Durées du banc (ms) : ${Object.entries(zeiten).map(([x, n]) => `${x} ${n}`).join(" · ")}.`, "");
  fs.writeFileSync(path.join(D, "plan/PRUEFUNG.md"), Z.join("\n"));
  console.log(rot.length ? `ROUGE ${rot.length} : ${rot.join(" · ")}` : "VERT", "·", `maisons ${a.haeuser}`, "· histoires", g.n, "· pas", g.schritte, "· réglages essayés", s.probiert, "· fps", a.fps, b.fps, "· erreurs", a.fehler.length, b.fehler.length);
  if (a.fehler.length) console.log(a.fehler.slice(0, 5).join("\n")); if (b.fehler.length) console.log(b.fehler.slice(0, 5).join("\n"));
  console.log("détail :", path.join(os.tmpdir(), "plan-pruefen-detail.json"));
  fs.rmSync(AUS, { recursive: true, force: true }); process.exit(rot.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
