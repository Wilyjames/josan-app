// ============================================================
//  V2 · PERSONAL · ersteSchicht.js (compte 3, lot c3/v2-erste-schicht-bedingungen-1220, 20.12.2026)
//  Concept §12.1, tableau, ligne « Nouvelle personne » (l. 895, 12-12) : le dossier se clôt quand « les conditions réellement
//  exigées pour la première mission sont remplies ». Clé concept:v2_erste_schicht_bedingungen_1220 (AUS).
//  Avant : seul l'événement `aufnahme` existait (propagation/ereignisse.js), sans aucune liste de conditions.
//
//  Sources RÉELLES, déjà lues et déjà jugées par le moteur V2 (personal/motor.js `personalPruefen`, via anschluss/echt.js `lauf`) :
//   · la 1re Schicht de la personne = sa première Zuteilung du plan réel (Wochenplan), par le début du segment ;
//   · pour ce poste, le jugement du moteur sur CETTE personne (`kandidaten[].gruende`) : Qualifikationen (titres),
//     Mitarbeiter-Dokumente, Abwesenheiten / Schulungen / Verfügbarkeit, plan (chevauchement, repos, Baustelle) ;
//   · l'état de lecture de chaque source (`verdikt.quellen`) : une source non lue → « nicht gelesen ».
//  La personne est rattachée au fait du serveur par le MÊME identifiant que l'émetteur (zwillingZustand/n3Emittenten1213.js
//  `ficheEreignis` : objektRef = kurzHash(`person|${id}`)), jamais par un nom.
//  Les points du catalogue sans source lue en V2 (Konto, Rolle, Ausrüstung, Zugang, Unterweisung) : « nicht gelesen ».
//  Écran : jamais un nom, un id, une Baustelle ni un lieu ; jamais un motif d'absence (seulement « Abwesend ») ; jamais un montant.
//  PUR : aucune lecture, aucune écriture, aucune horloge.
// ============================================================
import { kurzHash } from "../../zwillingZustand/kurzHash.js";
import { FUNKTIONS_KATALOG, funktionsLabel } from "../../../lib/funktionen.js";

