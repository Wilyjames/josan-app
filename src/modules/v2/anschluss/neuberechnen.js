// ============================================================
//  V2 · ANSCHLUSS (plan 1217, V2-RACCORD) · neuberechnen.js — QUAND RECALCULER ET QUAND DEMANDER UN NOUVEL ACCORD (concept 16.8, 16.4).
//  Entre deux lectures réelles (`anschlussLesen`), ce module dit :
//   ① s'il faut recalculer du tout (16.4 : même version des sources, même horizon → on réutilise le calcul) ;
//   ② CE QUI a changé, objet par objet, rangé dans la ligne du tableau 16.8 qui s'applique :
//        zeit_quali  — horaire ou qualification (Wochenplan, personnes, permis)     → refaire l'affectation du groupe ;
//        bestand     — lit annulé, stock réduit, véhicule retiré                     → rétablir les manques, recalculer l'exposition ;
//        befund      — correction d'un constat ou d'un LN (donnée par l'appelant)    → révision datée, constat d'origine gardé ;
//        recht       — droit, mandat, suppléance, catalogue                          → revérifier les droits, suspendre les gestes ;
//        bezeichnung — simple libellé                                                → preuves et accords maintenus ;
//   ③ l'INVALIDATION MINIMALE : les engagements touchés, leurs enchaînements voisins (même personne à moins du repos
//      légal), et les sites en concurrence (même créneau, même fonction) ; tout le reste est « stabil » ;
//   ④ l'ACCORD : la décision en cours (dossier T-A) est relue par `vorAnwendung` (ausfuehrung/vorpruefung.js, T-A) avec
//      les changements détectés ici — une opération touchée tombe (« neue Freigabe »), un libellé seul la garde,
//      une source non relue bloque (« Erst neu lesen »).
//  Rien n'est écrit, rien n'est annulé : une opération déjà confirmée reste (T-A `behalten`). PUR.
// ============================================================
import { vorAnwendung } from "../ausfuehrung/vorpruefung.js";
import { ueberlappt, tagVon } from "../kern/zeit.js"; import { fnv64 } from "../kern/verdikt.js";
import { fingerabdruck, stabilesJson } from "./fingerabdruck.js";
import { varianteNeuBerechnen } from "../zeit/zeitachse.js";   // lot 5 (concept:v2_variante_neu_1220) : le moteur 13.6, appelé par varianteNachReprise
import { schalterAn } from "../../../lib/schalterKarte.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (x) => (Array.isArray(x) ? x : []);
const fp = (x) => fingerabdruck(x == null ? {} : x);

