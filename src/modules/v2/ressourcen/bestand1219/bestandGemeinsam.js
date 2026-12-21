// ============================================================
//  V2 · K-R48 (compte 3, 19.12.2026) · bestandGemeinsam.js — LE STOCK COMMUN À TOUS LES CHANTIERS (concept 3.3 essai 6,
//  5 l. 309, 7.8 l. 554-555, recette R48-R49). Clé concept:v2_bestand_gemeinsam_1219 (AUS ; porte : bestandTor.js).
//
//  `materialPruefen` (R-C, concept:v2_ressourcen_1216) juge chaque engagement à part. Ici, la VUE COMMUNE : pour chaque
//  article et chaque morceau de temps, la demande CUMULÉE de tous les chantiers contre le stock commun
//  (Lager + pièces déjà sorties sur les Baustellen, moins les réservations d'autres plans), et le manque.
//   · R48 : deux lignes DISTINCTES de 2 radios pour la même nuit, stock 2 → demande 4, manque 2, et le doublon possible
//     (même article, même Baustelle, même moment, deux lignes) est signalé : « Absicht bitte bestätigen ». Une ligne
//     RETRANSMISE (même `zeilenId`, où qu'elle arrive) compte une fois, avec sa dernière valeur → demande 2, aucun manque.
//   · R49 : `wiederverwendung` — une unité d'un autre site n'est réutilisable que si elle est en état et livrable à
//     temps : fin de restitution + contrôle + transfert ≤ début du besoin. Une durée non lue → « nicht gelesen »
//     (à confirmer), jamais 0 inventé.
//  Écran : aucun id technique (ni engagement, ni article) — le nom, sinon « eine Baustelle » / « ein Artikel ».
//  Stock non lu → « nicht gelesen », jamais 0. PUR : aucune horloge, aucune écriture, aucune paie.
// ============================================================
import { ZUSTAND, GELESEN, NICHT_GELESEN, ueberlappt, istSegment, datumDe } from "../kernBruecke.js";
import { berlinTeile } from "../../kern/zeit.js"; import { lagerZahl } from "./ungelesen.js"; import { ungelesenArtikel } from "./ungelesenArtikel.js"; import { bewegungAn, AUS_BEWEGUNGEN_TEXT } from "./ausBewegungen.js";   /* K-BESTAND-BEWEGUNG : fix:bestand_aus_bewegungen_1219 (AUS : rien) */   /* K-BESTAND-NULL : fix:bestand_ungelesen_1219 (AUS : rien) */

export const BESTAND_TEXT = Object.freeze({
  NICHT_GELESEN: "Lagerbestand nicht gelesen",
  KEIN_BEDARF: "Kein Materialbedarf in diesem Zeitraum",
  REICHT: "Gemeinsamer Bestand reicht für alle Baustellen",
  DOPPELT: "Mehrere Zeilen für denselben Artikel, dieselbe Baustelle und dieselbe Zeit — Absicht bitte bestätigen",
  ANDERE_BAUSTELLE: "Wiederverwendung nur nach Rückgabe, Prüfung und Transport",
  EINE_BAUSTELLE: "eine Baustelle",
  EIN_ARTIKEL: "ein Artikel",
});

export const WIEDER_TEXT = Object.freeze({
  DEFEKT: "Stück nicht einsatzbereit — keine Wiederverwendung",
  ZU_SPAET: "Rückgabe, Prüfung und Transport enden nach Beginn — nicht rechtzeitig",
  RECHTZEITIG: "Rechtzeitig nach Rückgabe, Prüfung und Transport",
});

