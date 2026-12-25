// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LA CARTE DES OBJETS : quoi montrer à chaque zoom (concept §4 : « on ne change pas d'écran, on
//  zoome »). PUR : une grille Projekte (ou Baustellen) × Tage ; chaque case = un nombre borné de Kacheln, quel que soit le nombre
//  de Schichten (≤ 12 lignes × 7 jours au zoom Unternehmen, ≤ 4 Kacheln par case au zoom Projekt). Rien n'est caché en silence :
//  ce qui ne tient pas est compté (« weitere »).
//  → { zoom, titel, tage [{ iso, text, kurz, heute }], zeilen [{ id, name, zustand, stunden, zaehler, zellen [{ iso, kacheln[], mehr }] }], weitere, summe }
//  Kachel = { id, ids[], art, zustand, zahl, zaehler, stunden, text, konflikt, licht (true | false | null) }
// ============================================================
import { ART, ZUSTAND, liste, cmp, did, minuten, std, tagPlus, tagText, wochentag, datum, schlechtester, anzahl, txt } from "./_form.js";
import { dingeDerArt, nachbarnVon, zaehlen, einsatzZahl } from "./graph.js";

export const MAX_ZEILEN = 12, MAX_KACHELN = 4;
const OHNE = "projekt:";   // les Schichten sans projet : une ligne à elles, jamais perdues
const std0 = (l) => einsatzZahl(l.map((s) => s.roh)).stunden;
const rang = (z) => ZUSTAND[z].rang;
const schwere = (d) => d.reduce((n, x) => n + (x.zustand === "rot" ? 1e6 : x.zustand === "offen" ? 1e3 : 1), 0);

export function wochenTage(w) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(txt(w.von))) return [];
  return Array.from({ length: 7 }, (_, i) => { const iso = tagPlus(w.von, i); return { iso, kurz: wochentag(iso), text: tagText(iso), tag: datum(iso), heute: iso === w.heute }; });
}

/** `licht` : l'ensemble des objets allumés (anleuchten) ; null = rien n'est choisi, tout est également visible. */
export function kartenModell(graph, { zoom = "unternehmen", projekt = null, baustellen = null, licht = null, maxZeilen = MAX_ZEILEN, maxKacheln = MAX_KACHELN } = {}) {
  const w = graph.welt, tage = wochenTage(w), inWoche = new Set(tage.map((t) => t.iso));
  const imKonflikt = new Set(graph.geteilt.filter((k) => k.konflikt).flatMap((k) => k.schichten));
  let sch = dingeDerArt(graph, "schicht").filter((s) => inWoche.has(s.roh.datum));
  if (baustellen) { const nur = new Set(baustellen); sch = sch.filter((s) => nur.has(txt(s.roh.baustelle))); }   // la fiche d'UNE Baustelle
  const amProjekt = (zoom === "projekt" && projekt != null) || !!baustellen;
  if (amProjekt && !baustellen) sch = sch.filter((s) => (s.roh.projekt != null && graph.dinge.has(did("projekt", s.roh.projekt)) ? did("projekt", s.roh.projekt) : OHNE) === projekt);
  const zeileVon = (s) => (amProjekt ? did("baustelle", txt(s.roh.baustelle) || "Baustelle ohne Namen") : s.roh.projekt != null && graph.dinge.has(did("projekt", s.roh.projekt)) ? did("projekt", s.roh.projekt) : OHNE);
  const je = new Map();
  for (const s of sch) { const k = zeileVon(s); if (!je.has(k)) je.set(k, []); je.get(k).push(s); }

  const ernst = new Map([...je].map(([id, l]) => [id, schwere(l)]));
  const hell = (ids) => (licht ? ids.some((x) => licht.has(x)) : null);
  const kachel = (l) => ({
    id: l.length === 1 ? l[0].id : null, ids: l.map((s) => s.id), art: "schicht", zustand: schlechtester(l.map((s) => s.zustand)), zahl: l.length, zaehler: zaehlen(l),
    stunden: std0(l), konflikt: l.some((s) => imKonflikt.has(s.id)), licht: hell(l.map((s) => s.id)),
    zeit: l.length === 1 ? l[0].roh.zeit || null : null,
    text: l.length === 1 ? `${l[0].name}: ${ZUSTAND[l[0].zustand].wort}` : `${anzahl(l.length, "Schicht", "Schichten")}: ${["rot", "offen", "unbekannt", "ok"].map((z) => [z, l.filter((s) => s.zustand === z).length]).filter(([, n]) => n).map(([z, n]) => `${n} ${ZUSTAND[z].wort}`).join(", ")}`,
  });
  const zeilen = [...je].map(([id, l]) => {
    const d = graph.dinge.get(id);
    const zellen = tage.map((t) => {
      const h = l.filter((s) => s.roh.datum === t.iso).sort((a, b) => rang(b.zustand) - rang(a.zustand) || (a.roh.von || 0) - (b.roh.von || 0) || cmp(a.id, b.id));
      if (!h.length) return { iso: t.iso, kacheln: [], mehr: 0 };
      if (!amProjekt) return { iso: t.iso, kacheln: [kachel(h)], mehr: 0 };
      // les plus graves restent visibles une à une ; le reste est une seule Kachel comptée
      const passt = h.length <= maxKacheln, einzeln = passt ? h : h.slice(0, maxKacheln - 1), rest = passt ? [] : h.slice(maxKacheln - 1);
      return { iso: t.iso, kacheln: [...einzeln.map((s) => kachel([s])), ...(rest.length ? [kachel(rest)] : [])], mehr: rest.length };
    });
    return { id, name: d ? d.name : "Ohne Projekt", art: d ? d.art : "projekt", zustand: schlechtester(l.map((s) => s.zustand)), zaehler: zaehlen(l), schichten: l.length, stunden: std0(l), einsaetze: einsatzZahl(l.map((s) => s.roh)).einsaetze, zellen, licht: licht ? licht.has(id) || hell(l.map((s) => s.id)) : null };
  }).sort((a, b) => ernst.get(b.id) - ernst.get(a.id) || b.stunden - a.stunden || cmp(a.name, b.name));
  // une ligne allumée n'est jamais cachée par la limite
  const oben = zeilen.slice(0, maxZeilen), unten = zeilen.slice(maxZeilen), gerettet = licht ? unten.filter((z) => z.licht).slice(0, 4) : [];
  const versteckt = unten.filter((z) => !gerettet.includes(z));
  const z = einsatzZahl(sch.map((s) => s.roh));
  return {
    zoom: amProjekt ? "projekt" : "unternehmen", titel: baustellen ? baustellen[0] || "Baustelle" : amProjekt ? (graph.dinge.get(projekt) ? graph.dinge.get(projekt).name : "Ohne Projekt") : "Alle Projekte",
    tage, zeilen: [...oben, ...gerettet],
    weitere: versteckt.length ? { zeilen: versteckt.length, schichten: versteckt.reduce((n, z) => n + z.schichten, 0), stunden: versteckt.reduce((n, z) => n + minuten(z.stunden), 0) / 60, liste: versteckt.map((z) => ({ id: z.id, name: z.name, zustand: z.zustand, schichten: z.schichten })) } : null,
    summe: { schichten: sch.length, stunden: z.stunden, einsaetze: z.einsaetze, ausfall: z.ausfall, zaehler: zaehlen(sch), text: sch.length ? `${anzahl(sch.length, "Schicht", "Schichten")} mit ${anzahl(z.einsaetze, "Einsatz", "Einsätzen")} · ${std(z.stunden)}${z.ausfall ? ` · dazu ${anzahl(z.ausfall, "Einsatz fällt aus", "Einsätze fallen aus")} (${std(z.ausfallStunden)})` : ""}` : "Keine Schicht in dieser Woche" },
    ausserhalb: dingeDerArt(graph, "schicht").length - dingeDerArt(graph, "schicht").filter((s) => inWoche.has(s.roh.datum)).length,
  };
}

