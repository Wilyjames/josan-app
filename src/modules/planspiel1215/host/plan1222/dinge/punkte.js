// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — CE QUE LES OBJETS RÉELS POSENT SUR LA CHAÎNE (register.js `modell`). PUR.
//  Un point par maillon et par condition où de vraies Schichten sont arrêtées ou en attente : combien, combien d'heures, et la plus
//  grave à ouvrir. Rien d'arrêté : aucun point (un dessin sans sens est retiré). Quand un objet est choisi, un trait relie les
//  maillons et conditions qu'il allume.
// ============================================================
import { GLIEDER, BEDINGUNGEN, ART, ZUSTAND, artVon, minuten, std, anzahl, txt } from "./_form.js";
import { anleuchten, dingeDerArt } from "./graph.js";

const WORT = { 2: "nicht besetzt oder ausgefallen", 3: "nicht bestätigt", 4: "nicht durchgeführt", 5: "ohne gültigen Nachweis" };

export function dingePunkte(graph, wahl = null) {
  if (!graph) return { punkte: [], linien: [] };
  const je = new Map(), dazu = (an, d, g) => { if (!je.has(an)) je.set(an, new Map()); const m = je.get(an), alt = m.get(d.id); if (!alt || ZUSTAND[g.zustand].rang > ZUSTAND[alt.zustand].rang) m.set(d.id, { id: d.id, zustand: g.zustand, min: minuten(d.stunden) }); };
  for (const d of dingeDerArt(graph, "schicht")) for (const g of d.gruende) { if (g.glied) dazu(`g${g.glied}`, d, g); if (g.bedingung) dazu(`bed.${g.bedingung}`, d, g); }
  for (const d of dingeDerArt(graph, "ln")) for (const g of d.gruende) dazu("g5", d, g);
  const punkte = [];
  for (const an of [...GLIEDER.map((g) => `g${g.nr}`), ...BEDINGUNGEN.map((b) => `bed.${b.key}`)]) {
    const m = je.get(an); if (!m) continue;
    const l = [...m.values()].sort((a, b) => ZUSTAND[b.zustand].rang - ZUSTAND[a.zustand].rang || b.min - a.min || (a.id < b.id ? -1 : 1));
    const h = l.reduce((n, x) => n + x.min, 0) / 60, nr = an[0] === "g" ? Number(an.slice(1)) : null, art = artVon(l[0].id);
    punkte.push({ id: `dinge.${an}`, an, titel: anzahl(l.length, ART[art].eins, ART[art].viele), text: `${nr ? WORT[nr] || "offen" : l[0].zustand === "rot" ? "blockiert" : "zu klären"} · ${std(h)}`, zustand: l[0].zustand === "rot" ? "rot" : "offen", stunden: h, ziel: l[0].id });
  }
  const linien = [], a = wahl && graph.dinge.has(wahl) ? anleuchten(graph, wahl) : null;
  if (a) {
    const g = a.glieder.map((x) => `g${x.nr}`);
    for (let i = 1; i < g.length; i += 1) linien.push({ von: g[i - 1], nach: g[i], art: "licht", text: txt(a.name) });
    const haupt = (a.glieder.find((x) => x.nr === 2) || a.glieder[0] || {}).nr;
    if (haupt) for (const b of a.bedingungen) linien.push({ von: `bed.${b.key}`, nach: `g${haupt}`, art: "licht", text: `${b.label}: ${b.text}`, gestrichelt: b.zustand === "unbekannt" });
  }
  return { punkte, linien };
}
