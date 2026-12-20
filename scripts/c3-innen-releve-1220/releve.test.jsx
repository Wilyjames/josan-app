// P-INNEN-RELEVE · 20.12.2026 (ordre n°102) — BANC DE RELEVÉ (aucune correction) : chaque source et chaque lien des intérieurs,
// sur le code de la prod af681c95c5, scène INVENTÉE, stockage local vide (aucun réseau, aucune base), clés d'intérieur AN sauf
// Projekte (planspiel:innen_projekte_1218 AUS) et concept:* (AUS). Écrit son relevé en JSON (RELEVE_OUT) ; ne vérifie rien de la prod.
import { it } from "vitest";
import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../src/lib/schalterKarte.js";
import { innenLesen, innenQuellen, innenWas, INNEN_SCHALTER } from "../../src/modules/planspiel1215/host/innen.js";
import { innenMotorBauen } from "../../src/modules/planspiel1215/host/innenMotor.jsx";
import { ansichtFuer } from "../../src/modules/planspiel1215/host/innenAnsichten.js";
import { wocheKw51 } from "../../src/modules/planspiel1215/lesen/innen/__tests__/_domaenen-hilfe.js";
import ZUORDNUNG from "../../src/modules/planspiel1215/lesen/innen/zuordnung.gen.json";

// RELEVE_KARTE (ordre n°107) : la carte read_from de la PROD, mesurée par COORD2 (docs/plan-1217/controle/CLES-PROD-1330.tsv, « clé TAB valeur »),
// prise TELLE QUELLE (toutes les clés, toutes les valeurs) ; sinon (1er envoi) : RELEVE_KEYS, toutes AN sauf Projekte et concept:*.
const OHNE_1220 = process.env.RELEVE_OHNE_1220 === "1";
const KARTE = process.env.RELEVE_KARTE
  ? Object.fromEntries(fs.readFileSync(process.env.RELEVE_KARTE, "utf8").split("\n").map((l) => l.split("\t")).filter((x) => x.length >= 2 && x[0].trim()).map(([k, v]) => [k.trim(), v.trim()]))
  : Object.fromEntries(fs.readFileSync(process.env.RELEVE_KEYS, "utf8").split("\n").map((s) => s.trim()).filter(Boolean)
    .filter((k) => !k.startsWith("concept:") && k !== "planspiel:innen_projekte_1218" && !(OHNE_1220 && /^fix:.*_1220$/.test(k))).map((k) => [k, "an"]));
const AN_SET = new Set(Object.keys(KARTE).filter((k) => KARTE[k] === "an"));
const an = (k) => AN_SET.has(k);
schalterLeserSetzen(() => KARTE);

const HEUTE = "2026-12-16", MONTAG = "2026-12-14";
// scène inventée : 2 Mitarbeiter, 1 Baustelle, une semaine de Wochenplan
const MA = [{ id: "m1", name: "Testperson 1" }, { id: "m2", name: "Testperson 2" }];
const WEEKS = wocheKw51();
const Q = { karte: KARTE, schalter: {}, dossiers: { ketten: [] }, leitstand: { weeks: WEEKS, projekte: [] } };
const ZIEL = { baustelle: "__bau__", mitarbeiter: "m1", profil: "chefin" };
const DOMAENEN = Object.keys(INNEN_SCHALTER).filter((d) => d !== "ablauf");

