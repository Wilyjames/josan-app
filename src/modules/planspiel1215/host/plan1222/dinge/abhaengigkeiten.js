// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LA VUE « ABHÄNGIGKEITEN » (concept §11) : qui dépend de quoi, et ce que deux endroits se disputent.
//  PUR. Deux questions :
//   ① abhaengigkeitenVon(graph, id) : si CET objet manque, qu'est-ce qui tombe (Schichten, heures une seule fois, projets) ?
//   ② geteiltSicht(graph)          : les ressources demandées à plusieurs endroits, les conflits d'abord.
//  Aucune simulation ici : c'est la portée de l'objet dans le plan réel. La suite (« Und wenn? ») est à la fenêtre SIM-KERN.
// ============================================================
import { ART, ARTEN, ZUSTAND, liste, cmp, minuten, std, tagText, anzahl, txt } from "./_form.js";
import { nachbarnVon, schichtenVon, artVonDing } from "./graph.js";

export function abhaengigkeitenVon(graph, id) {
  const d = graph.dinge.get(id);
  if (!d) return null;
  const sch = schichtenVon(graph, id).map((x) => graph.dinge.get(x));
  sch.sort((a, b) => cmp(a.roh.datum, b.roh.datum) || (a.roh.von || 0) - (b.roh.von || 0) || cmp(a.id, b.id));
  const min = sch.reduce((n, s) => n + minuten(s.stunden), 0);
  const jeProjekt = new Map();
  for (const s of sch) for (const p of nachbarnVon(graph, s.id, "projekt")) jeProjekt.set(p, (jeProjekt.get(p) || 0) + minuten(s.stunden));
  const ohne = sch.filter((s) => !nachbarnVon(graph, s.id, "projekt").length).reduce((n, s) => n + minuten(s.stunden), 0);
  // ce dont l'objet a besoin, rangé par sorte (pour une Schicht : personnes, véhicule, logement, matériel, LN, LV)
  const braucht = ARTEN.map((a) => ({ art: a, label: ART[a].viele, eintraege: nachbarnVon(graph, id).filter((x) => artVonDing(graph, x) === a).map((x) => { const y = graph.dinge.get(x); return { id: x, name: y.name, zustand: y.zustand, wort: ZUSTAND[y.zustand].wort }; }) })).filter((g) => g.eintraege.length && !(g.art === "schicht"));
  const traegt = d.art !== "schicht";
  return {
    id, art: d.art, name: d.name, zustand: d.zustand, braucht,
    schichten: sch.map((s) => ({ id: s.id, name: `${txt(s.roh.baustelle)} · ${tagText(s.roh.datum)}`, zeit: s.roh.zeit || null, stunden: s.stunden, zustand: s.zustand })),
    stunden: min / 60, projekte: [...jeProjekt].map(([p, m]) => ({ id: p, name: graph.dinge.get(p).name, stunden: m / 60 })).sort((a, b) => b.stunden - a.stunden || cmp(a.id, b.id)), ohneProjektStunden: ohne / 60,
    text: !sch.length ? `${d.name}: diese Woche hängt keine Schicht daran.` : traegt ? `An ${d.name} hängen ${anzahl(sch.length, "Schicht", "Schichten")} mit ${std(min / 60)}` : `Diese Schicht trägt ${std(min / 60)}`,
    geteilt: graph.geteilt.filter((k) => k.ding === id || (d.art === "schicht" && k.schichten.includes(id) && k.konflikt)),
  };
}

/** Les Schichten d'un conflit sur un axe de temps commun : { von, bis, balken [{ id, name, links, breite (0..1), zeit }] } | null. */
export function zeitleiste(graph, k) {
  const l = k.schichten.map((id) => graph.dinge.get(id)).filter((d) => Number.isFinite(d.roh.von) && Number.isFinite(d.roh.bis));
  if (l.length < 2) return null;
  const paar = k.paare.length ? new Set(k.paare[0]) : null, sch = (paar ? l.filter((d) => paar.has(d.id)) : l).sort((a, b) => a.roh.von - b.roh.von || cmp(a.id, b.id)).slice(0, 6);
  const von = Math.min(...sch.map((d) => d.roh.von)), bis = Math.max(...sch.map((d) => d.roh.bis)), r = (x) => Math.round((x / (bis - von)) * 1000) / 1000;
  return { balken: sch.map((d) => ({ id: d.id, name: txt(d.roh.baustelle), wann: tagText(d.roh.datum), zeit: d.roh.zeit || "", links: r(d.roh.von - von), breite: r(d.roh.bis - d.roh.von) })), mehr: l.length - sch.length };
}

/** Toutes les ressources partagées, par sorte ; `konflikte` : ce qu'il faut trancher, trié par heures touchées. */
export function geteiltSicht(graph) {
  const zeile = (k) => ({ ...k, orte: [...new Set(k.schichten.map((s) => txt(graph.dinge.get(s).roh.baustelle)))], schichtNamen: k.schichten.map((s) => ({ id: s, name: graph.dinge.get(s).name, zustand: graph.dinge.get(s).zustand })) });
  const alle = graph.geteilt.map(zeile), konflikte = alle.filter((k) => k.konflikt);
  const beruehrt = new Set(konflikte.flatMap((k) => k.schichten));
  const min = [...beruehrt].reduce((n, s) => n + minuten(graph.dinge.get(s).stunden), 0);   // une Schicht touchée par deux conflits compte une fois
  const g = graph.welt.gelesen || {};
  return {
    konflikte, geteilt: alle.filter((k) => !k.konflikt), schichten: beruehrt.size, stunden: min / 60,
    jeArt: ["person", "fahrzeug", "unterkunft", "material"].map((a) => ({ art: a, label: ART[a].viele, konflikte: konflikte.filter((k) => k.art === a).length, geteilt: alle.filter((k) => k.art === a && !k.konflikt).length })),
    nichtGelesen: [["fahrzeuge", "Fahrzeuge"], ["unterkuenfte", "Unterkünfte"], ["material", "Material"]].filter(([k]) => g[k] === false).map(([, n]) => n),
    text: konflikte.length ? `${anzahl(konflikte.length, "Ding ist", "Dinge sind")} doppelt verlangt oder zu knapp: ${anzahl(beruehrt.size, "Schicht", "Schichten")}, ${std(min / 60)}` : liste(graph.welt.schichten).length ? "Nichts ist doppelt verlangt, nichts ist zu knapp." : "Keine Schicht in dieser Woche.",
  };
}