/** Le tableau 16.8, ligne par ligne (textes d'écran en allemand). */
export const ZEILEN_168 = Object.freeze({
  zeit_quali: { aenderung: "Uhrzeit oder Qualifikation geändert", invalidierung: "Betroffene Posten, benachbarte Schichten, Besatzungen und konkurrierende Baustellen", entscheidung: "Gruppe neu zuteilen. Freigabe neu prüfen, wenn sich die Folgen ändern." },
  bestand: { aenderung: "Bett storniert, Bestand reduziert oder Fahrzeug weg", invalidierung: "Alle Verbräuche, die an dieser Reservierung oder diesem Artikel an denselben Tagen hängen", entscheidung: "Fehlstellen wiederherstellen und Exposition neu rechnen. Unabhängige Reservierungen bleiben." },
  befund: { aenderung: "Befund oder LN korrigiert", invalidierung: "Messungen des Postens, Leistungszeitraum, Ergebnis des Dossiers und Vergleiche", entscheidung: "Datierte Revision veröffentlichen. Der Befund zum Entscheidungszeitpunkt bleibt erhalten." },
  recht: { aenderung: "Recht, Mandat oder Vertretung geändert", invalidierung: "Noch nicht gestartete Gesten und das Lesen des Dossiers", entscheidung: "Rechte neu prüfen, betroffene Gesten aussetzen, bei Bedarf neu zuweisen." },
  bezeichnung: { aenderung: "Nur die Bezeichnung geändert", invalidierung: "Anzeige und Suche des Dossiers", entscheidung: "Belege und Freigaben bleiben, Identität, Entscheidung und Wirkung sind unverändert." },
});
// fix:v2_neubewerten_einheit_1220 (compte 3, 20.12, concept 16.8) — LA règle de décision, UNE fois : jusqu'ici le `switch` de
// zeit/vertraege.js#neuBewerten la portait seul, et ce tableau-ci n'en avait que les textes. Clé AUS (absente, ≠ « an ») :
// personne ne lit ce tableau, rien ne change. AN : les deux entrées 16.8 du module zeit (un changement, deux lectures) en tirent
// la même `entscheidung` (« neu_rechnen » | « neue_zustimmung » | « beibehalten »), la plus forte des lignes touchées.
export const V2_NEUBEWERTEN_EINHEIT_SCHALTER = "fix:v2_neubewerten_einheit_1220";
export const neubewertenEinheitAn = () => { try { return schalterAn(V2_NEUBEWERTEN_EINHEIT_SCHALTER) === true; } catch { return false; } };
export const ENTSCHEIDUNG_168 = Object.freeze({
  zeit_quali: Object.freeze({ standard: "neu_rechnen", folgen: "neue_zustimmung" }), bestand: Object.freeze({ standard: "neu_rechnen" }),
  befund: Object.freeze({ standard: "neu_rechnen" }), recht: Object.freeze({ standard: "neue_zustimmung" }), bezeichnung: Object.freeze({ standard: "beibehalten" }),
});
const RANG_168 = ["beibehalten", "neu_rechnen", "neue_zustimmung"];
/** Les lignes 16.8 touchées → une décision (la plus forte) ; `folgenGeaendert` : les conséquences de l'accord ont changé. */
export function entscheidung168(zeilen = [], { folgenGeaendert = false } = {}) {
  let e = "beibehalten";
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const r = ENTSCHEIDUNG_168[z];
    if (!r) continue;
    const d = folgenGeaendert && r.folgen ? r.folgen : r.standard;
    if (RANG_168.indexOf(d) > RANG_168.indexOf(e)) e = d;
  }
  return e;
}
const ZEILE_VON_ART = { datum: "zeit_quali", person: "zeit_quali", menge: "zeit_quali", verfuegbarkeit: "bestand", recht: "recht", bezeichnung: "bezeichnung", befund: "befund", preis: "recht", rueckfall: "zeit_quali" };

/** ① Faut-il recalculer ? Même horizon et mêmes versions → non (le calcul de la même version est réutilisé). */
export function neuRechnenNoetig(basisAlt, basisNeu) {
  if (!basisAlt || !basisNeu) return { noetig: true, geaendert: [], grund: "keine frühere Lesung" };
  const va = basisAlt.versionen || {}, vn = basisNeu.versionen || {};
  const geaendert = [...new Set([...Object.keys(va), ...Object.keys(vn)])].filter((k) => (va[k] ?? null) !== (vn[k] ?? null)).sort();
  const zeitraum = txt(basisAlt.von) !== txt(basisNeu.von) || txt(basisAlt.bis) !== txt(basisNeu.bis);
  return { noetig: zeitraum || geaendert.length > 0, geaendert, grund: zeitraum ? "Zeitraum geändert" : geaendert.length ? `Neue Version: ${geaendert.join(", ")}` : null };
}

/** L'identifiant d'un calcul : la base exacte qu'il a lue (16.4 « chaque résultat porte … la version de sa base »). */
export const rechnungsId = (basis) => `rechnung-${fnv64(stabilesJson(basis || {}))}`;

/** Un résultat tardif d'une base plus ancienne est ignoré (16.4). */
export const ergebnisGilt = (ergebnis, basisJetzt) => !!ergebnis && ergebnis.rechnungsId === rechnungsId(basisJetzt);