/** Le bandeau des sortes d'objets : combien, dans quel état, lus ou non. Sert de légende ET de porte vers chaque objet. */
export function artenLeiste(graph, { licht = null } = {}) {
  const g = graph.welt.gelesen || {};
  const quelle = { projekt: "projekte", lv: "lv", fahrzeug: "fahrzeuge", unterkunft: "unterkuenfte", material: "material", nachweis: "nachweise", ln: "ln" };
  const je = new Map(Object.keys(ART).map((a) => [a, []]));
  for (const d of graph.dinge.values()) if (!d.roh.nurOrt && !d.roh.ohneProjekt) je.get(d.art).push(d);   // une Baustelle sans projet n'est pas un projet
  return [...je].map(([a, l]) => {
    const ohneRecht = liste(graph.welt.ohneRecht).includes(a), gelesen = !ohneRecht && (!quelle[a] || g[quelle[a]] !== false);
    return { art: a, ohneRecht, label: ART[a].viele, pfad: ART[a].pfad, gelesen, zahl: gelesen ? l.length : null, zaehler: zaehlen(l), zustand: gelesen ? schlechtester(l.map((d) => d.zustand)) : "unbekannt", licht: licht ? l.some((d) => licht.has(d.id)) : null };
  });
}

/** Les objets d'une sorte, les plus graves d'abord ; `max` borne la liste, `mehr` dit le reste. */
export function artListe(graph, art, { max = 40, suche = "" } = {}) {
  const q = txt(suche).toLowerCase();
  const l = dingeDerArt(graph, art).filter((d) => !d.roh.nurOrt && !d.roh.ohneProjekt && (!q || String(d.name || "").toLowerCase().includes(q)))
    .map((d) => ({ id: d.id, name: d.name, zustand: d.zustand, wort: ZUSTAND[d.zustand].wort, grund: d.gruende.length ? d.gruende[0].text : null, schichten: d.art === "schicht" ? 1 : nachbarnVon(graph, d.id).filter((x) => x.startsWith("schicht:")).length }))
    .sort((a, b) => rang(b.zustand) - rang(a.zustand) || b.schichten - a.schichten || a.name.localeCompare(b.name, "de") || cmp(a.id, b.id));
  return { art, label: ART[art] ? ART[art].viele : "", eintraege: l.slice(0, max), mehr: Math.max(0, l.length - max), gesamt: l.length };
}

/** Toucher un maillon (« g3 ») ou une condition (« bed.fahrzeug ») : les Schichten arrêtées ou en attente là, et leurs objets directs. */
export function lichtAmOrt(graph, ort) {
  const o = txt(ort), g = /^g([1-7])$/.exec(o), b = /^bed\.(\w+)$/.exec(o);
  if (!g && !b) return null;
  const hier = (x) => (g ? x.glied === Number(g[1]) : x.bedingung === b[1]);
  const s = new Set();
  for (const d of graph.dinge.values()) if (d.gruende.some(hier)) { s.add(d.id); for (const n of nachbarnVon(graph, d.id)) if (d.art === "ln" ? n.startsWith("schicht:") : n.startsWith("projekt:")) s.add(n); }
  return s.size ? s : null;
}
export const lichtMenge = (an) => (an ? new Set([an.id, ...liste(an.dinge), ...liste(an.schichten)]) : null);
