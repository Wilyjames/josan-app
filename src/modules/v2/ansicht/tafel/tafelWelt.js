// ============================================================
//  V2 · ÉCRANS · tafel/tafelWelt.js (compte 2, fenêtre C2-ECRAN-TAFEL, lot 24, 19.12.2026) — ce que l'écran du tableau de
//  bord montre (concept 6.4, et 6.2 pour la qualité de chaque valeur). PUR : aucune horloge (jetzt en minutes, passé par
//  l'écran), aucun React, aucune écriture.
//  Déjà là (non refait) : modell/tafel64.js `kennzahlenTafel` (les huit indicateurs, numérateur ET dénominateur) et
//  modell/achsen62.js `qualifizieren` (les deux axes), branche c2-chiffres ; ansicht/lage/modell.js `kennzahlen` (trois des
//  huit, dans la Lage). Ajouté ici : la traduction de la source de la Lage (verdicts V2 de la copie 17.2 ou du réel, après le
//  filtre des droits) en entrée du tableau, et la qualification 6.2 de chaque pourcentage.
//  Rien d'inventé : une source que la Lage ne lit pas (Schichten-Bestätigung, Nachweise, Verluste, Reserve, Kosten) reste
//  ABSENTE → la ligne dit « nicht gelesen ». Aucun nom de Mitarbeiter, aucune ville, aucun montant de paie, aucun motif
//  d'absence : le tableau ne compte que des heures et des unités.
// ============================================================
import { nichtAllesGeladen, QUELLE } from "../../../../lib/planUngelesen.js"; import { kennzahlenTafel } from "../../modell/tafel64.js"; export { distinkteStunden } from "../../modell/distinkt67.js";   // K-CONCEPT-TAFEL T2 : le moteur 6.7 pour tafelZusatz/distinktKlick.js (seul tafel/ importe les modules de chiffres) import { isoTageLesbar } from "../../../../lib/dates.js";
import { qualifizieren, qualifizierenText, gemeinsamTragfaehig, STANDARD_FRISCHE } from "../../modell/achsen62.js";
import { FRISCHE_TEXT, frische } from "../../modell/messung.js";
import { FELD_JE_QUELLE } from "../../anschluss/quellenZeit.js";   // C2 I148l : le champ du relais de chaque source
import { gleicherUmfang } from "../../modell/audit54.js"; import { verlustKorrekturAn, verlustKorrekturZeilen } from "./verlust1220/verlustKorrektur1220.js";   // §6.4 « Perte établie » (concept:v2_verlust_korrektur_1220, AUS = rien)
import { bedarfsDeckungLuecke } from "../../modell/wahrheit06.js"; export { gewinnMarginalVoll } from "../../modell/wahrheit06.js";   // K-CONCEPT-TAFEL T5 : pour tafelZusatz/gewinnTafel.js (seuls V2Tafel.jsx et tafelWelt.js importent ce module, banc audit06-1219)

const R1 = (x) => Math.round(x * 10) / 10;
const std = (v) => (v && v.segment && Number.isFinite(v.segment.von) && Number.isFinite(v.segment.bis) && v.segment.bis > v.segment.von ? (v.segment.bis - v.segment.von) / 60 : 0);
const quellenVon = (v) => Object.entries((v && v.quellen) || {});
const nichtGelesen = (v) => quellenVon(v).some(([, s]) => s !== "gelesen");
const fehlt = (v) => Array.isArray(v && v.fehlend) && v.fehlend.length > 0;

/** Zuständig et prochaine vérification d'une valeur non mesurée (concept 6.2 « motif, responsable, prochaine vérification »). */
export const STANDARD_UNBEKANNT = Object.freeze({
  verantwortlich: "Disposition",
  naechstePruefung: `beim nächsten Lesen (höchstens alle ${STANDARD_FRISCHE.frischMin} Min.)`,
  quelle: "Zuständig: die Disposition plant die Einsätze (Signale der Planung gehen an sie) ; nächste Prüfung = Lesetakt anschluss/zusatz.js NEU_LESEN_MS",
});

