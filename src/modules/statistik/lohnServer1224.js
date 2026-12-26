// ============================================================
//  24.12.2026 (COORD, 17:56) — LA SOMME DES LOHNKOSTEN SE REFAIT SUR LE SERVEUR.
//  Mesuré en production : la photo de l'année datait de huit jours, celle de novembre du 18.11 : elle ne naissait que si une personne
//  avec les taux ouvrait la Rentabilität. Ici le même calcul, par les MÊMES fonctions que l'écran (buildGeld → rentabilitaetGesamt →
//  mitFirmenSeaue → agregatVon), sans écran ni hook : un mois et ses semaines. L'année et les trimestres sont la somme des mois
//  (public.lohnkosten_server_ablegen). Il rend des sommes par Baustelle en centimes, jamais un nom ni un taux.
//  Une source qui manque : il lève, rien n'est déposé (jamais une somme trop basse).
//  `lesen(key, repli)` = sGet ; `weeks` = semaines dépliées. Paquet du serveur : scripts/lohn-server-buendel-1224.mjs.
// ============================================================
import { normSd, lohnStamm, grundlohnAm } from "../../lib/lohn.js"; import { namensSchluessel } from "../../lib/format.js"; import { istBuero } from "../../lib/einsatzbereich.js";
import { verschmelzen } from "../../lib/lohnsaetze.js";
import { buildGeld, normFin } from "../../lib/geld.js";
import { azkAuszahlungEinstellungen } from "../lohn/azkAuszahlungRegel.js";
import { lohnQuellenLesen } from "./lohnPforte.js";
import { rentabilitaetGesamt, mitFirmenSeaue, lohnDatenFehlenIn, lohnOhneSatz } from "./firmenkosten.js";
import { agregatVon } from "./lohnkosten.js";
import { periodenKey, inPeriode } from "./logic.js"; import { namenGrund } from "./namenGrund1225.js";

/** Tout ce que la paie lit. Le serveur les donne ; il surveille leur date (migration 20261224009200). */
export const LOHN_SERVER_QUELLEN = Object.freeze(["app:stammdaten", "state:lohnsaetze", "state:lohnkonfig", "state:lohnsonderfall", "state:ist", "state:anwesen", "state:durchfuehrung", "state:antraege",
  "state:conf", "state:conf2", "state:zeitbefunde", "state:verwaltung", "state:buero", "state:buerokonfig", "state:nachweis", "state:azkkorrektur", "state:azkeinstellungen", "state:monatsabschluss"]);