export const V2_ERSTE_SCHICHT_SCHALTER = "concept:v2_erste_schicht_bedingungen_1220";
/** La clé, lue dans la carte read_from déjà lue (aucune lecture de plus). Seul « an » allume. */
export function ersteSchichtAn(karte) {
  try { return !!karte && typeof karte === "object" && karte[V2_ERSTE_SCHICHT_SCHALTER] === "an"; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (x) => (Array.isArray(x) ? x : []);
export const NICHT_GELESEN = "nicht gelesen";
/** Les points du catalogue (ereignisse.js `aufnahme.pruefen`) qu'aucune source V2 ne lit aujourd'hui. */
export const OHNE_QUELLE = Object.freeze(["Konto", "Rolle", "Ausrüstung", "Zugang", "Unterweisung"]);

/** Un dossier dont une cause est « Aufnahme » (nouvelle personne). */
export const aufnahmeDossier = (d) => !!d && (d.ursachen || []).some((u) => u && u.typ === "aufnahme");
/** La « quelle » du dossier V2 d'une personne (même règle que l'émetteur du serveur). */
export const personQuelle = (id) => `person:${kurzHash(`person|${txt(id)}`)}`;

/** Écriture officielle d'une fonction (même règle que anschluss/echt.js `funktionR2`) ; inconnue → « eine Funktion ». */
const funktionWort = (code) => (FUNKTIONS_KATALOG.some((f) => f.code === String(code)) ? funktionsLabel(code) : "eine Funktion");
const BERLIN = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
/** Minutes (depuis 1970) → « TT.MM.JJJJ, hh:mm Uhr » (heure de Berlin) ; illisible → null. */
export function schichtZeit(min) {
  if (!Number.isInteger(min)) return null;
  const t = Object.fromEntries(BERLIN.formatToParts(new Date(min * 60000)).map((x) => [x.type, x.value]));
  return t.day && t.month && t.year && t.hour && t.minute ? `${t.day}.${t.month}.${t.year}, ${t.hour}:${t.minute} Uhr` : null;
}

const QUALI_NEIN = new Set(["FUNKTION_FEHLT", "SCHEIN_ABGELAUFEN"]);
const QUALI_OFFEN = new Set(["NACHWEIS_OFFEN", "NACHWEIS_ABGELAUFEN_OFFEN", "NACHWEIS_FEHLT_OFFEN"]);
const TAG_NICHT = new Set(["NICHT_VERFUEGBAR", "AUSSERHALB_VERFUEGBARKEIT"]);
const PLAN_NEIN = { DOPPELT_EINGEPLANT: "zur selben Zeit zweimal eingeteilt", ANDERWEITIG_EINGEPLANT: "zur selben Zeit schon anderswo eingeplant", RUHE: "zu wenig Ruhe zur nächsten Schicht", BAUSTELLE_NICHT_ZUGELASSEN: "für diesen Einsatzort nicht vorgesehen" };
const gelesen = (q, name) => !!q && q[name] === "gelesen";

/** Les conditions d'UN poste, à partir des motifs du moteur pour cette personne et de l'état de lecture des sources. */
export function bedingungenAusUrteil({ funktion, gruende = [], quellen = {}, doppelt = false }) {
  const g = new Set(liste(gruende));
  if (doppelt) g.add("DOPPELT_EINGEPLANT");
  const f = funktionWort(funktion);
  const b = [];
  // ① le titre (Qualifikationen)
  if (g.has("SCHEIN_NICHT_GELESEN") || !gelesen(quellen, "Qualifikationen")) b.push({ name: `Nachweis für ${f}`, stand: NICHT_GELESEN });
  else if ([...QUALI_NEIN].some((c) => g.has(c))) b.push({ name: `Nachweis für ${f}`, stand: "nicht erfüllt" });
  else if ([...QUALI_OFFEN].some((c) => g.has(c))) b.push({ name: `Nachweis für ${f}`, stand: "offen", hinweis: "noch zu prüfen" });
  else b.push({ name: `Nachweis für ${f}`, stand: "erfüllt" });
  // ② les documents (Mitarbeiter-Dokumente)
  if (!gelesen(quellen, "Mitarbeiter-Dokumente")) b.push({ name: `Dokumente für ${f}`, stand: NICHT_GELESEN });
  else b.push({ name: `Dokumente für ${f}`, stand: g.has("DOSSIER_GESPERRT") ? "nicht erfüllt" : "erfüllt" });
  // ③ le jour (Abwesenheiten, Schulungen, Verfügbarkeit ; les trois lues, sinon « nicht gelesen ») — jamais un motif : « Abwesend »
  if (g.has("GESPERRT")) b.push({ name: "Einsatztag", stand: "nicht erfüllt", hinweis: "Abwesend" });
  else if ([...TAG_NICHT].some((c) => g.has(c))) b.push({ name: "Einsatztag", stand: "nicht erfüllt", hinweis: "nicht verfügbar" });
  else if (!gelesen(quellen, "Abwesenheiten") || !gelesen(quellen, "Schulungen") || !gelesen(quellen, "Verfügbarkeit")) b.push({ name: "Einsatztag", stand: NICHT_GELESEN });
  else if (g.has("VERFUEGBARKEIT_OFFEN")) b.push({ name: "Einsatztag", stand: "offen", hinweis: "Verfügbarkeit nicht erklärt" });
  else b.push({ name: "Einsatztag", stand: "erfüllt" });
  // ④ le plan (double Einteilung du Wochenplan, chevauchement, repos, Baustelle) — sans nom de lieu
  const plan = Object.keys(PLAN_NEIN).filter((c) => g.has(c));
  b.push(plan.length ? { name: "Einteilung", stand: "nicht erfüllt", hinweis: plan.map((c) => PLAN_NEIN[c]).join(", ") } : { name: "Einteilung", stand: "erfüllt" });
  return b;
}

/**
 * Les conditions de la 1re Schicht d'une nouvelle personne. → { dossierId, zu, gelesen, text, bedingungen } ; pas un dossier « Aufnahme » → null.
 * @param lauf  { a, r } du calcul de la semaine (anschluss/echt.js `lauf`) : a.eingabe.ressourcen, a.eingabe.zuteilungen, r.verdikte.
 */
export function ersteSchichtBedingungen(d, { lauf = null } = {}) {
  if (!aufnahmeDossier(d)) return null;
  const a = lauf && lauf.a && lauf.a.eingabe ? lauf.a.eingabe : null;
  const verdikte = lauf && lauf.r ? liste(lauf.r.verdikte) : null;
  const fertig = (bedingungen, kopf) => {
    const zu = bedingungen.length > 0 && bedingungen.every((x) => x.stand === "erfüllt");
    const istGelesen = bedingungen.every((x) => x.stand !== NICHT_GELESEN);
    const teile = bedingungen.map((x) => `${x.name}: ${x.stand}${x.hinweis ? ` (${x.hinweis})` : ""}`);
    return { dossierId: d.id, zu, gelesen: istGelesen, text: `${kopf} · ${zu ? "Bedingungen erfüllt" : "Bedingungen offen"}: ${teile.join("; ")}`, bedingungen };
  };
  const ohneQuelle = { name: OHNE_QUELLE.join(", "), stand: NICHT_GELESEN };
  if (!a || !verdikte) return fertig([{ name: "Erster Einsatz", stand: NICHT_GELESEN }, ohneQuelle], "Erster Einsatz: nicht gelesen");
  const person = liste(a.ressourcen).find((x) => x && x.typ === "person" && txt(x.id) && personQuelle(x.id) === d.quelle);
  if (!person) return fertig([{ name: "Person im Wochenplan", stand: NICHT_GELESEN }, ohneQuelle], "Erster Einsatz: nicht gelesen");
  const erste = liste(a.zuteilungen).filter((z) => z && z.ressourceId === person.id && z.segment && Number.isInteger(z.segment.von))
    .sort((x, y) => x.segment.von - y.segment.von || (txt(x.engagementId) < txt(y.engagementId) ? -1 : 1))[0] || null;
  if (!erste) return fertig([{ name: "Erster Einsatz", stand: "offen", hinweis: "noch nicht eingeplant" }, ohneQuelle], "Erster Einsatz: noch nicht eingeplant");
  const kopf = `Erster Einsatz: Schicht ${schichtZeit(erste.segment.von) || "(Datum nicht gelesen)"}`;
  const v = verdikte.find((x) => x && x.engagementId === erste.engagementId) || null;
  const posten = v && v.detail ? liste(v.detail.teams).flatMap((t) => liste(t && t.posten)).filter((p) => p && p.funktion === String(erste.rolle || "")) : [];
  const urteil = posten.map((p) => liste(p.kandidaten).find((k) => k && k.ressourceId === person.id)).find(Boolean) || null;
  if (!v || !urteil) return fertig([{ name: `Prüfung für ${funktionWort(erste.rolle)}`, stand: NICHT_GELESEN }, ohneQuelle], kopf);
  const doppelt = liste(lauf.r.konflikte).some((x) => x && x.code === "DOPPELT_EINGEPLANT" && x.ressourceId === person.id && liste(x.engagementIds).includes(erste.engagementId));   // motor.js normalisieren : un id, deux postes simultanés
  return fertig([...bedingungenAusUrteil({ funktion: erste.rolle, gruende: urteil.gruende, quellen: v.quellen || {}, doppelt }), ohneQuelle], kopf);
}
