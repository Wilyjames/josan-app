// ============================================================
//  PLANSPIEL 1222 · ville-chiffres — « WARUM? » : le chemin d'une Schicht, du contrat au bilan (concept V2 5.2), et ses liens datés (5.3). PUR.
//  Les objets et leurs voisins viennent du graphe de la ville (dinge/graph.js), les étapes de l'état commun (stunde/). La forme d'un lien
//  (début, fin, source, lecture, vérification, visibilité, obligation) est celle du V2 : v2/dossier/beziehung.js. Ce qui n'est pas lu est
//  dit « nicht gelesen ». Aucun nom de personne : un compte seulement.
// ============================================================
import { beziehung } from "../../../../v2/dossier/beziehung.js";
import { nachbarnVon } from "../dinge/graph.js";
import { BEDINGUNGEN, minuten } from "../stunde/_vertrag.js";
import { schichtZeit, minuteVon } from "./zeit.js";
import { schichtFrist } from "./frist.js";
import { Q } from "./quellen.js";
import { FEHLT } from "./distinkt.js";

const l = (x) => (Array.isArray(x) ? x : []);
const BED_DING = { fahrzeug: "faehrt", unterkunft: "wohnt", material: "braucht" };
const PRUEF = { ok: "geprueft", ohne: "geprueft", rot: "geprueft", offen: "offen", unbekannt: "unbekannt" };
const STUFE = { ja: "ok", nein: "rot", offen: "offen" };

/** L'objet « Schicht » du graphe (tout le Kasten du jour) qui contient cet Einsatz de l'état commun. */
export function dingVon(graph, id) {
  if (!graph) return null;
  for (const d of graph.dinge.values()) if (d.art === "schicht" && l(d.roh.einsaetze).some((e) => e.id === id || (e.zelle && `${e.zelle.weekTag}_${e.zelle.block}_${e.zelle.tag}_${e.zelle.pi}` === id))) return d;
  return null;
}
/** Le premier Einsatz de l'état commun dans une Schicht du graphe (pour y entrer). */
export const einsatzVon = (M, graph, d) => M.stand.schichten.find((s) => dingVon(graph, s.id) === d) || null;

