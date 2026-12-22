// ============================================================
//  V2 · ANSCHLUSS · gesamtEcht.js (plan 1217, V2-RACCORD LOT 4f) — TOUS LES DOMAINES SUR LES DONNÉES RÉELLES.
//  ÉTUDE-V2-1 lot A / R5 : le chemin réel ne jugeait que le personnel (`personalPruefen`, « nur Personal geprüft »).
//  Ici : `szenario/gesamt.js gesamtPruefen` (personnel + véhicules + lits + matériel sur le même calendrier) et, à côté,
//  le Büro (`ressourcen/buero.js bueroPruefen`, par fonction et par jour : ce n'est pas une Schicht).
//
//  LE BESOIN vient de ce que l'app a ENREGISTRÉ, jamais d'une supposition (aucun besoin inventé) :
//   · Material : les lignes de matériel du Kasten pour ce jour (`materialVerlauf` du module Material, l'outil injecté) ;
//     les sorties prévues hors de ces Schichten restent des réservations datées (elles prennent le stock à leur date).
//   · Fahrzeug : une Zuordnung du Fuhrpark, ce jour-là, à une personne inscrite dans cette Schicht (l'équipe roule avec un
//     véhicule) ; le moteur vérifie atelier, TÜV, places, double emploi et permis (non lu : « unbekannt »).
//   · Unterkunft : une maison active du module Unterkunft rattachée à cette Baustelle → un lit par personne de l'équipe
//     pour la nuit du jour de la Schicht (la règle V1 de « Diese Woche prüfen » : naechte = [jour]).
//   · Büro : le Vertretungsplan projeté (source par woche.js / vertretungQuelle.js : la V2 ne le lit pas ; un appelant
//     qui l'a, ex. le Planspiel, le dépose dans le relais `vertretungsplan`).
//  Un domaine n'est déclaré « geprüft » pour une Schicht que si sa source est lue ET un besoin y est enregistré ; sinon
//  la Schicht dit pourquoi (« nicht gelesen » / « kein … erfasst »). « Nur Personal geprüft » disparaît seulement là.
//  V1 à côté : `wochePruefen` (Machbarkeit « Diese Woche prüfen », l'outil injecté) sur la même semaine, rangé par Schicht.
//  PUR : aucune horloge, aucun import hors de la V2.
// ============================================================
import { gesamtPruefen } from "../szenario/gesamt.js";
import { bueroPruefen } from "../ressourcen/buero.js";
import { hausAktiv } from "../ressourcen/betten.js"; import { grundWort } from "./grundWort1222.js";   // audit 1222 §6.7 : « zu prüfen » (AUS : le même texte)
import { berlinTeile, plusTage, istIsoTag } from "../kern/zeit.js"; import { schlechtester } from "../kern/verdikt.js";
import { ungeleseneDomaenen, weltOhneIds, artikelErsatz } from "./domaenenAlle1219.js"; import { weltMitRueckkehr } from "./rueckkehrEcht1220.js";   // K-R5 (concept:v2_domaenen_alle_1219, AUS : rien de changé)
import { wocheEntpacken } from "../ziel/lesen/wocheEntpacken.js"; import { fahrerAusApp } from "../ressourcen/lesen/fahrzeugeLesen.js"; import { verwaistePruefung } from "./fahrerEcht1219.js";   // I160e R09 (fix:v2_fahrer_echt_1219, option `fahrerEcht` posée par echt.js ; AUS : rien appelé)

const txt = (v) => (v == null ? "" : String(v)).trim();
const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
const liste = (x) => (Array.isArray(x) ? x : []);
const tagVonSeg = (s) => berlinTeile(s.von).tag;
const ANNULLIERT = /storn|abgesagt|annull|ausgefallen/i;   // la même règle que ressourcen/lesen/materialLesen.js