it("relevé", async () => {
  const quellen = innenQuellen(Q, { stammdatenMitarbeiter: MA, baustellenNamen: ["BS Nord"], an });
  const out = { an: [...AN_SET].filter((k) => /planspiel|univers/.test(k)).sort(), quelle: process.env.RELEVE_KARTE ? "CLES-PROD-1330.tsv" : "RELEVE_KEYS", ohne1220: OHNE_1220, domaenen: {} };
  for (const d of DOMAENEN) {
    const ref = { domaene: d, ziel: ZIEL[d] === "__bau__" ? quellen.baustellen[0].id : ZIEL[d] ?? null };
    let r = null, err = null;
    try { r = await innenLesen(ref, { profil: "chefin", heute: HEUTE, quellen, an }); } catch (e) { err = String(e && e.message); }
    const m = r && r.modell;
    let mod = null; try { mod = d === "profil" ? await import("../../src/modules/planspiel1215/lesen/innen/profil/index.js") : await import(`../../src/modules/planspiel1215/lesen/innen/${d}.js`); } catch { mod = null; }
    const decl = mod && Array.isArray(mod.QUELLEN) ? [...mod.QUELLEN] : null;
    const ng = m && Array.isArray(m.nichtGelesen) ? m.nichtGelesen.map((x) => ({ id: x.id, text: x.text })) : [];
    const gelesen = m && m.stand && m.stand.quellen ? m.stand.quellen : null;
    const elemente = Object.entries(ZUORDNUNG.elemente).filter(([, v]) => v.domaene === d).map(([k]) => k);
    const was = elemente.slice(0, 400).map((id) => { let w = null; try { w = innenWas(id, { an, quellen, appBaustellen: null }); } catch { w = "throw"; } return [id, w ? (w.art || "?") : null]; });
    out.domaenen[d] = { art: r ? r.art : null, err, decl, ng, stand: gelesen, objekte: m && Array.isArray(m.objekte) ? m.objekte.length : null,
      links: m && Array.isArray(m.links) ? m.links.map((l) => l.nach) : [], ablaeufe: m && Array.isArray(m.ablaeufe) ? m.ablaeufe.length : null,
      signale: m && Array.isArray(m.signale) ? m.signale.length : m && m.signale, gesten: m && Array.isArray(m.gesten) ? m.gesten.length : m && m.gesten,
      maison: { total: elemente.length, innen: was.filter(([, a]) => a === "innen").length, kein: was.filter(([, a]) => a === "kein").length, nul: was.filter(([, a]) => a === null).map(([i]) => i).slice(0, 5), nulN: was.filter(([, a]) => a === null).length } };
  }
  // LIENS : le vrai pont (innenMotorBauen#lesen = ce que onZiel ouvre) et la vue réelle rendue (renderToStaticMarkup ; pas de DOM dans ce dépôt)
  const app = { _innenQ: quellen, baustellen: null };
  const motor = innenMotorBauen({ app, profil: "chefin", heute: HEUTE, ansichtLaden: ansichtFuer, an });
  let ablaufZiel = null; try { ablaufZiel = (await import("../../src/modules/planspiel1215/lesen/innen/ablauf.js")).ablaufZiel; } catch { ablaufZiel = null; }
  out.links = {};
  for (const d of DOMAENEN) {
    const ref = { domaene: d, ziel: ZIEL[d] === "__bau__" ? quellen.baustellen[0].id : ZIEL[d] ?? null };
    const r = await motor.lesen(ref);
    const L = { art: r && r.art };
    const m = r && r.modell;
    // fiche → intérieur suivant : chaque lien du modèle, ouvert par le pont
    const ziele = [...new Set([...(m && Array.isArray(m.links) ? m.links.map((l) => l.nach) : []), ...(m && Array.isArray(m.objekte) ? m.objekte.map((o) => (typeof o.innen === "string" && o.innen ? `innen:${o.innen}` : null)).filter(Boolean) : [])])];
    L.ziele = [];
    for (const z of ziele.slice(0, 12)) { let x = null; try { x = await motor.lesen(z); } catch (e) { x = { art: "throw" }; } L.ziele.push([String(typeof z === "string" ? z : JSON.stringify(z)).replace(/[0-9a-f]{8,}/g, "#"), x ? x.art : null, x && x.modell && x.modell.domaene || x && x.domaene || null]); }
    // la vue rendue : Zurück, liens, « Ablauf öffnen »
    let html = "", A = null;
    try { A = await ansichtFuer(d); } catch { A = null; }
    const klicks = [];
    if (A && m) {
      try { html = renderToStaticMarkup(React.createElement(A, { innen: m, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: d }], onZiel: (z) => klicks.push(z), onZurueck: () => klicks.push("zurueck"), nacht: true, thema: "dunkel", ablaufZiel, alle: [], onAlle: () => {}, auswahl: null, onAuswahl: () => {} })); } catch (e) { html = "THROW " + String(e && e.message); }
      const ohneZurueck = renderToStaticMarkup(React.createElement(A, { innen: m, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel: d }], onZiel: () => {}, nacht: true, thema: "dunkel", alle: [], onAlle: () => {} }));
      L.zurueckOhneOnZurueck = /disabled[^>]*>(<span[^>]*>←<\/span>)?\s*Zurück/.test(ohneZurueck) ? "disabled" : /Zurück/.test(ohneZurueck) ? "aktiv" : "fehlt";
    }
    L.view = A ? (A.name || "anon") : null;
    L.html = html.startsWith("THROW") ? html : null;
    L.zurueck = /Zurück/.test(html) ? (/disabled=""[^>]*>(<span[^>]*>←<\/span>)?\s*Zurück/.test(html) ? "disabled" : "aktiv") : "fehlt";
    L.piLinks = (html.match(/class="pi-link"/g) || []).length;
    L.ablaufOeffnen = (html.match(/Ablauf öffnen/g) || []).length;
    L.ablaufLinks = (html.match(/data-art="ablauf"/g) || []).length;
    L.ablaeufeImModell = m && Array.isArray(m.ablaeufe) ? m.ablaeufe.length : null;
    if (ablaufZiel && m && Array.isArray(m.ablaeufe) && m.ablaeufe.length) {
      let z = null; try { z = ablaufZiel(m.ablaeufe[0].ablaufId); } catch { z = null; }
      L.ablaufZiel0 = z;
      if (z) { const x = await motor.lesen(`ablauf:${z}`); L.ablaufOeffnet = x ? x.art : null; }
    }
    out.links[d] = L;
  }
  // le PLAN de l'hôte (les lectures que innenQuellenJe / innenListen* appelleraient pour chaque domaine, clés ci-dessus)
  const H = await import("../../src/modules/planspiel1215/host/innenQuellenJe.js");
  const N = await import("../../src/modules/planspiel1215/host/verwaltungLesen1220.js");
  const QM = await import("../../src/modules/planspiel1215/host/qmLesen1220.js");
  const Q12 = await import("../../src/modules/planspiel1215/host/innenQuellen1220.js");
  const B12 = await import("../../src/modules/planspiel1215/host/innenBauLesen1220.js");
  const F12 = await import("../../src/modules/planspiel1215/host/innenFinanzenLesen1220.js");
  const A12 = await import("../../src/modules/planspiel1215/host/innenAntraegeLesen1220.js");
  const LQ = await import("../../src/modules/planspiel1215/host/innenListen1220.js");
  const j1220 = B12.jeBau1220(Q12.jeQuellen1220(an), an);
  const k = (o) => (o && typeof o === "object" ? Object.keys(o) : []);
  out.plan = {};
  for (const d of DOMAENEN) out.plan[d] = { je: k(H.JE_DOMAENE[d]), neu: N.verwaltungLesenAn(an) ? k(N.JE_NEU_1220[d]) : [], qm: QM.qmLesenAn(an) ? k(QM.JE_QM_1220[d]) : [],
    q1220: Q12.quellen1220An(an) ? k(j1220[d]) : [], fin: d === "finanzen" && F12.finanzenLesenAn(an) ? k(F12.JE_FINANZEN_1220) : [], antr: d === "antraege" && A12.antraegeLesenAn(an) ? k(A12.JE_ANTRAEGE_1220) : [],
    komm: d === "kommunikation" ? k(H.JE_KOMMUNIKATION) : [], listen: an(LQ.LISTEN_QUELLEN_SCHALTER) ? k(LQ.LISTEN_PLAN[d]) : [], basis: Object.keys(quellen) };
  fs.writeFileSync(process.env.RELEVE_OUT, JSON.stringify(out, null, 1));
}, 300000);