/**
 * La source de la Lage → l'entrée de kennzahlenTafel. Seules les entrées que les verdicts portent vraiment sont remplies :
 *  · bedarf : heures des Einsätze dont l'équipe est complète ÷ heures de tous les Einsätze datés (Basis Plan : aucune
 *    commande indépendante du plan n'est lue) — même règle que la Lage (ansicht/lage/modell.js `kennzahlen`) ;
 *  · dienste : chaque Einsatz daté, « bereit » seulement si toutes les conditions sont vérifiées ; équipes partielles et
 *    sources non lues ventilées ;
 *  · dokumente : un Einsatz est « bestimmbar » si toutes ses sources sont lues.
 *  Les autres (schichten, leistungen, einheiten, reserve, kosten) restent absentes → « nicht gelesen ».
 */
export function tafelEingabe(verdikte = []) {
  const v = (Array.isArray(verdikte) ? verdikte : []).filter(Boolean);
  const mitZeit = v.filter((x) => std(x) > 0);
  const e = {};
  if (mitZeit.length) {
    e.bedarf = { zugeteiltZulaessig: R1(mitZeit.filter((x) => !fehlt(x)).reduce((s, x) => s + std(x), 0)), festBestellt: R1(mitZeit.reduce((s, x) => s + std(x), 0)), quelleUnabhaengig: false };
    e.dienste = mitZeit.map((x) => ({ stunden: R1(std(x)), alleBedingungenGeprueft: x.zustand === "bereit", teilteam: fehlt(x), quelleUnbekannt: nichtGelesen(x) }));
  }
  if (v.length) e.dokumente = v.map((x) => ({ bestimmbar: !nichtGelesen(x) }));
  return e;
}

/**
 * C2-SEUL-A06-6 (concept 6.6, geste 2 « même périmètre ») : les deux pourcentages de Schicht mis côte à côte —
 * Bedarfsdeckung (équipe complète) et Einsatzbereitschaft (toutes les conditions vérifiées) — recalculés sur le MÊME
 * périmètre : dates communes, mêmes sites, mêmes états d'annulation, même version du plan (le Stand lu), dernier maillon
 * commun (« Geplant »). Une source absente → « nicht vergleichbar: <Grund> », jamais 0.
 */
export function umfangVergleich(verdikte = [], stand = null) {
  const mitZeit = (Array.isArray(verdikte) ? verdikte : []).filter(Boolean).filter((x) => std(x) > 0);
  if (!mitZeit.length) return { vergleichbar: false, text: "nicht vergleichbar: keine datierten Einsätze gelesen" };
  const fenster = { von: Math.min(...mitZeit.map((x) => x.segment.von)), bis: Math.max(...mitZeit.map((x) => x.segment.bis)) };
  const seite = (name, glied, zaehlt) => ({ name, fenster, planVersion: stand, letztesGlied: glied,
    schichten: mitZeit.map((x) => ({ id: x.id, segment: x.segment, ort: x.baustelle, storniert: x.storniert === true, stunden: R1(std(x)), zaehlt: zaehlt(x) })) });
  const r = gleicherUmfang(seite("Bedarfsdeckung", "geplant", (x) => !fehlt(x)), seite("Einsatzbereitschaft", "bestaetigt", (x) => x.zustand === "bereit"));
  if (!r.vergleichbar) return { vergleichbar: false, text: `nicht vergleichbar: ${r.fehlt.join(" · ")}` };
  const n = r.umfang.schichten.length;
  return { vergleichbar: true, schichten: n, text: `Gleicher Umfang (${n} ${n === 1 ? "Einsatz" : "Einsätze"}, ${r.umfang.orte.length} ${r.umfang.orte.length === 1 ? "Baustelle" : "Baustellen"}, Stand ${stand}, bis Glied „Geplant“): Bedarfsdeckung ${r.quote.Bedarfsdeckung.text} · Einsatzbereitschaft ${r.quote.Einsatzbereitschaft.text}` };
}

/** Les sources lues par les verdicts (et celles de l'en-tête réel), avec leur état sur le second axe. */
export function quellenStand(verdikte = [], kopfQuellen = {}, lesung = null) {
  const m = new Map();
  for (const x of Array.isArray(verdikte) ? verdikte : []) for (const [k, s] of quellenVon(x)) if (!m.has(k) || s !== "gelesen") m.set(k, s);
  for (const [k, s] of Object.entries(kopfQuellen || {})) if (!m.has(k) || s !== "gelesen") m.set(k, s);
  return [...m].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, s]) => {
    let f = s === "gelesen" ? "frisch" : s === "nicht erlaubt" ? "nicht erlaubt" : s === "veraltet" ? "veraltet" : s === "widerspruch" ? "widerspruch" : "nicht gelesen";
    if (lesung && f === "frisch") f = quelleAlter(k, lesung);   // C2 I148l (fix:v2_tafel_quellen_frische_1219) ; sans `lesung` : inchangé
    return { k, frische: f, text: FRISCHE_TEXT[f] };
  });
}