export const DOMAENE_NAME = Object.freeze({ personal: "Personal", fahrzeug: "Fahrzeug", bett: "Unterkunft", material: "Material", buero: "Büro" });
export const SCHICHT_DOMAENEN = Object.freeze(["fahrzeug", "bett", "material"]);
/** quellen.js nomme le domaine des lits « betten ». */
export const PFLICHT_DOMAENE = Object.freeze({ personal: "personal", fahrzeug: "fahrzeug", bett: "betten", material: "material" });

export const GRUND = Object.freeze({
  FZ_NICHT_GELESEN: "Fahrzeuge nicht gelesen",
  FZ_KEIN_BEDARF: "kein Fahrzeug für dieses Team zugeordnet",
  BETT_NICHT_GELESEN: "Unterkünfte nicht gelesen",
  BETT_KEIN_BEDARF: "keine Unterkunft für diese Baustelle erfasst",
  MAT_NICHT_GELESEN: "Material nicht gelesen",
  MAT_PLAN_FEHLT: "Materialplan nicht gelesen",
  MAT_KEIN_BEDARF: "kein Material im Kasten",
  BUERO_NICHT_GELESEN: "Vertretungsplan nicht gelesen",
});

/** Les lignes de matériel de l'app (outil `materialVerlauf`), avec la clé de leur Schicht (`tag|bloc|jour`). null = non lues. */
function materialZeilen(stand, w) {
  const m = stand && stand.material;
  if (!m || !Array.isArray(m.inventar) || !Array.isArray(m.bewegungen) || typeof w.materialVerlauf !== "function" || !Array.isArray(stand.weeks)) return null;
  let roh;
  try { roh = w.materialVerlauf(stand.weeks, { inventar: m.inventar, bewegungen: m.bewegungen }); } catch { return null; }
  return liste(roh).filter((z) => z && z.dateIso && (txt(z.name) || z.artikelId) && !ANNULLIERT.test(txt(z.dayStatus)))
    .map((z) => ({ ...z, schicht: `${txt(z.tag)}|${z.bi}|${z.dtag}`, plan: `plan:${z.wi}:${z.bi}:${z.mi}` }));
}

/**
 * Le monde de gesamtPruefen à partir de la lecture (anschlussLesen) et de l'état déposé.
 * → { welt, pruef: { [engagementId]: { fahrzeug|bett|material: { geprueft, grund } } } }
 */
