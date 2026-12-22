// ============================================================
//  PLANSPIEL-2 · 18.12.2026 — E5 : LES QUARTIERS V2 RÉELS DE LA VILLE (clé planspiel:quartiere_echt_1218, AUS).
//  ÉTUDE-3 §E5. Les six quartiers des moteurs V2 (v2/anschluss/quellen.js DOMAENEN) dessinés sur les OBJETS RÉELS :
//    · « Woche » (personal)      : une fenêtre par poste (Schicht), son verdict, son équipe ;
//    · « Garage » (fahrzeug)      : une place par véhicule ;
//    · « Gästehäuser » (betten)   : une maison par Unterkunft, une nuit par Schicht jugée ;
//    · « Lager » (material)       : un rayon par article ;
//    · « Rathaus » (buero)        : un guichet par fonction de bureau ;
//    · « Katalog » (autonomie)    : une ligne par entrée du Zwilling-Katalog (Leitung seulement).
//  Chaque quartier est rendu AU FORMAT DU CONTRAT des intérieurs (innen/_innen.js) : la vue InnenAnsicht le dessine.
//
//  QUELLEN (toutes facultatives ; absente → « nicht gelesen », jamais un vide) :
//   · lauf        = le calcul de la semaine que l'app a DÉJÀ fait (v2/anschluss/echt.js `lauf(stand, { heute })`) :
//                   { a (anschlussLesen), g (gesamtPruefen), pruef, buero (bueroVerdikte), von, bis }. L'hôte le passe ;
//                   ce module ne relit rien, ne recalcule rien, n'a ni horloge ni réseau.
//   · mitarbeiter = [{ id, name }] (Stammdaten) : les noms, par la règle des noms (bureau = vrais noms, MA = « Du »).
//   · baustellen  = [{ id, name }] : le nom de la Baustelle d'une Schicht → baustelleId (lien vers son intérieur).
//  JAMAIS : un motif d'absence (une personne absente ou « nein » = « nicht verfügbar »), un montant de paie, le texte
//  d'un motif du moteur qui nommerait une personne. Les gruende des moteurs ne sortent PAS (seuls leurs codes comptent).
//  PUR : importe seulement innen/_innen.js et v2/kern/zeit.js (berlinTeile), tous deux purs.
// ============================================================
import { NICHT_GELESEN, LEITUNG, txt, liste, istObj, darfInnen, namenRegel, baustellenIndex, nachId, nachLink, isoTag } from "./innen/_innen.js";
import { kwVon } from "./innen/kw.js"; import { rechtOderListe1219 } from "../../../lib/rollenRecht1219.js";   /* fix:rollen_recht_1219 (AUS : LEITUNG.includes) */
import { berlinTeile } from "../../v2/kern/zeit.js"; import { grundWort } from "../../v2/anschluss/grundWort1222.js";

export const DOMAENE = "quartiere";
export const QUARTIERE_ECHT_SCHALTER = "planspiel:quartiere_echt_1218";
export const INNEN_SCHLUESSEL = QUARTIERE_ECHT_SCHALTER;
// HOTFIX 20.12. (ordres n°68/71, K-REVUE-7) : tant qu'aucun Wochenplan n'a été ouvert, les 6 tuiles disaient « Daten fehlen: Wochenrechnung (lauf) »
// (un nom de fonction, et le manque n'était pas écrit « nicht gelesen ») ; le titre de repli du Katalog pouvait être un id.
// Clé fix:planspiel_quartiere_text_1220 : AN = « Wochenrechnung: nicht gelesen », « nicht gelesen: <Quellen> » au lieu de « Daten fehlen: … »,
// repli du Katalog « Katalogeintrag ». Absente / illisible / ≠ "an" = AUS = les textes d'avant, à l'octet. À allumer AVANT planspiel:quartiere_echt_1218.
export const QUARTIERE_TEXT_SCHALTER = "fix:planspiel_quartiere_text_1220";
export const quartiereTextAn = (q) => !!(q && typeof q === "object" && q.karte && typeof q.karte === "object" && q.karte[QUARTIERE_TEXT_SCHALTER] === "an");
/** L'étude exige AUSSI les données réelles V2 : l'hôte n'allume les quartiers que si les DEUX clés sont AN. */
export const V2_ECHTE_DATEN_SCHALTER_NAME = "concept:v2_echte_daten_1217";

