// ============================================================
//  MATERIAL · RÉCAPITULATIF DE LA SEMAINE (HOTFIX-FLOTTE, complément 2 de
//  Proprietaire, 11.11.2026 ~12:15Z, point 4) :
//  « Par semaine : matériel sorti, rendu, manquant, loué (Mietmaterial) et
//    coût, par Baustelle. Pour la semaine suivante : besoin anticipé si le
//    plan le dit. »
//
//  LECTURE SEULE. Rien n'est écrit, aucun SQL, aucune donnée de paie.
//  Réutilise les juges existants, n'en ajoute aucun :
//    · un mouvement « réel » = ni storniert ni fehlgeschlagen (même règle que
//      ausgabeRueckgabe.js) ; type lu par bewegung.js (TYP, aliases compris) ;
//    · le coût d'une location = miete.js grundKosten (prix × jours × Menge,
//      « pro Woche » arrondi à la semaine entamée, « Pauschal » une seule fois,
//      la semaine du début) ; frais annexes (hors Kaution) la semaine du début ;
//    · le besoin de la semaine suivante = les lignes `b.mat` du Wochenplan.
//  MANQUANT = sorti cette semaine sur la Baustelle et pas rendu cette semaine
//  (« noch draußen » au soir du dimanche, pour ce qui est sorti dans la
//  semaine), plus ce qui a été déclaré perdu / endommagé (verlust/schaden).
//  Les montants ne sont rendus que si `geld` est vrai (mieteGeldSicht).
// ============================================================
import { clean } from "../../lib/format.js";
import { grundKosten, nebenKosten, mieteTag, istArchiviert } from "./miete.js";

const echt = (b) => b && !b.storniert && !b.fehlgeschlagen && b.quelle !== "storno" && b.quelle !== "fehlschlag"
  && !b.stornoVon && !b.fehlschlagVon;
const TYP_ROH = { ausgabe: "aus", transfer: "aus", rueckgabe: "rueck", "rückgabe": "rueck", verlust: "weg", schaden: "weg" };
const rund = (n) => Math.round((Number(n) || 0) * 100) / 100;
const zahl = (v) => { const n = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(n) ? n : 0; };
const OHNE = "(ohne Baustelle)";