/** @returns null (Schicht plus là) | { art, s, stamm[], braucht[], ersatz, danach[], bilanz{geprueft,offen,unbekannt,rot} } ; nœud = { key, titel, text, zustand, ding?, bz } */
export function warumSchicht(M, graph, id) {
  const s = M.stand.schichten.find((x) => x.id === id); if (!s) return null;
  const z = schichtZeit(s), d = dingVon(graph, id), P = M.stand.projekte.find((p) => p.id === s.projekt), G = M.stand.glieder, um = (name) => { const q = M.quellen.find((x) => x.name === name); return q ? q.um : null; };
  const segment = z ? { von: z.beginn, bis: z.ende } : null, gelesen = minuteVon(M.stand.gelesenAm);
  const bz = (nach, typ, quelle, zustand, extra = {}) => { const seg = extra.segment || segment; if (!seg) return null;
    try { return beziehung({ von: { art: "schicht", id }, nach, typ, segment: seg, quelle, gelesenAm: extra.um === undefined ? gelesen : extra.um, pruefung: PRUEF[zustand], bindung: extra.bindung || "pflicht", gruppe: extra.gruppe || null, sichtbarkeit: extra.sicht || "fachbereich" }); } catch { return null; } };
  const n = (key, titel, text, zustand, quelle, nach, typ, extra = {}) => ({ key, titel, text, zustand, ...(extra.dinge ? { dinge: extra.dinge } : {}), bz: bz(nach, typ, quelle, zustand, extra) });
  const vertrag = G[0].messung.sollHerkunft, eins = d ? l(d.roh.einsaetze).length : null;
  const stamm = [
    n("vertrag", "Vertrag und Los", P ? `${P.name}${vertrag ? ` · Soll: ${vertrag.text}` : " · kein Soll aus dem Vertrag gelesen"}` : "kein Projekt zugeordnet", P ? (vertrag && vertrag.key === "vertrag" ? "ok" : "offen") : "unbekannt", P ? "Projekte" : Q.plan, { art: "projekt", id: s.projekt || "ohne" }, "vertrag"),
    n("bedarf", "Bedarf mit Datum", s.funktion || "Funktion fehlt", s.funktion ? "ok" : "unbekannt", Q.plan, { art: "bedarf", id }, "bedarf"),
    n("zusage", "Zusage auf der Baustelle", `${s.baustelle || "Baustelle fehlt"}${eins ? ` · ${eins} ${eins === 1 ? "Einsatz" : "Einsätze"} in dieser Schicht` : ""}`, s.besetzt ? "ok" : "rot", Q.plan, { art: "baustelle", id: s.baustelle || "ohne" }, "zusage"),
  ];
  const nr = (k) => (s.stufen[k] != null ? STUFE[s.stufen[k]] : null), rein = M.stand.fenster.vorschau;
  const braucht = [
    n("besetzung", "Funktion besetzt", s.besetzt ? "besetzt" : "Es fehlt jemand", s.besetzt ? "ok" : "rot", Q.plan, { art: "stufe", id: "2" }, "besetzung"),
    n("bestaetigung", "Einsatz bestätigt", { ok: "bestätigt", rot: "nicht bestätigt", offen: "Antwort steht aus" }[nr(3)] || "nicht gelesen", nr(3) || "unbekannt", Q.best, { art: "stufe", id: "3" }, "bestaetigung", { um: um(Q.best) }),
    ...BEDINGUNGEN.map((b) => {
      const w = s.bedingungen[b.key], x = d && d.roh.bedingungen ? d.roh.bedingungen[b.key] : null, dinge = d && BED_DING[b.key] ? nachbarnVon(graph, d.id, BED_DING[b.key]).map((i) => graph.dinge.get(i)).map((y) => ({ id: y.id, name: y.name, zustand: y.zustand })) : [];
      const zustand = w === "blockiert" ? "rot" : x && x.zustand !== "unbekannt" ? x.zustand : w === "frei" ? "ok" : "unbekannt";
      const ausPruefung = w !== "blockiert" && !!x && x.zustand !== "unbekannt" && x.text !== "kein offener Fall";   // jugé contre les véhicules, lits et pièces réels, pas par la file des cas
      const text = w === "blockiert" ? FEHLT[b.key] : x && x.zustand !== "unbekannt" && x.text ? x.text : zustand === "ok" ? "kein offener Fall" : "nicht gelesen";
      return n(b.key, b.label, text, zustand, ausPruefung ? "Prüfung der Woche" : Q.faelle, { art: "bedingung", id: b.key }, "bedingung", { um: ausPruefung ? minuteVon(graph.welt.gelesenAm) : um(Q.faelle), dinge, ...(b.key === "unterkunft" && z ? { segment: { von: z.beginn, bis: null } } : {}) });
    }),
  ];
  // Les alternatives réelles : ceux que le moteur du personnel juge possibles pour les postes de cette Schicht. Comptés, jamais nommés.
  const posten = d ? l(d.roh.posten).filter((p) => !p.person) : [], kand = new Set(posten.flatMap((p) => l(p.kandidaten).filter((k) => k.art === "sofort").map((k) => k.person)));
  const ersatz = !posten.length ? null : { ...n("ersatz", "Ersatz möglich", posten.every((p) => !Array.isArray(p.kandidaten)) ? "nicht gelesen" : `${kand.size} ${kand.size === 1 ? "Person" : "Personen"} sofort möglich, eine davon genügt`, posten.every((p) => !Array.isArray(p.kandidaten)) ? "unbekannt" : kand.size ? "ok" : "rot", Q.plan, { art: "ersatz", id }, "ersatz", { bindung: "alternativ", gruppe: `ersatz-${id}` }) };
  const danachSeg = z ? { von: z.ende, bis: null } : null, spaeter = z && z.ende > M.jetzt;
  const danach = [[4, "Durchführung festgestellt", Q.durch, { ok: "durchgeführt", rot: "nicht durchgeführt", offen: "noch keine Antwort" }], [5, "Leistungsnachweis", Q.ln, { ok: "liegt vor", rot: "fehlt endgültig", offen: "noch nicht da" }], [6, "Stunden freigegeben", Q.ist, { ok: "freigegeben", rot: "nicht freigegeben", offen: "noch nicht freigegeben" }], [7, "Menge in der Bilanz", Q.lv, { ok: "in der Bilanz", rot: "nicht in der Bilanz", offen: "noch nicht gebucht" }]].map(([k, titel, quelle, wort]) => {
    const f = k <= 5 ? schichtFrist(s, k, M.jetzt) : null, w = nr(k), da = w || (spaeter ? "offen" : "unbekannt");
    return { ...n(`g${k}`, titel, spaeter && !w ? "kommt nach der Schicht" : w ? wort[w] : k >= 6 ? "wird nicht je Schicht gelesen" : "nicht gelesen", da, quelle, { art: "stufe", id: String(k) }, "folge", { segment: danachSeg, um: um(quelle), sicht: k === 6 ? "lohn" : "fachbereich" }), frist: f && w !== "ja" && da !== "ok" ? f : null };
  });
  const alle = [...stamm, ...braucht, ...danach], zahl = (w) => alle.filter((x) => w.includes(x.zustand)).length;
  return { art: "schicht", s, ding: d, stamm, braucht, ersatz, danach, naechste: d ? naechsteMitDemselben(graph, d) : null, ungelesenGraph: !graph, vorschau: rein, zaehler: { geprueft: zahl(["ok", "ohne"]), rot: zahl(["rot"]), offen: zahl(["offen"]), unbekannt: zahl(["unbekannt"]) } };
}