function nachId(l, key = "id") { const m = new Map(); for (const x of liste(l)) if (x && x[key] != null) m.set(String(x[key]), x); return m; }
function vergleichen(alt, neu, { objekt, quelle, wesentlich, anzeige, artWeg = "verfuegbarkeit", artNeu = "verfuegbarkeit", artAnders = "verfuegbarkeit" }) {
  const out = [];
  const a = alt || new Map(), n = neu || new Map();
  for (const [id, x] of a) {
    const y = n.get(id);
    if (!y) { out.push({ objekt: `${objekt}:${id}`, art: artWeg, quelle, was: "entfallen" }); continue; }
    if (fp(wesentlich(x)) !== fp(wesentlich(y))) out.push({ objekt: `${objekt}:${id}`, art: artAnders, quelle, was: "geändert" });
    else if (anzeige && fp(anzeige(x)) !== fp(anzeige(y))) out.push({ objekt: `${objekt}:${id}`, art: "bezeichnung", quelle, was: "Bezeichnung" });
  }
  for (const id of n.keys()) if (!a.has(id)) out.push({ objekt: `${objekt}:${id}`, art: artNeu, quelle, was: "neu" });
  return out;
}

/**
 * ② Les changements entre deux lectures (résultats d'`anschlussLesen`), objet par objet.
 * Une source qui n'est pas « gelesen » des deux côtés n'est pas comparée (on ne déduit rien d'une absence).
 * @param zusaetzlich changements connus de l'appelant (ex. { objekt: "ln:…", art: "befund", engagements: [...] })
 * @returns [{ objekt, art, quelle, was, zeile }]
 */