/** C2 I148l (constat VSK 2, fix:v2_tafel_quellen_frische_1219, concept 6.2 second axe) : l'âge d'une source que le verdict dit
 *  « gelesen » — l'heure de LECTURE de ses champs du relais (`zeiten` = appStandZeiten, la plus ancienne si plusieurs
 *  champs), à défaut `gelesenAm` (celle de la Tafel) ; mêmes seuils que les valeurs (STANDARD_FRISCHE). */
export function quelleAlter(k, { zeiten = {}, gelesenAm = null, jetzt = null } = {}) {
  const t = (FELD_JE_QUELLE[k] || []).map((x) => (zeiten || {})[x]).filter((x) => Number.isFinite(x));
  const am = t.length ? Math.min(...t) : Number.isFinite(gelesenAm) ? gelesenAm : null;
  return frische({ gelesenAm: am, jetzt, frischMin: STANDARD_FRISCHE.frischMin, veraltetMin: STANDARD_FRISCHE.veraltetMin });
}

/** C2-RELECTURE-ECRANS : les champs de l'état que la Lage lit (anschluss/appStand.js FELDER) — leur heure de LECTURE. */
export const LAGE_FELDER = Object.freeze(["weeks", "sd", "verf", "antraege", "qualis", "week"]);
/** L'heure de lecture (minute epoch) de la source de la Lage : la PLUS ANCIENNE des références reçues ; rien → null. */
export function lageGelesenAm(zeiten = {}) {
  const m = LAGE_FELDER.map((k) => (zeiten || {})[k]).filter((x) => Number.isFinite(x));
  return m.length ? Math.min(...m) : null;
}

const zahlAus = (t) => { const n = Number(String(t || "").replace(/[^\d,.-]/g, "").replace(",", ".")); return Number.isFinite(n) && /\d/.test(String(t || "")) ? n : null; };

/**
 * Tout ce que l'écran montre. `quelle` = { verdikte, kopie, jetzt, stand, quellen } (la même que la Lage).
 * `o.luecke` (C2-AUDIT-06, A06-3, concept 6.4) : true seulement si la clé concept:v2_wahrheit06_1219 est « an » → la ligne
 * Bedarfsdeckung dit aussi la couverture manquante (« fehlende Deckung: 20 Std. »). Absent/false → sortie identique à avant.
 * @returns { kopie, stand, umfang, zeilen (8, ordre du concept), prozente (Dokumentdeckung comprise), achsen, tragfaehig, quellen, gelesen }
 */