const text = (s) => String(s == null ? "" : s).trim();
const norm = (s) => text(s).toLowerCase().replace(/\s+/g, " ");
const R2 = (x) => Math.round(x * 100) / 100;   const bewQ = (art) => (bewegungAn() && art && art.imLagerQuelle === "bewegungen" ? ` (${AUS_BEWEGUNGEN_TEXT})` : "");   /* K-BESTAND-BEWEGUNG (AUS : "") */
const zahl = (v) => { if (v == null || v === "") return null; const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const TECH_ID = /^(?:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|v2-|plan:|bs[_-]?\d)/i;   // une clé technique n'est jamais un nom
const baustelleName = (b) => (text(b) && !TECH_ID.test(text(b)) ? text(b) : BESTAND_TEXT.EINE_BAUSTELLE);

/** « 15.12.2026, 22:00 » (Europe/Berlin) d'une minute epoch. */
export function zeitDe(minute) {
  if (!Number.isInteger(minute)) return "—";
  const t = berlinTeile(minute);
  return `${datumDe(t.tag)}, ${t.uhr}`;
}

/** Toutes les lignes de tous les besoins, une ligne retransmise (même `zeilenId`) une seule fois avec sa dernière valeur. */
export function zeilenEinmal(bedarfe) {
  const roh = [];
  for (const b of Array.isArray(bedarfe) ? bedarfe : []) {
    if (!b || !istSegment(b.segment)) continue;
    for (const p of Array.isArray(b.posten) ? b.posten : []) if (p && text(p.name || p.artikelId)) roh.push({ b, p });
  }
  const letzte = new Map();
  for (const x of roh) if (text(x.p.zeilenId)) letzte.set(text(x.p.zeilenId), x);
  const gesehen = new Set(), out = [];
  for (const x of roh) {
    const id = text(x.p.zeilenId);
    if (!id) { out.push(x); continue; }
    if (gesehen.has(id)) continue;
    gesehen.add(id); out.push(letzte.get(id));
  }
  return out;
}

/**
 * R49 — une unité rendue ailleurs est-elle réutilisable pour un besoin qui commence à `beginn` ?
 * @param {object} a  { rueckgabeEnde, pruefungMin, transportMin, beginn } en minutes epoch / minutes ; `zustand` : "ok" | "defekt" | null ;
 *                    `gleicherOrt` : true → aucun transfert.
 * → { zustand, text, freiAb|null, fehlt: [noms des données non lues] }
 */
export function wiederverwendung({ rueckgabeEnde = null, pruefungMin = null, transportMin = null, beginn = null, zustand = null, gleicherOrt = false } = {}) {
  if (zustand === "defekt") return { zustand: ZUSTAND.NICHT_MOEGLICH, text: WIEDER_TEXT.DEFEKT, freiAb: null, fehlt: [] };
  const fehlt = [];
  if (!Number.isInteger(rueckgabeEnde)) fehlt.push("Rückgabe");
  if (zahl(pruefungMin) == null || zahl(pruefungMin) < 0) fehlt.push("Prüfung");
  if (!gleicherOrt && (zahl(transportMin) == null || zahl(transportMin) < 0)) fehlt.push("Transport");
  if (zustand !== "ok") fehlt.push("Zustand");
  if (!Number.isInteger(beginn)) fehlt.push("Beginn");
  if (fehlt.length) return { zustand: ZUSTAND.ZU_BESTAETIGEN, text: `${fehlt.join(", ")}: ${NICHT_GELESEN}`, freiAb: null, fehlt };
  const freiAb = rueckgabeEnde + zahl(pruefungMin) + (gleicherOrt ? 0 : zahl(transportMin));
  if (freiAb > beginn) return { zustand: ZUSTAND.NICHT_MOEGLICH, text: `${WIEDER_TEXT.ZU_SPAET} (frei ab ${zeitDe(freiAb)})`, freiAb, fehlt: [] };
  return { zustand: ZUSTAND.BEREIT, text: `${WIEDER_TEXT.RECHTZEITIG} (frei ab ${zeitDe(freiAb)})`, freiAb, fehlt: [] };
}

/** Les doublons possibles : même article, même Baustelle, temps qui se recouvrent, au moins deux lignes distinctes. */
function doppelteFinden(zeilen) {
  const gruppen = new Map();
  for (const z of zeilen) {
    const k = `${z.artKey}|${norm(z.b.baustelle)}`;
    if (!gruppen.has(k)) gruppen.set(k, []);
    gruppen.get(k).push(z);
  }
  const out = [];
  for (const liste of gruppen.values()) {
    if (liste.length < 2) continue;
    const eltern = liste.map((_, i) => i);
    const wurzel = (i) => (eltern[i] === i ? i : (eltern[i] = wurzel(eltern[i])));
    for (let i = 0; i < liste.length; i += 1) for (let j = i + 1; j < liste.length; j += 1) {
      if (ueberlappt(liste[i].b.segment, liste[j].b.segment)) eltern[wurzel(j)] = wurzel(i);
    }
    const cluster = new Map();
    liste.forEach((z, i) => { const w = wurzel(i); if (!cluster.has(w)) cluster.set(w, []); cluster.get(w).push(z); });
    for (const c of cluster.values()) {
      if (c.length < 2) continue;
      const mengen = c.map((z) => (z.menge == null ? "?" : String(z.menge)));
      const von = Math.min(...c.map((z) => z.b.segment.von));
      out.push({ artikel: c[0].name, baustelle: baustelleName(c[0].b.baustelle), zeilen: c.length, von,
        text: `${c[0].name} · ${baustelleName(c[0].b.baustelle)} · ${zeitDe(von)}: ${BESTAND_TEXT.DOPPELT} (${mengen.join(" + ")})` });
    }
  }
  return out.sort((a, b) => a.von - b.von || a.artikel.localeCompare(b.artikel));
}

/**
 * La vue commune du stock.
 * @param {object} a
 * @param {Array} a.bedarfe  [{ engagementId, baustelle, segment, posten:[{ zeilenId?, artikelId?, name, menge }] }]
 * @param {Array|null} a.artikel [{ id, name, imLager, jeBaustelle }] ; `null` = stock non lu
 * @param {Array} a.reservierungen [{ artikelId, menge, segment, engagementId }] — d'autres plans (pas ces besoins)
 * → { gelesen, zustand, artikel:[{ name, bestand, bedarfMax, fehltMax, draussen, stuecke:[…], baustellen:[…] }], doppelt:[…], unbekannt:[…], saetze:[…] }
 */
export function bestandGemeinsam({ bedarfe = [], artikel = null, reservierungen = [] } = {}) {
  const gelesen = Array.isArray(artikel);
  const roh = zeilenEinmal(bedarfe);
  if (!gelesen) {
    return { gelesen: false, quelle: NICHT_GELESEN, zustand: ZUSTAND.ZU_BESTAETIGEN, artikel: [], doppelt: [], unbekannt: [],
      bedarfZeilen: roh.length, saetze: [BESTAND_TEXT.NICHT_GELESEN] };
  }
  const zeilen = [], unbekannt = [];
  for (const { b, p } of roh) {
    const a = artikel.find((x) => x && ((p.artikelId && x.id === p.artikelId) || (text(p.name) && norm(x.name) === norm(p.name)))) || null;
    const name = text(a ? a.name : p.name) || BESTAND_TEXT.EIN_ARTIKEL;
    const menge = zahl(p.menge);
    const z = { b, a, name, menge, artKey: a ? `id:${a.id}` : `name:${norm(p.name)}` };
    zeilen.push(z);
    if (!a || menge == null) unbekannt.push({ artikel: name, baustelle: baustelleName(b.baustelle), grund: !a ? "Artikel nicht im Lagerbestand" : "Menge nicht angegeben" });
  }
  const doppelt = doppelteFinden(zeilen);
  const eigene = new Set(roh.map((x) => x.b.engagementId).filter(Boolean));
  const out = [];
  for (const art of artikel) {
    if (!art) continue;
    const meine = zeilen.filter((z) => z.a === art && z.menge != null);
    if (!meine.length) continue;
    const name = text(art.name) || BESTAND_TEXT.EIN_ARTIKEL;
    const draussen = R2(Object.values(art.jeBaustelle || {}).reduce((s, v) => s + (Number(v) || 0), 0));
    const lager = lagerZahl(art.imLager); if (lager == null) { out.push(ungelesenArtikel(name, meine, ueberlappt)); continue; }   /* K-BESTAND-NULL AN (fix:bestand_ungelesen_1219) */
    const fremd = (reservierungen || []).filter((r) => r && r.artikelId === art.id && istSegment(r.segment) && !eigene.has(r.engagementId));
    const grenzen = [...new Set([...meine.flatMap((z) => [z.b.segment.von, z.b.segment.bis]), ...fremd.flatMap((r) => [r.segment.von, r.segment.bis])])].sort((x, y) => x - y);
    const stuecke = [];
    for (let i = 0; i + 1 < grenzen.length; i += 1) {
      const st = { von: grenzen[i], bis: grenzen[i + 1] };
      const aktiv = meine.filter((z) => ueberlappt(z.b.segment, st));
      if (!aktiv.length) continue;
      const belegt = fremd.filter((r) => ueberlappt(r.segment, st)).reduce((s, r) => s + (Number(r.menge) || 0), 0);
      const bestand = Math.max(0, R2(lager + draussen - belegt));
      const bedarf = R2(aktiv.reduce((s, z) => s + z.menge, 0));
      const jeBaustelle = new Map();
      for (const z of aktiv) { const k = baustelleName(z.b.baustelle); jeBaustelle.set(k, R2((jeBaustelle.get(k) || 0) + z.menge)); }
      stuecke.push({ von: st.von, bis: st.bis, zeit: `${zeitDe(st.von)} – ${zeitDe(st.bis)}`, bestand, bedarf, fehlt: Math.max(0, R2(bedarf - bestand)),
        baustellen: [...jeBaustelle.entries()].map(([n, m]) => ({ name: n, menge: m })) });
    }
    // morceaux contigus de même chiffre fusionnés (lecture)
    const zusammen = [];
    for (const s of stuecke) {
      const l = zusammen[zusammen.length - 1];
      if (l && l.bis === s.von && l.bestand === s.bestand && l.bedarf === s.bedarf && JSON.stringify(l.baustellen) === JSON.stringify(s.baustellen)) {
        l.bis = s.bis; l.zeit = `${zeitDe(l.von)} – ${zeitDe(l.bis)}`;
      } else zusammen.push({ ...s });
    }
    const fehltMax = zusammen.reduce((m, s) => Math.max(m, s.fehlt), 0);
    const bedarfMax = zusammen.reduce((m, s) => Math.max(m, s.bedarf), 0);
    const bestand = zusammen.length ? Math.min(...zusammen.map((s) => s.bestand)) : Math.max(0, R2(lager + draussen));
    out.push({ name, bestand, bedarfMax, fehltMax, draussen, stuecke: zusammen,
      satz: fehltMax > 0
        ? `${name}: Bedarf aller Baustellen ${bedarfMax}, Bestand ${bestand}${bewQ(art)} — ${fehltMax} ${fehltMax === 1 ? "fehlt" : "fehlen"}`
        : `${name}: Bedarf aller Baustellen ${bedarfMax}, Bestand ${bestand}${bewQ(art)} — reicht`,
      ...(draussen > 0 ? { hinweis: `${name}: davon ${draussen} auf Baustellen — ${BESTAND_TEXT.ANDERE_BAUSTELLE}` } : {}) });
  }
  out.sort((a, b) => b.fehltMax - a.fehltMax || a.name.localeCompare(b.name));
  const zustand = out.some((a) => a.fehltMax > 0) ? ZUSTAND.NICHT_MOEGLICH
    : doppelt.length || unbekannt.length || out.some((a) => a.ungelesen) ? ZUSTAND.ZU_BESTAETIGEN : ZUSTAND.BEREIT;
  const saetze = out.length || unbekannt.length ? [...out.map((a) => a.satz), ...doppelt.map((d) => d.text)] : [BESTAND_TEXT.KEIN_BEDARF];
  if (zustand === ZUSTAND.BEREIT && out.length) saetze.unshift(BESTAND_TEXT.REICHT);
  return { gelesen: true, quelle: GELESEN, zustand, artikel: out, doppelt, unbekannt, bedarfZeilen: roh.length, saetze };
}

/** Les besoins de matériel d'un monde de l'app (`l.welt` de anschluss/echt.js : engagements + material). */
export function bedarfeAusWelt(welt) {
  const e = welt && Array.isArray(welt.engagements) ? welt.engagements : [];
  return e.filter((x) => x && Array.isArray(x.material) && x.material.length && istSegment(x.segment))
    .map((x) => ({ engagementId: x.engagementId, baustelle: x.baustelle, segment: x.segment, posten: x.material }));
}