export function aenderungenErkennen(alt, neu, { zusaetzlich = [] } = {}) {
  const beide = (...q) => q.every((n) => alt && neu && alt.quellen && neu.quellen && alt.quellen[n] === "gelesen" && neu.quellen[n] === "gelesen");
  const out = [];
  if (beide("Wochenplan")) {
    const ea = nachId(alt.eingabe.bedarfe, "engagementId"), en = nachId(neu.eingabe.bedarfe, "engagementId");
    for (const [id, x] of ea) {
      const y = en.get(id);
      if (!y) out.push({ objekt: `engagement:${id}`, art: "datum", quelle: "Wochenplan", was: "entfallen" });
      else if (fp(x.segment) !== fp(y.segment)) out.push({ objekt: `engagement:${id}`, art: "datum", quelle: "Wochenplan", was: "Uhrzeit" });
      else if (fp([x.posten, x.teilbar === true]) !== fp([y.posten, y.teilbar === true])) out.push({ objekt: `engagement:${id}`, art: "menge", quelle: "Wochenplan", was: "Posten" });
      else if (txt(x.baustelle) !== txt(y.baustelle)) out.push({ objekt: `engagement:${id}`, art: "bezeichnung", quelle: "Wochenplan", was: "Bezeichnung" });
    }
    for (const id of en.keys()) if (!ea.has(id)) out.push({ objekt: `engagement:${id}`, art: "menge", quelle: "Wochenplan", was: "neu" });
    // la composition des équipes : qui tient quel poste
    const team = (e) => { const m = new Map(); for (const z of liste(e.eingabe.zuteilungen)) { const k = String(z.engagementId); m.set(k, [...(m.get(k) || []), `${z.ressourceId}|${z.rolle}`].sort()); } return m; };
    const ta = team(alt), tn = team(neu);
    for (const id of new Set([...ta.keys(), ...tn.keys()])) if (fp(ta.get(id) || []) !== fp(tn.get(id) || [])) out.push({ objekt: `engagement:${id}`, art: "person", quelle: "Wochenplan", was: "Besetzung" });
  }
  if (beide("Stammdaten")) {
    out.push(...vergleichen(nachId(alt.eingabe.ressourcen), nachId(neu.eingabe.ressourcen), {
      objekt: "person", quelle: "Personal", artWeg: "person", artNeu: "person", artAnders: "person",
      wesentlich: (r) => { const e = r.eigenschaften || {}; return { f: e.funktionen, s: e.sperren, n: e.nein, u: e.unsicher }; },
      anzeige: (r) => (r.eigenschaften || {}).anzeige,
    }));
  }
  if (beide("Fahrzeuge")) {
    out.push(...vergleichen(nachId(alt.welt.fahrzeug.fahrzeuge), nachId(neu.welt.fahrzeug.fahrzeuge), {
      objekt: "fahrzeug", quelle: "Fahrzeuge",
      wesentlich: (f) => { const e = f.eigenschaften || {}; return { st: e.status, sp: e.sperre, si: e.sitze, v: f.verfuegbar }; },
      anzeige: (f) => (f.eigenschaften || {}).kennzeichen,
    }));
    const bel = (a) => { const m = new Map(); for (const b of liste(a.welt.fahrzeug.belegt)) { const k = String(b.ressourceId); m.set(k, [...(m.get(k) || []), b]); } return m; };
    const ba = bel(alt), bn = bel(neu);
    for (const id of new Set([...ba.keys(), ...bn.keys()])) if (fp(ba.get(id) || []) !== fp(bn.get(id) || []) && !out.some((x) => x.objekt === `fahrzeug:${id}`)) out.push({ objekt: `fahrzeug:${id}`, art: "verfuegbarkeit", quelle: "Fahrzeug-Zuordnungen", was: "Zuordnung" });
  }
  if (beide("Unterkünfte")) {
    out.push(...vergleichen(nachId(alt.welt.betten.unterkuenfte), nachId(neu.welt.betten.unterkuenfte), {
      objekt: "haus", quelle: "Unterkünfte",
      wesentlich: (h) => ({ p: h.plaetze ?? h.betten, s: h.status, b: h.baustelle, bel: liste(h.belegungen).map((b) => ({ id: b.id, ma: b.maId, von: b.von, bis: b.bis, bett: b.bett })) }),
      anzeige: (h) => h.name,
    }));
  }
  if (beide("Material", "Material-Bewegungen")) {
    out.push(...vergleichen(nachId(alt.welt.material.artikel), nachId(neu.welt.material.artikel), {
      objekt: "artikel", quelle: "Material", artWeg: "verfuegbarkeit", artNeu: "menge", artAnders: "verfuegbarkeit",
      wesentlich: (x) => ({ l: x.imLager, j: x.jeBaustelle, d: x.defekt, b: x.bestand }), anzeige: (x) => x.name,
    }));
    const res = (a) => { const m = new Map(); for (const r of liste(a.welt.material.reservierungen)) { const k = String(r.artikelId); m.set(k, [...(m.get(k) || []), r]); } return m; };
    const ra = res(alt), rn = res(neu);
    for (const id of new Set([...ra.keys(), ...rn.keys()])) if (fp(ra.get(id) || []) !== fp(rn.get(id) || []) && !out.some((x) => x.objekt === `artikel:${id}`)) out.push({ objekt: `artikel:${id}`, art: "verfuegbarkeit", quelle: "Material-Bewegungen", was: "Reservierung" });
  }
  if (beide("Vertretungsplan") && fp(alt.welt.buero.plan) !== fp(neu.welt.buero.plan)) out.push({ objekt: "vertretungsplan", art: "recht", quelle: "Vertretungsplan", was: "Vertretung" });
  if (beide("Zwilling-Katalog")) {
    out.push(...vergleichen(nachId(alt.katalog.zeilen), nachId(neu.katalog.zeilen), {
      objekt: "katalog", quelle: "Zwilling-Katalog", artWeg: "recht", artNeu: "recht", artAnders: "recht",
      wesentlich: (z) => { const { titel, name, text, ...rest } = z || {}; return rest; }, anzeige: (z) => ({ t: z.titel, n: z.name, x: z.text }),
    }));
  }
  for (const z of liste(zusaetzlich)) if (z && txt(z.objekt) && txt(z.art)) out.push({ quelle: "Aufrufer", was: "gemeldet", ...z });
  return out.map((x) => ({ ...x, zeile: ZEILE_VON_ART[x.art] || "zeit_quali" }));
}