export function weltAusLesung(a, stand, { werkzeuge = {}, fahrerEcht = false, stichtag = "" } = {}) {   // C3 n°70 lot 3 : `stichtag` (concept:v2_rueckkehr_ecran_1220 ; AUS : non lu)
  const s = stand || {};
  const e0 = a.eingabe;
  const team = (id) => [...new Set(liste(e0.zuteilungen).filter((z) => z.engagementId === id && !z.zweitfunktion).map((z) => z.ressourceId))];
  // Fahrzeug
  const fzGelesen = !!(a.welt.fahrzeug && Array.isArray(a.welt.fahrzeug.fahrzeuge));
  const zuordnungen = liste(s.fuhrpark && s.fuhrpark.zuordnungen).filter((z) => z && z.fahrzeugId && txt(z.mitarbeiterId) && txt(z.von));
  const faehrt = (personId, tag) => zuordnungen.some((z) => txt(z.mitarbeiterId) === personId && txt(z.von).slice(0, 10) <= tag && (!txt(z.bis) || txt(z.bis).slice(0, 10) >= tag)); const verwaist = fahrerEcht && fzGelesen ? verwaistePruefung({ bedarfe: liste(e0.bedarfe), zuteilungen: liste(e0.zuteilungen), zuordnungen, tagVon: (b) => tagVonSeg(b.segment) }) : null;   // I160e R09 : AUS null
  // Unterkunft
  const haeuser = Array.isArray(s.unterkuenfte) ? s.unterkuenfte : null;
  // Material
  const mz = materialZeilen(s, werkzeuge);
  const matGelesen = !!(a.welt.material && Array.isArray(a.welt.material.artikel));

  const pruef = {};
  const genutzt = new Set();
  const engagements = liste(e0.bedarfe).map((b) => {
    const tag = tagVonSeg(b.segment);
    const p = {};
    const e = { engagementId: b.engagementId, baustelle: b.baustelle, segment: { ...b.segment }, posten: b.posten.map((x) => ({ ...x })),
      ...(b.geschuetzt ? { geschuetzt: true } : {}), ...(b.teilbar === true ? { teilbar: true } : {}) };
    const wer = team(b.engagementId);
    if (!fzGelesen) p.fahrzeug = { geprueft: false, grund: GRUND.FZ_NICHT_GELESEN };
    else if (wer.some((id) => faehrt(id, tag)) || (verwaist && verwaist(b, wer, tag))) { e.fahrzeug = fahrerEcht && wer.length ? { fahrer: fahrerAusApp({ personIds: wer, fuehrerscheine: s.fuehrerscheine && typeof s.fuehrerscheine === "object" ? s.fuehrerscheine : null, bis: b.segment.bis }, werkzeuge) } : {}; p.fahrzeug = { geprueft: true }; }   // I160e R09 : AUS = la ligne d'hier
    else p.fahrzeug = { geprueft: false, grund: GRUND.FZ_KEIN_BEDARF };
    if (!haeuser) p.bett = { geprueft: false, grund: GRUND.BETT_NICHT_GELESEN };
    else if (haeuser.some((u) => hausAktiv(u) && txt(u.baustelle) && gleich(u.baustelle, b.baustelle))) { e.bett = { naechte: [tag], ort: b.baustelle }; p.bett = { geprueft: true }; }
    else p.bett = { geprueft: false, grund: GRUND.BETT_KEIN_BEDARF };
    if (!matGelesen) p.material = { geprueft: false, grund: GRUND.MAT_NICHT_GELESEN };
    else if (!mz) p.material = { geprueft: false, grund: GRUND.MAT_PLAN_FEHLT };
    else {
      const meine = mz.filter((z) => z.schicht === b.engagementId);
      if (meine.length) {
        e.material = meine.map((z) => ({ name: txt(z.name), menge: z.menge, ...(z.artikelId ? { artikelId: z.artikelId } : {}), zeilenId: `${txt(z.tag)}|${z.bi}|${z.mi}` }));
        for (const z of meine) genutzt.add(z.plan);
        p.material = { geprueft: true };
      } else p.material = { geprueft: false, grund: GRUND.MAT_KEIN_BEDARF };
    }
    pruef[b.engagementId] = p;
    return e;
  });
  const welt = weltOhneIds(weltMitRueckkehr({   // C3 n°70 lot 3 : ressources revenues disponibles à leur date de réemploi (AUS : le même objet)
    engagements,
    personal: { ressourcen: e0.ressourcen, zuteilungen: e0.zuteilungen, quellen: e0.quellen, pflichtQuellen: e0.pflichtQuellen, regeln: e0.regeln, hinweise: e0.hinweise },
    fahrzeug: fzGelesen ? a.welt.fahrzeug : null,
    betten: haeuser ? a.welt.betten : null,
    material: matGelesen && mz ? { ...a.welt.material, reservierungen: liste(a.welt.material.reservierungen).filter((r) => !genutzt.has(r.engagementId)) } : null,

  }, a, s, stichtag));   // K-R5 ④ : AUS → le même objet
  return { welt, pruef };
}

/** Le calcul commun : → { g (gesamtPruefen), pruef }. `g.personal` = le résultat du moteur personnel (même forme qu'avant). */
export function gesamtRechnen(a, stand, opt = {}) {
  const { welt: w0, pruef } = weltAusLesung(a, stand, opt); const welt = opt.modell ? { ...w0, modell: opt.modell } : w0;   // F : clé concept:v2_modell_1218 (posée par echt.js)
  return { g: gesamtPruefen(welt), pruef, welt };
}