export function tafelBild(quelle = {}, { luecke = false, umfang54 = false, quellenFrische = false } = {}) {
  const verdikte = Array.isArray(quelle.verdikte) ? quelle.verdikte : [];
  const jetzt = Number.isFinite(quelle.jetzt) ? quelle.jetzt : null;
  // C2-RELECTURE-ECRANS : l'heure de LECTURE de la source (réel : appStandZeiten), pas l'horloge de l'écran — sinon une
  // valeur lue il y a 2 Std. reste « aktuell ». Copie : son instant fixe. Réel sans heure de lecture : « nicht gelesen ».
  const gelesenAm = Number.isFinite(quelle.gelesenAm) ? quelle.gelesenAm : quelle.kopie ? jetzt : null;
  const eingabe = tafelEingabe(verdikte); const vk = verlustKorrekturAn() ? verlustKorrekturZeilen(quelle, eingabe) : null;   // 6.4 : clé AUS ou rien lu → null, la ligne d'avant
  const t = kennzahlenTafel(eingabe, jetzt); if (vk) t.zeilen = t.zeilen.map((z) => (z.key === "verlust" ? vk(z) : z)); if (Array.isArray(quelle.schichten)) { const b = kennzahlenTafel({ schichten: quelle.schichten }, jetzt).zeilen.find((z) => z.key === "bestaetigung"); t.zeilen = t.zeilen.map((z) => (z.key === "bestaetigung" ? b : z)); t.prozente = t.prozente.map((z) => (z.key === "bestaetigung" ? b : z)); } if (Array.isArray(quelle.leistungen)) { const n = kennzahlenTafel({ leistungen: quelle.leistungen }, jetzt).zeilen.find((z) => z.key === "nachweis"); const nz = quelle.nachweisText ? { ...n, satz: `${n.satz} · ${quelle.nachweisText}` } : n; t.zeilen = t.zeilen.map((z) => (z.key === "nachweis" ? nz : z)); t.prozente = t.prozente.map((z) => (z.key === "nachweis" ? nz : z)); }   // C2-NICHT-GELESEN P2 : sans `schichten`, rien
  if (luecke === true && eingabe.bedarf) {
    const l = bedarfsDeckungLuecke(eingabe.bedarf);
    const text = l.fehlendStunden == null ? "fehlende Deckung: nicht gemessen" : `fehlende Deckung: ${String(l.fehlendStunden).replace(".", ",")} Std.`;
    t.zeilen = t.zeilen.map((z) => (z.key === "bedarf" ? { ...z, fehlendeDeckung: l.fehlendStunden, satz: `${z.satz} · ${text}` } : z));
    t.prozente = t.prozente.map((z) => (z.key === "bedarf" ? t.zeilen.find((x) => x.key === "bedarf") : z));
  }
  const quellenBasis = quellenStand(verdikte, quelle.quellen);
  // C2 I148l : `quellenFrische` true seulement si fix:v2_tafel_quellen_frische_1219 est « an » ; sinon les puces d'avant.
  const quellen = quellenFrische === true ? quellenStand(verdikte, quelle.quellen, { zeiten: quelle.zeiten, gelesenAm, jetzt }) : quellenBasis;
  const gelesen = quellenBasis.filter((q) => q.frische === "frisch").map((q) => q.k);
  const umfang = quelle.kopie ? "Kopie 17.2 · alle Daten erfunden" : !verdikte.length && nichtAllesGeladen(QUELLE.plan) ? "Einsätze dieser Woche nicht gelesen" : `${verdikte.length} ${verdikte.length === 1 ? "Einsatz" : "Einsätze"} dieser Woche (gelesener Umfang)`;
  const stand = quelle.stand ? String(quelle.stand) : null;
  const achsen = t.prozente.map((z) => {
    const gemessen = z.zustand === "gemessen";
    const q = qualifizieren({
      wert: gemessen ? zahlAus(z.quote) : null, einheit: "%", art: "gemessen",
      quelle: gelesen.join(", ") || null, stand, umfang,
      motiv: z.zustand === "nicht_gelesen" ? "Quelle nicht gelesen" : z.zustand === "ohne_bezug" ? "ohne Bezug" : "kein Wert berechenbar",
      verantwortlich: STANDARD_UNBEKANNT.verantwortlich, naechstePruefung: STANDARD_UNBEKANNT.naechstePruefung,
    }, { gelesenAm: gemessen && stand ? gelesenAm : null }, jetzt);
    return { key: z.key, name: z.name, text: qualifizierenText(q), frische: q.frische, frischeText: q.frischeText, traegt: q.traegtEntscheidung, grund: q.grund, art: q.art };
  });
  const tragfaehig = gemeinsamTragfaehig(achsen.map((a, i) => ({ name: a.name, q: { traegtEntscheidung: a.traegt, grund: a.grund, frischeText: achsen[i].frischeText } })));
  // C2-SEUL-A06-6 : `umfang54` true seulement si la clé concept:v2_audit54_1219 est « an » ; sinon aucun champ ajouté.
  const extra54 = umfang54 === true ? { gleicherUmfang: umfangVergleich(verdikte, stand) } : {}; if (extra54.gleicherUmfang) extra54.gleicherUmfang.text = isoTageLesbar(extra54.gleicherUmfang.text);   // CSS-TELEFON 24.12. : « Stand 24.12.2026 », jamais le jour ISO
  return { ...extra54, kopie: !!quelle.kopie, stand: stand || "nicht gelesen", umfang, zeilen: t.zeilen, prozente: t.prozente, achsen, tragfaehig, quellen, schwellen: { frischMin: STANDARD_FRISCHE.frischMin, veraltetMin: STANDARD_FRISCHE.veraltetMin } };
}