const segVon = (anschluss) => new Map(liste(anschluss && anschluss.eingabe && anschluss.eingabe.bedarfe).map((b) => [String(b.engagementId), b]));
const abstand = (a, b) => Math.max(0, Math.max(a.von, b.von) - Math.min(a.bis, b.bis));
const tagSpanne = (von, bis) => (von && bis ? [txt(von).slice(0, 10), txt(bis).slice(0, 10)] : null);

/**
 * ③ L'invalidation minimale (16.8 colonne 2) sur la lecture NEUVE (et l'ancienne pour ce qui a disparu).
 * @returns { neuRechnen: [engagementId], stabil: [engagementId], zeilen: [{ zeile, …ZEILEN_168, objekte }], nurAnzeige, gesten }
 */
export function invalidierung(alt, neu, aenderungen = []) {
  const ruhe = (neu && neu.eingabe && neu.eingabe.regeln && neu.eingabe.regeln.ruheMinuten) || 660;
  const ba = segVon(alt), bn = segVon(neu);
  const alle = new Map([...ba, ...bn]);
  const zut = [...liste(alt && alt.eingabe && alt.eingabe.zuteilungen), ...liste(neu && neu.eingabe && neu.eingabe.zuteilungen)];
  const personenVon = (id) => [...new Set(zut.filter((z) => String(z.engagementId) === id).map((z) => String(z.ressourceId)))];
  const engagementsVon = (pid) => [...new Set(zut.filter((z) => String(z.ressourceId) === pid).map((z) => String(z.engagementId)))];
  const direkt = new Set();   // zeit_quali : le groupe entier (voisins et concurrents) sera repris
  const verbrauch = new Set();   // bestand / befund : seulement ce qui consomme la réservation ou l'article aux mêmes dates
  let ziel = direkt;
  const nachDatum = (von, bis) => { for (const [id, b] of alle) if (ueberlappt(b.segment, { von, bis })) ziel.add(id); };
  for (const x of aenderungen) {
    if (x.zeile === "bezeichnung" || x.zeile === "recht") continue;
    ziel = x.zeile === "zeit_quali" ? direkt : verbrauch;
    const add = (id) => ziel.add(id);
    const [art, ...rest] = txt(x.objekt).split(":"); const id = rest.join(":");
    for (const e of liste(x.engagements)) add(String(e));
    if (art === "engagement") add(id);
    else if (art === "person") { for (const e of engagementsVon(id)) add(e); }
    else if (art === "fahrzeug") {
      const bel = [alt, neu].flatMap((a) => liste(a && a.welt && a.welt.fahrzeug && a.welt.fahrzeug.belegt)).filter((b) => String(b.ressourceId) === id);
      for (const b of bel) nachDatum(b.segment.von, b.segment.bis);
    } else if (art === "haus") {
      const h = [alt, neu].map((a) => liste(a && a.welt && a.welt.betten && a.welt.betten.unterkuenfte).find((u) => String(u.id) === id)).filter(Boolean);
      for (const u of h) {
        const tage = liste(u.belegungen).map((b) => tagSpanne(b.von, b.bis)).filter(Boolean);
        for (const [id2, b] of alle) {
          if (txt(b.baustelle).toLowerCase() !== txt(u.baustelle).toLowerCase()) continue;
          if (!tage.length) { add(id2); continue; }
          const tag = tagVon(b.segment.von);   // une nuit de logement couvre le jour local (Berlin) où l'engagement commence
          if (tage.some(([v, bis]) => tag >= v && tag <= bis)) add(id2);
        }
      }
    } else if (art === "artikel") {
      const res = [alt, neu].flatMap((a) => liste(a && a.welt && a.welt.material && a.welt.material.reservierungen)).filter((r) => String(r.artikelId) === id);
      for (const r of res) nachDatum(r.segment.von, r.segment.bis);
    }
  }
  // enchaînements voisins : la même personne à moins du repos légal ; sites en concurrence : même créneau, même fonction
  const neuRechnen = new Set([...direkt, ...verbrauch]);
  for (const id of direkt) {
    const b = alle.get(id);
    if (!b) continue;
    for (const p of personenVon(id)) for (const e of engagementsVon(p)) { const c = alle.get(e); if (c && abstand(b.segment, c.segment) < ruhe) neuRechnen.add(e); }
    const f = new Set(liste(b.posten).map((p) => p.funktion));
    for (const [e, c] of alle) if (ueberlappt(b.segment, c.segment) && liste(c.posten).some((p) => f.has(p.funktion))) neuRechnen.add(e);
  }
  const nurNeu = [...neuRechnen].filter((id) => bn.has(id)).sort();
  const zeilen = Object.keys(ZEILEN_168).map((k) => ({ zeile: k, ...ZEILEN_168[k], objekte: aenderungen.filter((x) => x.zeile === k).map((x) => x.objekt) })).filter((z) => z.objekte.length);
  return {
    neuRechnen: nurNeu, entfallen: [...neuRechnen].filter((id) => !bn.has(id)).sort(),
    stabil: [...bn.keys()].filter((id) => !neuRechnen.has(id)).sort(),
    zeilen, nurAnzeige: aenderungen.length > 0 && aenderungen.every((x) => x.zeile === "bezeichnung"),
    gesten: aenderungen.some((x) => x.zeile === "recht") ? "aussetzen" : "weiter",
  };
}