/** Le Büro de la semaine : une ligne par fonction et par jour, si le Vertretungsplan projeté est déposé. */
export function bueroVerdikte(stand, von, bis) {
  const plan = stand && stand.vertretungsplan && typeof stand.vertretungsplan === "object" ? stand.vertretungsplan : null;
  if (!plan || !istIsoTag(von) || !istIsoTag(bis)) return { gelesen: false, grund: GRUND.BUERO_NICHT_GELESEN, verdikte: [] };
  const tage = [];
  for (let t = von; t <= bis; t = plusTage(t, 1)) tage.push(t);
  const verdikte = liste(plan.funktionen).filter((f) => f && txt(f.funktion_id)).flatMap((f) => tage.map((tag) =>
    ({ ...bueroPruefen({ funktionId: f.funktion_id, datum: tag, plan, engagementId: `buero:${f.funktion_id}:${tag}` }), funktion: txt(f.name || f.bezeichnung || f.funktion_id) })));
  return { gelesen: true, grund: null, verdikte };
}

/** « Geprüft: … · nicht geprüft: … (Grund) » pour une Schicht. */
export function pruefText(p) {
  const ja = ["Personal", ...SCHICHT_DOMAENEN.filter((d) => p && p[d] && p[d].geprueft).map((d) => DOMAENE_NAME[d])];
  const nein = SCHICHT_DOMAENEN.filter((d) => !(p && p[d] && p[d].geprueft)).map((d) => `${DOMAENE_NAME[d]} (${(p && p[d] && grundWort(p[d].grund)) || "nicht gelesen"})`);
  return `Geprüft: ${ja.join(", ")}${nein.length ? ` · nicht geprüft: ${nein.join(", ")}` : ""}.`;
}

/**
 * Le verdict d'une Schicht, tous domaines : l'id du verdict PERSONNEL (le même dans Lage, Wochenplan, Dossier, Vergleich),
 * l'état le plus défavorable des domaines jugés, leurs motifs (préfixés du domaine), leurs manques et leurs sources.
 */
/** Le nom d'un manque d'un autre domaine (les moteurs R-C le disent par `typ`, `artikelId` ou `funktion: "fahrer"`). */
export function fehltName(f, artikelName = () => null) {
  if (f.typ === "artikel") return artikelName(f.artikelId) || artikelErsatz() || `Artikel ${f.artikelId}`;   // K-R5 ④ : AN « ein Artikel »
  if (f.typ === "bett") return "Bett";
  if (f.typ === "fahrzeug") return "zulässiges Fahrzeug";
  if (f.funktion === "fahrer") return "Fahrer";
  return f.funktion || "Bedarf";
}
export function verdiktGesamt(vPersonal, je, p, { artikelName = () => null, mittel = [] } = {}) {   // K-R5b : `mittel` (domaenenAlle1219.js mittelGruende), AUS : []
  const andere = SCHICHT_DOMAENEN.map((d) => [d, je && je.domaene ? je.domaene[d] : null]).filter(([d, v]) => v && p && p[d] && p[d].geprueft);
  const gruende = liste(vPersonal.gruende).filter((g) => g.code !== "NUR_PERSONAL").map((g) => ({ ...g }));
  for (const [d, v] of andere) for (const g of liste(v.gruende)) gruende.push({ ...g, text: `${DOMAENE_NAME[d]}: ${g.text}` });
  for (const g of liste(mittel)) gruende.push({ ...g });
  gruende.push({ code: "GEPRUEFT", text: pruefText(p), quelle: "anschluss" });
  const quellen = { ...(vPersonal.quellen || {}) };
  for (const [, v] of andere) Object.assign(quellen, v.quellen || {});
  return {
    ...vPersonal,
    zustand: schlechtester([vPersonal.zustand, ...andere.map(([, v]) => v.zustand)]),
    gruende, quellen,
    fehlend: [...liste(vPersonal.fehlend).map((f) => ({ ...f })), ...andere.flatMap(([d, v]) => liste(v.fehlend).map((f) => ({ ...f, funktion: `${DOMAENE_NAME[d]}: ${fehltName(f, artikelName)}` })))],
    domaenen: Object.fromEntries([["personal", vPersonal.zustand], ...andere.map(([d, v]) => [d, v.zustand])]),
  };
}
/** Les domaines (au sens de quellen.js) dont les sources obligatoires valent pour ce verdict (règle 1). */
export const pflichtDomaenen = (p) => ["personal", ...SCHICHT_DOMAENEN.filter((d) => p && p[d] && p[d].geprueft).map((d) => PFLICHT_DOMAENE[d]), ...ungeleseneDomaenen(p)];   // K-R5 ② : AN, un domaine non lu bloque « bereit » ; AUS : []