/** "JJJJ-MM-TT" + n jours (UTC, sans fuseau : des jours de calendrier). */
export function tagPlus(iso, n) {
  const t = mieteTag(iso); if (!t) return null;
  const d = new Date(t + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** Le lundi de la semaine d'un jour "JJJJ-MM-TT". */
export function wochenMontag(iso) {
  const t = mieteTag(iso); if (!t) return null;
  const wd = (new Date(t + "T00:00:00Z").getUTCDay() + 6) % 7;
  return tagPlus(t, -wd);
}
/** Jour de Berlin d'un horodatage (ISO ou Date). */
function berlinTagVon(ts) {
  if (!ts) return null;
  if (typeof ts === "string" && /^\d{4}-\d{2}-\d{2}$/.test(ts)) return ts;
  const d = new Date(ts); if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(d);
}
const imIntervall = (t, von, bis) => !!t && t >= von && t <= bis;
const ueberlappTage = (a1, a2, b1, b2) => {
  const von = a1 > b1 ? a1 : b1, bis = a2 < b2 ? a2 : b2;
  if (von > bis) return 0;
  return Math.round((Date.parse(bis + "T00:00:00Z") - Date.parse(von + "T00:00:00Z")) / 86400000) + 1;
};

function zeile(map, baustelle) {
  const k = clean(baustelle) || OHNE;
  if (!map.has(k)) map.set(k, { baustelle: k, ausgegeben: 0, zurueck: 0, fehlend: 0, verlust: 0, offenArtikel: [], miete: 0, mietKosten: 0, mietPositionen: [] });
  return map.get(k);
}

/**
 *  @param {object} p
 *  @param {Array} p.bewegungen  mouvements Material (mat.bewegungen)
 *  @param {Array} p.miete       locations (mat.miete)
 *  @param {Array} p.inventar    articles (pour le nom)
 *  @param {Array} p.weeks       Wochenplan (pour la semaine suivante)
 *  @param {string} p.montag     lundi "JJJJ-MM-TT" de la semaine résumée
 *  @param {string} p.heute      jour de Berlin (borne des locations en cours)
 *  @param {boolean} p.geld      montants visibles (mieteGeldSicht)
 */
export function materialWochenRueckblick({ bewegungen = [], miete = [], inventar = [], weeks = [], montag, heute, geld = false } = {}) {
  const von = wochenMontag(montag); if (!von) return null;
  const bis = tagPlus(von, 6);
  const name = new Map((inventar || []).filter(Boolean).map((a) => [a.id, clean(a.name)]));
  const jeBaustelle = new Map();

  // ① Sorti / rendu / perdu, par (Baustelle, article), dans la semaine.
  const paar = new Map();
  for (const b of (Array.isArray(bewegungen) ? bewegungen : [])) {
    if (!echt(b)) continue;
    const art = TYP_ROH[clean(b.typ).toLowerCase()]; if (!art) continue;
    const tag = berlinTagVon(b.ts || b.datum); if (!imIntervall(tag, von, bis)) continue;
    const z = zeile(jeBaustelle, b.baustelle), m = zahl(b.menge) || 1;
    const k = z.baustelle + "\u0001" + (b.artikelId || clean(b.name));
    if (!paar.has(k)) paar.set(k, { z, titel: name.get(b.artikelId) || clean(b.name) || clean(b.artikelId) || "Artikel", aus: 0, rueck: 0 });
    const p = paar.get(k);
    if (art === "aus") { z.ausgegeben += m; p.aus += m; }
    else if (art === "rueck") { z.zurueck += m; p.rueck += m; }
    else { z.verlust += m; p.verlust = (p.verlust || 0) + m; }
  }
  for (const p of paar.values()) {
    // BA-05 · D4 : le Verlust solde la paire (il est rajouté UNE fois, plus bas, par `z.verlust`) — sinon 10 sortis, 2 perdus, 8 rendus manquaient 4
    const offen = rund(p.aus - p.rueck - (p.verlust || 0));
    if (offen > 0) { p.z.fehlend += offen; p.z.offenArtikel.push({ titel: p.titel, menge: offen }); }
  }
  for (const z of jeBaustelle.values()) z.fehlend = rund(z.fehlend + z.verlust);

  // ② Loué : les locations actives dans la semaine, et leur coût de la semaine.
  const stichtag = mieteTag(heute) || bis;
  for (const m of (Array.isArray(miete) ? miete : [])) {
    if (!m || istArchiviert(m) && m.archiv.art === "storniert") continue;
    const beginn = mieteTag(m.beginn); if (!beginn) continue;
    const ende = mieteTag(m.rueckgabeIst) || (stichtag > bis ? bis : stichtag);
    const tage = ueberlappTage(beginn, ende, von, bis);
    if (tage <= 0) continue;
    const z = zeile(jeBaustelle, m.baustelle);
    let kosten;
    if (m.preisArt === "pauschal") kosten = imIntervall(beginn, von, bis) ? grundKosten(m, tage) : 0;
    else if (m.preisArt === "woche") kosten = grundKosten(m, 7 * 1);   // une semaine entamée = une semaine
    else kosten = grundKosten(m, tage);
    if (imIntervall(beginn, von, bis)) kosten = rund(kosten + nebenKosten(m));
    z.miete += zahl(m.menge) || 1;
    z.mietKosten = rund(z.mietKosten + kosten);
    z.mietPositionen.push({ bezeichnung: clean(m.bezeichnung) || "Mietmaterial", menge: zahl(m.menge) || 1, tage, kosten: geld ? kosten : null });
  }

  const zeilen = [...jeBaustelle.values()].map((z) => ({ ...z, ausgegeben: rund(z.ausgegeben), zurueck: rund(z.zurueck),
    verlust: rund(z.verlust), mietKosten: geld ? z.mietKosten : null }))
    .sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de"));
  const summe = zeilen.reduce((s, z) => ({ ausgegeben: s.ausgegeben + z.ausgegeben, zurueck: s.zurueck + z.zurueck,
    fehlend: s.fehlend + z.fehlend, miete: s.miete + z.miete, mietKosten: s.mietKosten + (z.mietKosten || 0) }),
  { ausgegeben: 0, zurueck: 0, fehlend: 0, miete: 0, mietKosten: 0 });
  for (const k of Object.keys(summe)) summe[k] = rund(summe[k]);
  if (!geld) summe.mietKosten = null;

  return { von, bis, zeilen, summe, naechsteWoche: planBedarfWoche(weeks, tagPlus(von, 7)) };
}

/** Le besoin ANTICIPÉ d'une semaine : les lignes `b.mat` du Wochenplan de la
 *  semaine qui commence `montag`. Rien si le plan ne dit rien (« si le plan le dit »). */
export function planBedarfWoche(weeks, montag) {
  const lundi = wochenMontag(montag); if (!lundi) return { von: null, zeilen: [], geplant: false };
  const w = (Array.isArray(weeks) ? weeks : []).find((x) => x && wochenMontag(isoVonMonday(x.monday)) === lundi);
  const jeBaustelle = new Map();
  if (w) {
    (w.blocks || []).forEach((b, bi) => {
      if (!b) return;
      const titel = (d) => clean((b.titles || [])[d]) || (b.titles || []).find(Boolean) || ("Baustelle " + (bi + 1));
      for (const m of (b.mat || [])) {
        if (!m || !clean(m.name)) continue;
        const bs = titel(m.tag ?? 0);
        if (!jeBaustelle.has(bs)) jeBaustelle.set(bs, { baustelle: bs, positionen: [] });
        jeBaustelle.get(bs).positionen.push({ name: clean(m.name), menge: clean(m.menge) || "", einheit: clean(m.einheit) || "" });
      }
    });
  }
  const zeilen = [...jeBaustelle.values()].sort((a, b) => a.baustelle.localeCompare(b.baustelle, "de"));
  return { von: lundi, bis: tagPlus(lundi, 6), zeilen, geplant: zeilen.length > 0 };
}

/** `week.monday` vient en "TT.MM.JJJJ", en ISO ou en Date selon l'âge du KV. */
function isoVonMonday(m) {
  if (!m) return null;
  if (m instanceof Date) return berlinTagVon(m);
  const s = String(m);
  const de = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (de) return `${de[3]}-${de[2].padStart(2, "0")}-${de[1].padStart(2, "0")}`;
  return mieteTag(s) || berlinTagVon(s);
}