/** Le point de départ d'un dossier de décision (T-A `dossierOeffnen` ausgang) depuis une lecture réelle. */
export function ausgangAus(anschluss, stichtag) {
  const versionen = {}, quellen = {};
  for (const s of liste(anschluss && anschluss.stand)) { quellen[s.quelle] = s.stand; if (s.version != null) versionen[s.quelle] = s.version; }
  return { stichtag, versionen, quellen };
}

/**
 * ④ L'accord en cours tient-il encore ? Relecture réelle → T-A `vorAnwendung`.
 * @param dossier  dossier T-A (ouvert avec `ausgangAus(alt, …)`)
 * @param alt,neu  lectures `anschlussLesen` : celle de la décision et celle de maintenant
 * @param o        { belegt, neuerBetrag, zusaetzlich }
 */
export function freigabePruefen(dossier, alt, neu, { belegt = {}, neuerBetrag = null, zusaetzlich = [] } = {}) {
  const aenderungen = aenderungenErkennen(alt, neu, { zusaetzlich });
  const ausgang = (dossier && dossier.ausgang && dossier.ausgang.versionen) || {};
  const quellen = {}, versionen = {};
  for (const k of Object.keys(ausgang)) {
    quellen[k] = neu && neu.quellen && neu.quellen[k] === "gelesen" ? "gelesen" : "nicht gelesen";
    if (neu && neu.basis && neu.basis.versionen && neu.basis.versionen[k] != null) versionen[k] = neu.basis.versionen[k];
  }
  // la correction d'un constat ne retire pas l'accord : elle publie une révision (16.8 ligne 3)
  const fuerT_A = aenderungen.filter((x) => x.zeile !== "befund").map((x) => ({ objekt: x.objekt, art: x.art === "rueckfall" ? "rueckfall" : x.art }));
  const p = vorAnwendung(dossier, { quellen, versionen, aenderungen: fuerT_A, belegt, neuerBetrag });
  const revisionen = aenderungen.filter((x) => x.zeile === "befund").map((x) => ({ objekt: x.objekt, text: ZEILEN_168.befund.entscheidung }));
  return { ...p, aenderungen, revisionen, invalidierung: invalidierung(alt, neu, aenderungen) };
}