/** Les six quartiers : clé V2 → titre, écrans qui donnent le droit (copie de v2/anschluss/sicht.js VERLAUF_RECHT). */
export const QUARTIERE = Object.freeze([
  { k: "personal", id: "quartier:woche", titel: "Woche", ansichten: ["plan"] },
  { k: "fahrzeug", id: "quartier:garage", titel: "Garage", ansichten: ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzereignis", "fzwartung", "fzfahrten"] },
  { k: "betten", id: "quartier:gaestehaeuser", titel: "Gästehäuser", ansichten: ["unterkunft"] },
  { k: "material", id: "quartier:lager", titel: "Lager", ansichten: ["material", "matverfolgung"] },
  { k: "buero", id: "quartier:rathaus", titel: "Rathaus", ansichten: ["dokumente", "schulungen", "urlaubverw", "psakleidung"] },
  { k: "autonomie", id: "quartier:katalog", titel: "Katalog", ansichten: null },   // Leitung seulement
]);

/** Verdict V2 → mot allemand (icône et couleur : la vue). */
export const VERDIKT_TEXT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const verdikt = (z) => VERDIKT_TEXT[z] || NICHT_GELESEN;
const ZAEHLER_LEER = () => ({ bereit: 0, zu_bestaetigen: 0, nicht_moeglich: 0, nicht_gelesen: 0 });
const zaehlen = (zz, z) => { zz[VERDIKT_TEXT[z] ? z : "nicht_gelesen"] += 1; };
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const NICHT_DA = new Set(["NICHT_VERFUEGBAR", "GESPERRT"]);   // codes du moteur personnel : jamais le motif, seulement l'effet

function zeit(seg) {
  if (!seg || !Number.isInteger(seg.von) || !Number.isInteger(seg.bis)) return null;
  const a = berlinTeile(seg.von), b = berlinTeile(seg.bis);
  const [y, m, d] = a.tag.split("-");
  const wt = WT[new Date(Date.UTC(+y, +m - 1, +d)).getUTCDay()];
  return { tag: a.tag, text: `${wt} ${d}.${m}., ${a.uhr}–${b.uhr}`, uhrzeit: `${a.uhr}–${b.uhr}` };
}
const quelleStand = (a, namen) => Object.fromEntries(namen.map((n) => {
  const s = liste(a && a.stand).find((x) => x && x.quelle === n);
  return [n, s ? s.stand : NICHT_GELESEN];
}));
const fehltText = (q, textAn = false) => { const f = Object.entries(q).filter(([, v]) => v !== "gelesen").map(([n]) => n); return f.length ? `${textAn ? "nicht gelesen" : "Daten fehlen"}: ${f.join(", ")}` : null; };

function leer(q, titel, tag, kw, quellen, grund) {
  return { domaene: q.id, titel, stand: { heute: tag || NICHT_GELESEN, kw, quellen }, objekte: [], links: [], ablaeufe: [], signale: [], gesten: [],
    nichtGelesen: [{ id: q.k, text: `${titel}: ${grund || NICHT_GELESEN}.` }] };
}

/** ① Woche : une fenêtre par Schicht (poste), le verdict TOUS domaines, l'état de chaque domaine, l'équipe. */
function woche(L, ctx) {
  const { a, g, pruef } = L;
  const q = quelleStand(a, ["Wochenplan", "Stammdaten", "Qualifikationen", "Abwesenheiten", "Verfügbarkeit"]);
  const objekte = [], links = [], zz = ZAEHLER_LEER();
  const je = new Map(liste(g && g.jeEngagement).map((e) => [e.engagementId, e]));
  for (const e of liste(a && a.welt && a.welt.engagements)) {
    const v = je.get(e.engagementId) || null, z = zeit(e.segment), p = (pruef && pruef[e.engagementId]) || {};
    const zustand = v ? v.zustand : null;
    zaehlen(zz, zustand);
    const id = `schicht:${e.engagementId}`;
    const team = liste(a.eingabe && a.eingabe.zuteilungen).filter((t) => t.engagementId === e.engagementId && !t.zweitfunktion);
    // l'effet d'une absence, jamais son motif : la personne prévue que le moteur dit « nein » / gesperrt
    const nichtDa = new Set();
    const pv = v && v.domaene && v.domaene.personal;
    for (const t of liste(pv && pv.detail && pv.detail.teams)) for (const po of liste(t.posten)) for (const k of liste(po.kandidaten)) {
      if (team.some((x) => x.ressourceId === k.ressourceId) && liste(k.gruende).some((c) => NICHT_DA.has(c))) nichtDa.add(k.ressourceId);
    }
    // l'état de chaque domaine pour cette Schicht : jugé (verdict) ou « nicht geprüft (raison du relais) »
    const dom = (k) => {
      const d = v && v.domaene && v.domaene[k];
      if (k !== "personal" && !(p[k] && p[k].geprueft)) return `nicht geprüft (${(p[k] && grundWort(p[k].grund)) || NICHT_GELESEN})`;
      return d ? verdikt(d.zustand) : NICHT_GELESEN;
    };
    const soll = liste(e.posten).reduce((s, x) => s + (Number.isFinite(x.anzahl) ? x.anzahl : 0), 0);   // garde:null-ok somme des postes écrits
    objekte.push({ id, art: "schicht", titel: `${z ? z.text : NICHT_GELESEN} · ${txt(e.baustelle) || "Baustelle"}`,
      zustand: verdikt(zustand), zustandText: verdikt(zustand), stand: z ? z.tag : NICHT_GELESEN,
      werte: { tag: z ? z.tag : NICHT_GELESEN, uhrzeit: z ? z.uhrzeit : NICHT_GELESEN, soll, besetzt: team.length,
        ...(nichtDa.size ? { nichtVerfuegbar: nichtDa.size } : {}),
        personal: dom("personal"), fahrzeug: dom("fahrzeug"), unterkunft: dom("bett"), material: dom("material") },
      innen: "wochenplan" });
    const b = ctx.bauId && txt(e.baustelle) ? ctx.bauId(e.baustelle) : null;
    if (b) links.push({ von: id, nach: `baustelle:${b}`, art: "auf_baustelle" });
    for (const t of team) {
      const nach = `mitarbeiter:${txt(t.ressourceId)}`;
      links.push({ von: id, nach, art: nichtDa.has(t.ressourceId) ? "nicht_verfuegbar" : "eingeteilt" });
      ctx.N.add(t.ressourceId, ctx.maName(t.ressourceId));
    }
  }
  return { objekte, links, zz, q };
}

/** ② Garage : une place par véhicule (état de l'atelier, sperre), et les verdicts véhicule des Schichten. */
function garage(L) {
  const { a, g } = L;
  const q = quelleStand(a, ["Fahrzeuge", "Fahrzeug-Zuordnungen", "Führerscheine"]);
  const fz = a && a.welt && a.welt.fahrzeug && Array.isArray(a.welt.fahrzeug.fahrzeuge) ? a.welt.fahrzeug.fahrzeuge : null;
  const objekte = [], links = [], zz = ZAEHLER_LEER();
  const belegt = new Set(liste(a && a.welt && a.welt.fahrzeug && a.welt.fahrzeug.belegt).map((b) => b && b.ressourceId));
  for (const f of fz || []) {
    const e = istObj(f.eigenschaften) ? f.eigenschaften : {};
    const st = txt(e.status);
    const zustand = e.sperre ? "gesperrt" : st === "werkstatt" ? "in der Werkstatt" : st === "stillgelegt" ? "gesperrt" : belegt.has(f.id) ? "zugeordnet" : "frei";
    objekte.push({ id: `fahrzeug:${txt(f.id)}`, art: "fahrzeug", titel: txt(e.kennzeichen) || "Fahrzeug", zustand, zustandText: zustand,
      stand: NICHT_GELESEN, werte: { sitze: Number.isFinite(e.sitze) ? e.sitze : NICHT_GELESEN }, innen: "fuhrpark" });
  }
  for (const v of liste(g && g.fahrzeug && g.fahrzeug.verdikte)) {
    zaehlen(zz, v.zustand);
    links.push({ von: `schicht:${v.engagementId}`, nach: "quartier:garage", art: "braucht_fahrzeug" });
  }
  return { objekte, links, zz, q, gelesen: !!fz };
}

/** ③ Gästehäuser : une maison par Unterkunft active (places, nuits jugées) — JAMAIS le nom d'un occupant ni le prix. */
function gaestehaeuser(L) {
  const { a, g } = L;
  const q = quelleStand(a, ["Unterkünfte"]);
  const haeuser = a && a.welt && a.welt.betten && Array.isArray(a.welt.betten.unterkuenfte) ? a.welt.betten.unterkuenfte : null;
  const objekte = [], zz = ZAEHLER_LEER(), links = [];
  const naechte = new Map();
  for (const v of liste(g && g.betten && g.betten.verdikte)) {
    zaehlen(zz, v.zustand);
    for (const n of liste(v.naechte)) for (const p of liste(n.personen)) if (p && p.haus) {
      const k = txt(p.haus), alt = naechte.get(k) || ZAEHLER_LEER();
      zaehlen(alt, v.zustand); naechte.set(k, alt);
    }
    links.push({ von: `schicht:${v.engagementId}`, nach: "quartier:gaestehaeuser", art: "braucht_bett" });
  }
  for (const h of haeuser || []) {
    if (!istObj(h) || !txt(h.id)) continue;
    const aktiv = !txt(h.status) || /aktiv/i.test(txt(h.status));
    const n = naechte.get(txt(h.id));
    objekte.push({ id: `haus:${txt(h.id)}`, art: "haus", titel: txt(h.name) || "Unterkunft", zustand: aktiv ? "aktiv" : "inaktiv", zustandText: aktiv ? "aktiv" : "inaktiv",
      stand: NICHT_GELESEN, werte: { plaetze: Number.isFinite(Number(h.plaetze)) && txt(h.plaetze) !== "" ? Number(h.plaetze) : NICHT_GELESEN,
        belegungen: Array.isArray(h.belegungen) ? h.belegungen.length : NICHT_GELESEN,
        ...(n ? { naechteBereit: n.bereit, naechteZuBestaetigen: n.zu_bestaetigen, naechteNichtMoeglich: n.nicht_moeglich } : {}) },
      innen: "unterkunft" });
  }
  return { objekte, links, zz, q, gelesen: !!haeuser };
}

/** ④ Lager : un rayon par article (stock, défectueux, réservé) et les verdicts matériel des Schichten. */
function lager(L) {
  const { a, g } = L;
  const q = quelleStand(a, ["Material", "Material-Bewegungen"]);
  const art = a && a.welt && a.welt.material && Array.isArray(a.welt.material.artikel) ? a.welt.material.artikel : null;
  const res = liste(a && a.welt && a.welt.material && a.welt.material.reservierungen);
  const objekte = [], links = [], zz = ZAEHLER_LEER();
  for (const x of art || []) {
    if (!istObj(x) || !txt(x.id)) continue;
    const imLager = Number.isFinite(x.imLager) ? x.imLager : null, defekt = Number.isFinite(x.defekt) ? x.defekt : null;
    const reserviert = res.filter((r) => r && r.artikelId === x.id).reduce((s, r) => s + (Number.isFinite(r.menge) ? r.menge : 0), 0);   // garde:null-ok somme des réservations écrites
    const zustand = imLager == null ? NICHT_GELESEN : imLager <= 0 ? "knapp" : reserviert > imLager ? "knapp" : "verfügbar";
    objekte.push({ id: `artikel:${txt(x.id)}`, art: "artikel", titel: txt(x.name) || "Artikel", zustand, zustandText: zustand, stand: NICHT_GELESEN,
      werte: { imLager: imLager == null ? NICHT_GELESEN : imLager, defekt: defekt == null ? NICHT_GELESEN : defekt, reserviert }, innen: "material" });
  }
  for (const v of liste(g && g.material && g.material.verdikte)) {
    zaehlen(zz, v.zustand);
    links.push({ von: `schicht:${v.engagementId}`, nach: "quartier:lager", art: "braucht_material" });
  }
  return { objekte, links, zz, q, gelesen: !!art };
}

/** ⑤ Rathaus : un guichet par fonction de bureau, le pire état de la semaine — jamais qui est absent ni pourquoi. */
function rathaus(L) {
  const { a, buero } = L;
  const q = quelleStand(a, ["Vertretungsplan"]);
  const objekte = [], zz = ZAEHLER_LEER();
  if (!buero || !buero.gelesen) return { objekte, links: [], zz, q, gelesen: false, grund: buero && buero.grund };
  const jeFunktion = new Map();
  for (const v of liste(buero.verdikte)) {
    zaehlen(zz, v.zustand);
    const k = txt(v.funktionId);
    const f = jeFunktion.get(k) || { name: txt(v.funktion) || "Funktion", z: ZAEHLER_LEER(), tage: 0 };
    zaehlen(f.z, v.zustand); f.tage += 1; jeFunktion.set(k, f);
  }
  for (const [k, f] of jeFunktion) {
    const zustand = f.z.nicht_moeglich ? "nicht möglich" : f.z.zu_bestaetigen ? "zu bestätigen" : f.z.bereit ? "bereit" : NICHT_GELESEN;
    objekte.push({ id: `funktion:${k}`, art: "funktion", titel: f.name, zustand, zustandText: zustand, stand: NICHT_GELESEN,
      werte: { tage: f.tage, tageBereit: f.z.bereit, tageZuBestaetigen: f.z.zu_bestaetigen, tageNichtMoeglich: f.z.nicht_moeglich }, innen: "verwaltung" });
  }
  return { objekte, links: [], zz, q, gelesen: true };
}

/** ⑥ Katalog : une ligne par entrée (niveau d'autonomie) — Leitung seulement. */
function katalog(L, ctx = {}) {
  const { a } = L;
  const q = quelleStand(a, ["Zwilling-Katalog"]);
  const z = a && a.katalog && Array.isArray(a.katalog.zeilen) ? a.katalog.zeilen : null;
  const objekte = (z || []).filter((x) => istObj(x) && txt(x.id)).map((x) => ({ id: `katalog:${txt(x.id)}`, art: "katalogzeile", titel: txt(x.titel || x.name) || (ctx.textAn ? "Katalogeintrag" : txt(x.id)),
    zustand: Number.isInteger(x.stufe) ? `Stufe ${x.stufe}` : NICHT_GELESEN, zustandText: Number.isInteger(x.stufe) ? `Stufe ${x.stufe}` : NICHT_GELESEN,
    stand: NICHT_GELESEN, werte: { stufe: Number.isInteger(x.stufe) ? x.stufe : NICHT_GELESEN }, innen: null }));
  return { objekte, links: [], zz: null, q, gelesen: !!z };
}
const BAUER = { personal: woche, fahrzeug: garage, betten: gaestehaeuser, material: lager, buero: rathaus, autonomie: katalog };

/**
 * Les six quartiers V2 réels.
 * @returns { domaene, titel, stand, quartiere: [{ id, schluessel, titel, darf, zaehler, fehlt, innen }], namen? }
 *   `innen` est au format du contrat des intérieurs (InnenAnsicht le dessine) ; sans droit : { verweigert: true }.
 */
export function lesenQuartiere(quellen = {}, { profil = null, heute = null, rechte = null, selbst = null } = {}) {
  const qn = istObj(quellen) ? quellen : {};
  const tag = isoTag(heute) || null;
  const kw = (tag && kwVon(tag)) || NICHT_GELESEN;
  const L = istObj(qn.lauf) && istObj(qn.lauf.a) ? qn.lauf : null;
  const N = namenRegel(profil, { selbst, mitarbeiter: qn.mitarbeiter });
  const maNamen = new Map(liste(qn.mitarbeiter).filter((m) => istObj(m) && txt(m.id)).map((m) => [txt(m.id), txt(m.name)]));
  const textAn = quartiereTextAn(qn);
  const ctx = { N, textAn, bauId: baustellenIndex(qn.baustellen), maName: (id) => maNamen.get(txt(id)) || "" };
  const leitung = rechtOderListe1219("sonder.vollzugriff", txt(profil), LEITUNG);
  const quartiere = QUARTIERE.map((Q) => {
    const darf = Q.ansichten ? darfInnen(rechte, Q.ansichten) : leitung;
    const basis = { id: Q.id, schluessel: Q.k, titel: Q.titel, darf };
    if (!darf) return { ...basis, zaehler: null, fehlt: null, innen: { domaene: Q.id, verweigert: true } };
    if (!L) return { ...basis, zaehler: null, fehlt: textAn ? "Wochenrechnung: nicht gelesen" : "Daten fehlen: Wochenrechnung (lauf)", innen: leer(Q, Q.titel, tag, kw, {}, "die Wochenrechnung wurde nicht übergeben") };
    const r = BAUER[Q.k](L, ctx);
    const fehlt = fehltText(r.q, textAn);
    if (r.gelesen === false) return { ...basis, zaehler: null, fehlt: fehlt || (textAn ? NICHT_GELESEN : "Daten fehlen"), innen: leer(Q, Q.titel, tag, kw, r.q, r.grund || fehlt || NICHT_GELESEN) };
    const innen = {
      domaene: Q.id, titel: Q.titel,
      stand: { heute: tag || NICHT_GELESEN, kw, quellen: r.q, woche: { von: txt(L.von) || NICHT_GELESEN, bis: txt(L.bis) || NICHT_GELESEN },
        ...(r.zz ? { verdikte: r.zz } : {}) },
      objekte: Q.k === "personal" ? r.objekte.sort((x, y) => `${x.werte.tag}${x.werte.uhrzeit}${x.id}`.localeCompare(`${y.werte.tag}${y.werte.uhrzeit}${y.id}`)) : r.objekte.sort(nachId),
      links: r.links.sort(nachLink), ablaeufe: [], signale: [], gesten: [],
      nichtGelesen: fehlt ? [{ id: Q.k, text: `${Q.titel}: ${fehlt}.` }] : [],
    };
    return { ...basis, zaehler: r.zz, fehlt, innen };
  });
  const aus = {
    domaene: DOMAENE, titel: "Quartiere",
    stand: { heute: tag || NICHT_GELESEN, kw, gelesen: !!L, woche: L ? { von: txt(L.von) || NICHT_GELESEN, bis: txt(L.bis) || NICHT_GELESEN } : NICHT_GELESEN },
    quartiere,
  };
  const namen = N.karte();
  if (namen) for (const q of quartiere) if (q.innen && !q.innen.verweigert) q.innen.namen = namen;
  if (namen) aus.namen = namen;
  return aus;
}