// --- V1 à côté ------------------------------------------------------------
const V1_TEXT = Object.freeze({ luecke: "Lücke", zu_bestaetigen: "zu bestätigen", gedeckt: "gedeckt", nicht_beurteilbar: "nicht beurteilbar" });
const V1_RANG = { gedeckt: 0, zu_bestaetigen: 1, nicht_beurteilbar: 2, luecke: 3 };
/**
 * La réponse V1 « Diese Woche prüfen » (Machbarkeit, outil `wochePruefen`) sur la semaine montrée, rangée par Schicht
 * (`tag|bloc|jour`, la clé des verdicts V2). V1 ne juge que les postes OUVERTS : une Schicht sans poste ouvert n'a pas de
 * ligne V1 (« kein offener Posten »). Sans outil ou sans semaine : { gelesen: false }.
 */
export function v1Machbarkeit(stand, week, w = {}) {
  if (typeof w.wochePruefen !== "function" || !week || !stand) return { gelesen: false, text: "V1 (Machbarkeit): nicht gelesen", jeSchicht: {} };
  let r;
  try {
    r = w.wochePruefen({ week, weeks: Array.isArray(stand.weeks) ? stand.weeks : [week], sd: stand.sd || null, verf: stand.verf || null, antraege: stand.antraege || null,
      dokumente: { maDokumente: stand.maDokumente || null, dokumentTypen: stand.dokumentTypen || null, qualis: stand.qualis || null, schulungen: stand.schulungen || null }, jetzt: null });
  } catch { r = null; }
  if (!r || !r.gelesen) return { gelesen: false, text: "V1 (Machbarkeit): nicht gelesen", jeSchicht: {} };
  const tag = txt((wocheEntpacken(week) || week).tag);
  const jeSchicht = {};
  for (const z of liste(r.zeilen)) {
    const k = `${tag}|${z.block}|${z.tag}`;
    const alt = jeSchicht[k];
    const st = txt(z.status);
    const offen = Number(z.offen) || 0;
    jeSchicht[k] = { status: alt && V1_RANG[alt.status] >= (V1_RANG[st] ?? 0) ? alt.status : st, offen: (alt ? alt.offen : 0) + offen, zeilen: (alt ? alt.zeilen : 0) + 1 };
  }
  for (const k of Object.keys(jeSchicht)) jeSchicht[k].text = `V1 (Machbarkeit): ${V1_TEXT[jeSchicht[k].status] || jeSchicht[k].status} · ${jeSchicht[k].offen} offen`;
  const fehlen = Number.isFinite(r.fehlen) ? ` · gemeinsam fehlen ${r.fehlen}` : "";
  return { gelesen: true, posten: r.posten, luecken: r.luecken, fehlen: Number.isFinite(r.fehlen) ? r.fehlen : null, jeSchicht,
    text: `V1 (Machbarkeit): ${r.posten} offene Posten · ${r.luecken} Lücken${fehlen}` };
}
/** La ligne V1 d'une Schicht (ou « kein offener Posten » si V1 a lu la semaine). */
export const v1Zeile = (v1, engagementId) => (!v1 || !v1.gelesen ? null : v1.jeSchicht[engagementId] ? v1.jeSchicht[engagementId].text : "V1 (Machbarkeit): kein offener Posten");