// ------------------------------------------------------------
//  Lot 5 (n°105, compte 3, concept 13.6 « après reprise : variante d'origine gardée + variante recalculée avec postes touchés »)
//  — clé concept:v2_variante_neu_1220 (AUS : rien de ce qui suit n'est appelé ; l'écran Zeit monte la carte seulement AN,
//  ansicht/zeitluecken1220/variante.js). PUR : les postes d'une semaine du Wochenplan, puis zeit/zeitachse.js#varianteNeuBerechnen.
//  Un POSTE = un Kasten × un jour actif : { id: "bi-d", wer: [personnes, triées], uhr, storniert }. `wer` ne sert qu'à COMPARER :
//  il ne sort jamais (la sortie ne donne que des comptes). Aucune paie (abgerechnet, funktion jamais lus), aucun texte libre.
// ------------------------------------------------------------
const STORNO = /storn|abgesagt|entf/i;
/** Les postes de la semaine montrée (forme de l'app : blocks[].titles[7], days[7], pers[].perDay[7]). null : pas de semaine. */
export function postenAusWoche(week) {
  if (!week || typeof week !== "object" || !Array.isArray(week.blocks)) return null;
  const out = [];
  week.blocks.forEach((b, bi) => {
    if (!b || typeof b !== "object") return;
    for (let d = 0; d < 7; d++) {
      if (!txt(liste(b.titles)[d])) continue;
      const day = liste(b.days)[d] && typeof b.days[d] === "object" ? b.days[d] : {};
      const wer = [...new Set(liste(b.pers).map((r) => (r && liste(r.perDay)[d]) || null).filter(Boolean)
        .map((p) => txt(p.maId) || (txt(p.abgerechnet || p.gemeldet) ? `n:${txt(p.abgerechnet || p.gemeldet)}` : "")).filter(Boolean))].sort();   // k436 : la personne effective (abgerechnet d'abord, la règle de effektiveZelle)
      out.push({ id: `${bi}-${d}`, titel: txt(liste(b.titles)[d]), wer, uhr: txt(day.uhrzeit) || null, storniert: STORNO.test(txt(day.status)) });
    }
  });
  return out;
}

/**
 * @param alt { version, zeitpunkt, posten } — la variante vue d'abord (l'originale, gardée)
 * @param neu { version, zeitpunkt, posten } — la lecture d'après la reprise
 * @returns null | { neuBerechnet: false } (même version) | { neuBerechnet: true, original: { zeitpunkt, posten: n }, neu: { zeitpunkt, posten: n },
 *          betroffen: n, geaendert: n, entfallen: n, hinzu: n }  — des COMPTES seulement.
 */
export function varianteNachReprise(alt, neu) {
  if (!alt || !neu || !Array.isArray(alt.posten) || !Array.isArray(neu.posten)) return null;
  const r = varianteNeuBerechnen({ id: "variante", basisVersion: alt.version, posten: alt.posten }, { version: neu.version }, () => ({ posten: neu.posten }));
  if (!r.neu) return { neuBerechnet: false };
  const altIds = new Set(alt.posten.map((p) => p.id)), neuIds = new Set(neu.posten.map((p) => p.id));
  const entfallen = r.betroffen.filter((id) => !neuIds.has(id)).length, hinzu = r.betroffen.filter((id) => !altIds.has(id)).length;
  return { neuBerechnet: true, original: { zeitpunkt: alt.zeitpunkt ?? null, posten: alt.posten.length }, neu: { zeitpunkt: neu.zeitpunkt ?? null, posten: neu.posten.length },
    betroffen: r.betroffen.length, geaendert: r.betroffen.length - entfallen - hinzu, entfallen, hinzu };
}