/** « Vacation suivante · Réserve partagée » : les Schichten suivantes qui attendent le même véhicule, logement ou matériel. Chaque Schicht une fois, tous ses chemins gardés. */
function naechsteMitDemselben(graph, d) {
  const je = new Map(), ende = d.roh.bis;
  for (const art of ["faehrt", "wohnt", "braucht"]) for (const r of nachbarnVon(graph, d.id, art)) for (const i of nachbarnVon(graph, r, art)) {
    const x = graph.dinge.get(i); if (x === d || x.art !== "schicht" || !(x.roh.von != null && ende != null && x.roh.von >= ende)) continue;
    if (!je.has(i)) je.set(i, { ding: x, wege: [] }); je.get(i).wege.push(graph.dinge.get(r).name);
  }
  return [...je.values()].sort((a, b) => a.ding.roh.von - b.ding.roh.von).slice(0, 3);
}

/** Un véhicule (un logement, un matériel) → toutes les Schichten de la semaine qui en dépendent, leurs heures une seule fois, et les conflits. */
export function warumDing(M, graph, id) {
  const d = graph ? graph.dinge.get(id) : null; if (!d) return null;
  const art = { fahrzeug: "faehrt", unterkunft: "wohnt", material: "braucht" }[d.art];
  const fahrten = nachbarnVon(graph, id, art).map((i) => graph.dinge.get(i)).filter((x) => x.art === "schicht").sort((a, b) => (a.roh.von ?? 0) - (b.roh.von ?? 0) || a.name.localeCompare(b.name, "de"))
    .map((x) => ({ ding: x, minuten: x.stunden == null ? null : minuten(x.stunden), einsatz: (einsatzVon(M, graph, x) || {}).id || null, konflikt: graph.geteilt.some((k) => k.konflikt && k.ding === id && k.schichten.includes(x.id)), vorbei: x.roh.bis != null && x.roh.bis <= M.jetzt }));
  const vor = fahrten.filter((x) => !x.vorbei), konflikt = graph.geteilt.filter((k) => k.ding === id && k.konflikt).map((k) => k.text);
  return { art: d.art, ding: d, fahrten, vor: { anzahl: vor.length, minuten: vor.reduce((n, x) => n + (x.minuten || 0), 0), ohneStunden: vor.filter((x) => x.minuten == null).length }, konflikt };
}

/** Le parcours : on n'entre jamais deux fois dans le même objet, on y revient (aucune boucle). */
export function weiter(pfad, ziel) { const i = pfad.findIndex((x) => x.art === ziel.art && x.id === ziel.id); return i >= 0 ? pfad.slice(0, i + 1) : [...pfad, ziel]; }