const p2 = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;
const plus = (tag, n) => { const d = new Date(`${tag}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
export const istMonat = (m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(m || ""));
const letzter = (monat) => { const [j, m] = monat.split("-").map(Number); return iso(new Date(Date.UTC(j, m, 0, 12))); };

/** Les semaines dont le mois a besoin : les siennes, et 14 avant lui (moyenne de 13 semaines du Urlaub, Krank). AZK payé : toute la chaîne, depuis novembre de l'an passé au moins. */
export function planFenster(monat, sd = null) {
  let von = plus(`${monat}-01`, -14 * 7 - 6);
  if (sd && azkAuszahlungEinstellungen(sd).abbauBezahlt) { const kette = `${+monat.slice(0, 4) - 1}-11-01`; if (kette < von) von = kette; }
  return { von, bis: plus(letzter(monat), 7) };
}

/** Les semaines ISO du mois : celles dont le jeudi y tombe. → un jour de chacune */
export function wochenDesMonats(monat) {
  const aus = []; for (let t = `${monat}-01`; t <= letzter(monat); t = plus(t, 1)) if (new Date(`${t}T12:00:00Z`).getUTCDay() === 4) aus.push(t);
  return aus;
}

async function quellenAus(lesen) {
  const [antraege, vw, buero, bueroKonfig, merk, azkK, azkE, sonder] = await Promise.all([lesen("state:antraege", []), lesen("state:verwaltung", {}), lesen("state:buero", []), lesen("state:buerokonfig", {}),
    lesen("state:nachweis", {}), lesen("state:azkkorrektur", []), lesen("state:azkeinstellungen", []), lesen("state:lohnsonderfall", null)]);
  const liste = (x) => (Array.isArray(x) ? x : []);
  return { ...(sonder && typeof sonder === "object" && !Array.isArray(sonder) ? { sonderfaelle: sonder } : {}), antraege: liste(antraege), schulungen: liste(vw && vw.schulungen),
    buero: liste(buero).filter((e) => e && !e.geloescht), bueroKonfig: bueroKonfig || {}, azk: { merk: merk || {}, azkKorrekturen: liste(azkK), azkEinstellungen: liste(azkE) } };
}

/** 25.12.2026 (COORD, 03:02 : « 8 sans taux en octobre ») — warum jemand mit Stunden keinen Stundensatz hat. Dieselben Personen wie firmenkosten.js#lohnOhneSatz, nur gezählt, nie genannt :
 *  `schreibweise`, `geloescht`, `firma`, `platzhalter`, `unbekannt` : der Name aus dem Plan steht weder im Personal noch bei den Ausgetretenen (namenGrund1225.js) ; `spaeter` : der Satz gilt erst ab einem späteren Tag ; `buero` : Büro-Personal auf einer Baustelle ; `leer` : im Personal, kein Satz eingetragen. */
export function ohneSatzGrund(geld, sd, { periode, anker, heute }) {
  const aus = { schreibweise: 0, geloescht: 0, firma: 0, platzhalter: 0, unbekannt: 0, spaeter: 0, buero: 0, leer: 0 }, gesehen = new Set(), net = geld.netBy || {}, rate = geld.rateBy || {};
  for (const e of geld.all || []) {
    if (!e || !(+net[e.id] > 0) || +rate[e.id] > 0 || !inPeriode(e.date || e.datum, periode, anker)) continue;
    const k = namensSchluessel(e.name); if (gesehen.has(k)) continue; gesehen.add(k);
    const st = lohnStamm(sd, e.name), ma = st && st.ma;
    aus[!ma ? namenGrund(sd, e.name, e.maId).grund : grundlohnAm(st.sd, ma.id, heute) > 0 ? "spaeter" : istBuero(ma) ? "buero" : "leer"] += 1;
  }
  return aus;
}

/** Ce que seule une personne répare : la même demande donnerait la même réponse (kern.js : état lisible, plus d'erreur du serveur). */
export const OHNE_SAETZE = "Kein Lohnsatz eingetragen", OHNE_QUELLE = "Stammdaten oder Lohnsätze nicht gelesen";
const satzDa = (sd, tage) => (sd.mitarbeiter || []).some((m) => m && tage.some((t) => t && grundlohnAm(sd, m.id, t) > 0));

/** → { perioden: { "2026-11": { Baustelle: centimes, "#ohneBaustelle:…": centimes }, "2026-W45": … }, einsaetze, ohneSatz, ohneSatzGrund } */
export async function lohnkostenMonat({ monat, weeks, lesen, heute }) {
  if (!istMonat(monat)) throw new Error("Monat nicht lesbar");
  const [sdRoh, saetze, istRoh] = await Promise.all([lesen("app:stammdaten", null), lesen("state:lohnsaetze", null), lesen("state:ist", {})]);
  if (!sdRoh || !saetze) throw new Error(OHNE_QUELLE);
  const sd = normSd(verschmelzen(sdRoh, saetze)), data = { weeks, stammdaten: sd }, ist = istRoh || {};
  const { befund, lohnZaehlt } = await lohnQuellenLesen(lesen, data, { heute });
  if (!befund || !lohnZaehlt) throw new Error("Ist-Zeiten oder Lohn-Regeln nicht gelesen");
  const quellen = await quellenAus(lesen);
  const geld = buildGeld(data, normFin(null), { fuelwk: {}, rechnreg: { rows: [] }, ist, befund, lohnZaehlt, planGemerkt: true });
  // 26.12.2026 : « aucun taux » se juge UNE fois, sur le barème lui-même. Un mois sans une heure payée (rien de confirmé, ou personne de ce mois
  // n'a de taux) est un zéro, déposé avec `ohneSatz` : refusé, il revenait tous les quarts d'heure et son année n'était jamais écrite.
  if (lohnDatenFehlenIn(geld, { zeilen: geld.all }) && !satzDa(sd, [heute, letzter(monat)])) throw new Error(OHNE_SAETZE);
  const eine = (periode, anker) => {
    const res = rentabilitaetGesamt({ geld, st: { alleKosten: [] }, periode, anker });
    const { lohnSeaue } = mitFirmenSeaue(res, { geld, sd, quellen, periode, anker, ist, befund });
    if (!lohnSeaue) throw new Error("Lohn ohne Baustelle nicht gerechnet");
    return agregatVon(res.zeilen, lohnSeaue);
  };
  const perioden = { [monat]: eine("monat", `${monat}-15`) };
  for (const t of wochenDesMonats(monat)) perioden[periodenKey(t, "woche")] = eine("woche", t);
  return { perioden, einsaetze: geld.all.length, ohneSatz: lohnOhneSatz(geld, { periode: "monat", anker: `${monat}-15` }), ohneSatzGrund: ohneSatzGrund(geld, sd, { periode: "monat", anker: `${monat}-15`, heute }) };
}
