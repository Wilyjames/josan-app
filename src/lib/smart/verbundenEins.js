// ============================================================
//  S4-VERBUNDEN · 23.12.2026 — « VERBUNDEN », LES HUIT OBJETS AU COMPLET (et, le 24.12., quatre de plus : haus, fahrt, projekt, artikel).
//  (Concept Assistent V5 + SMART §2.4 ; ordre du Chef du 23.12., « à 100 % ».)
//
//  CE FICHIER EST PUR : aucune lecture, aucun React, aucune horloge (le jour vient de `welt.jetzt`). Il range en
//  GROUPES ce que les fonctions de la maison disent déjà ; il n'établit aucun fait. Les lecteurs justes de
//  `verbunden.js` sont repris tels quels (`ausBasis`) ; ceux qui manquaient (Fahrten, Einweisungen, Ketten, Ruhezeit
//  danach, Nachweise am Tag, Fassungen, Abschluss, Belege, wer ein Dokument braucht) sont écrits ici.
//
//  UN GROUPE dit ce qu'il lui faut (`q`) : c'est la liste des sources que le volet ira chercher à l'ouverture, et rien
//  d'autre. QUATRE ÉTATS : `voll`, `leer` (lu, rien), `fehlt` (pas lu), `gesperrt` (ce profil n'a pas l'écran).
//
//  UNE LIGNE = `{ text, haupt, wann, neben, zahl, ton, ziel }`. `text` est une clé allemande SANS nombre ni nom ;
//  les noms et les nombres voyagent à côté. `ziel` ouvre l'endroit exact : `{ view, weekTag, bi }` (Kasten),
//  `{ view, such, extra }` (la ligne d'une liste), `{ akte }` (l'Akte d'une Baustelle).
//
//  PAIE : ni lue ni montrée. Le groupe « Lohn » est un lien, pour qui a déjà l'écran.
//  Clé `josan:zwilling_eins_1223` (AUS : `verbunden.js` et le volet d'hier).
// ============================================================
import { verbundenFuer } from "./verbunden.js";
import { geplanteSchicht, zusatzZusammenfassen } from "../woche.js";
import { weekEinsaetzeGemerkt } from "../weekEinsaetzeCache.js";
import { gleicherName, clean } from "../format.js";
import { dayDate, isoDay, berlinTag } from "../dates.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../arbzg.js";
import { wochenStatus } from "../../modules/bestaetigung/logic.js";
import { maPlanbar, istVoraussetzung, funktionenVon } from "../../modules/verwaltung/logic.js";
import { lnDossier, dossierMeta } from "../../modules/ln/dossier.js";
import { boxKey } from "../../modules/ln/management.js";
import { belegFehlt } from "../../modules/kraftstoff/logic.js";
import { antragOffen, statusInfo } from "../../modules/antraege/logic.js";
import { belegungAm } from "../../modules/unterkunft/logic.js";
import { fahrzeugFuerMitarbeiterAm, mitarbeiterFuerFahrzeugAm } from "../../modules/fuhrpark/logic.js";
import { gehoertZuProjekt } from "../../modules/projekte/logic.js";
import { bestandJeBaustelle, DRAUSSEN_STATUS } from "../../modules/material/logic.js";
import { nkStatus } from "../audit/nichtkonformitaeten.js";
import { ketteWartetAuf, KETTE_KOMPASS_DEFINITIONEN } from "../ketten/ketteKompass.js";
import { SCHRITT_WORT, KETTE_STAND_WORT } from "../../modules/ketten/wortlaut.js";
import { DROLE_LABEL } from "../roles.js";
import { entscheidungenFuer } from "../entscheidungen.js";
import { betrifftSchicht } from "../kompass.js";
import { PRUEF_URSACHE } from "../../modules/lohn/pruefassistent.js";
import { dossierFuer } from "./dossier.js";

const txt = (v) => clean(v == null ? "" : String(v));
const klein = (v) => txt(v).toLowerCase();
const liste = (v) => (Array.isArray(v) ? v : []);
const da = (w, k) => !!w && w[k] !== undefined && w[k] !== null;
const MAX = 4;

/** Une ligne. `ton` : "rot" (à régler), "gelb" (à regarder), "ok", ou null. */
const zeile = (text, { haupt = "", wann = "", neben = [], zahl = null, ton = null, ziel = null } = {}) => ({
  text, haupt: txt(haupt), wann: txt(wann), neben: neben.map(txt).filter(Boolean),
  zahl: Number.isFinite(zahl) ? zahl : null, ton, ziel,
});
/** Au plus MAX lignes ; le reste se compte, il ne disparaît pas. */
const kurz = (alle, max = MAX) => (alle.length <= max ? alle
  : [...alle.slice(0, max), zeile("weitere", { zahl: alle.length - max, ziel: alle[max].ziel })]);

const heuteVon = (w) => {
  const j = w && w.jetzt;
  if (typeof j === "string" && /^\d{4}-\d{2}-\d{2}$/.test(j)) return j;
  return berlinTag(j || new Date()) || "";
};
const plusTage = (iso, n) => {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

// ------------------------------------------------------------
//  LE PLAN, MIS À PLAT UNE FOIS par liste de semaines (plusieurs groupes le lisent).
// ------------------------------------------------------------
const flach = new WeakMap();
export function planEinsaetze(weeks) {
  if (!Array.isArray(weeks)) return [];
  if (flach.has(weeks)) return flach.get(weeks);
  const out = [];
  for (const w of weeks) {
    if (!w) continue;
    for (const e of weekEinsaetzeGemerkt(w)) {
      if (!geplanteSchicht(e)) continue;
      const D = w.blocks && w.blocks[e.block] && w.blocks[e.block].days && w.blocks[e.block].days[e.tag];
      const d = w.monday ? dayDate(w.monday, e.tag) : null;
      out.push({ ...e, w, sid: txt(e.sid) || txt(D && D.sid), iso: d ? isoDay(d) : "", weekTag: w.tag,
        zeit: txt(D && D.uhrzeit), baustelle: txt(e.baustelle) });
    }
  }
  out.sort((a, b) => (a.iso + a.zeit).localeCompare(b.iso + b.zeit));
  flach.set(weeks, out);
  return out;
}
const kasten = (e) => ({ view: "plan", weekTag: e.weekTag, bi: e.block });
const dieser = (e, sid) => txt(e.sid) === sid || txt(e.id) === sid;

const maVon = (w, name) => liste(w.stammdaten && w.stammdaten.mitarbeiter).find((m) => m && gleicherName(m.name, name)) || null;
const nameVon = (w, id) => txt((liste(w.stammdaten && w.stammdaten.mitarbeiter).find((m) => m && m.id === id) || {}).name);
/** La fiche d'une personne, sur sa ligne ; sans identifiant, pas de clic. */
const personZiel = (w, name) => {
  const m = maVon(w, name);
  return m && m.id ? { view: "dokumente", such: `mitarbeiter:${m.id}`, extra: { view: "dokumente", personId: m.id } } : null;
};
const lnZiel = (weekTag, bi) => ({ view: "ln", such: `box:${boxKey(weekTag, bi)}`, extra: { seg: "zeitraum" }, weekTag });
const hausZiel = (id) => (txt(id) ? { view: "unterkunft", such: "haus:fokus", extra: { seg: "haeuser", hausId: txt(id) } } : { view: "unterkunft" });
const fzZiel = (view, id) => ({ view, fuhrpark: txt(id) || null });

// ------------------------------------------------------------
//  LES LECTEURS PARTAGÉS
// ------------------------------------------------------------
function schichten(w, trifft, { mitName = false } = {}) {
  const heute = heuteVon(w);
  const alle = planEinsaetze(w.weeks).filter((e) => e.iso >= heute && trifft(e));
  return kurz(alle.map((e) => zeile(mitName ? "eingeplant" : "Schicht", {
    haupt: mitName ? e.name : e.baustelle, wann: e.iso, neben: [e.zeit, e.funktion, mitName ? e.baustelle : ""], ziel: kasten(e) })));
}

/** Les covoiturages VALIDÉS (la même source que la marque F / M du Wochenplan), à partir d'aujourd'hui. */
function fahrten(w, trifft) {
  const heute = heuteVon(w);
  const alle = liste(w.fahrgemeinschaften).filter((f) => f && txt(f.datum) >= heute
    && (f.status === "Bestätigt" || f.status === "Problem") && trifft(f))
    .sort((a, b) => txt(a.datum).localeCompare(txt(b.datum)));
  return kurz(alle.map((f) => zeile(f.status === "Problem" ? "Fahrt mit Problem" : "Fahrt", {
    haupt: txt(f.baustelle), wann: txt(f.datum),
    neben: [f.fahrer && f.fahrer.name, f.kennzeichen], zahl: 1 + liste(f.mitfahrer).length,
    ton: f.status === "Problem" ? "rot" : null, ziel: { view: "fahrgemeinschaft" } })));
}
const sitztIn = (f, name) => [f.fahrer, ...liste(f.mitfahrer)].some((p) => p && gleicherName(p.name, name));

/** Les chaînes ouvertes : l'étape en cours et qui elle attend. */
function ketten(w, trifft) {
  const offen = liste(w.ketten).filter((k) => k && !k.abgebrochen && !["erledigt", "abgebrochen"].includes(txt(k.stand)) && trifft(k.kontext || {}, k));
  return kurz(offen.map((k) => {
    const x = k.kontext || {};
    const wer = ketteWartetAuf(KETTE_KOMPASS_DEFINITIONEN[txt(k.kette)] || null, k, {});
    const schritt = wer ? SCHRITT_WORT[`kette.schritt.${wer.schritt}`] || "Kette läuft" : KETTE_STAND_WORT[txt(k.stand)] || "Kette läuft";
    return zeile(schritt, { haupt: txt(x.abwesender) || txt(x.baustelle) || txt(x.name), wann: txt(x.datum) || (wer && berlinTag(wer.seit)) || "",
      neben: [wer && wer.wer ? DROLE_LABEL[wer.wer] || wer.wer : ""], ton: "gelb",
      ziel: txt(x.weekTag) && x.block != null && x.block !== "" ? { view: "plan", weekTag: txt(x.weekTag), bi: Number(x.block) }
        : (txt(x.baustelleKey) ? { akte: txt(x.baustelleKey) } : null) });
  }));
}

function haeuserAm(w, trifft, tage) {
  const out = [];
  for (const u of liste(w.unterkuenfte)) {
    if (!u || u.deletedAt) continue;
    const namen = new Set();
    for (const t of tage) for (const b of belegungAm(u, t)) if (b && trifft(b)) namen.add(txt(b.name));
    if (namen.size) out.push({ u, namen: [...namen] });
  }
  return out;
}

function antraegeVon(w, name) {
  return kurz(liste(w.antraege).filter((a) => a && !a.deletedAt && gleicherName(a.name, name) && antragOffen(a.status))
    .map((a) => zeile(txt(statusInfo(txt(a.status)).label) || "offen", { haupt: ANTRAG_WORT[txt(a.typ)] || "Antrag", wann: txt(a.von).slice(0, 10),
      neben: [], ton: "gelb", ziel: ["urlaub", "krank"].includes(txt(a.typ)) ? { view: "abwesenheiten", such: `abw:${txt(a.typ)}:${txt(a.id)}` } : { view: "antr", such: `antrag:${txt(a.id)}` } })));
}
const ANTRAG_WORT = Object.freeze({ urlaub: "Urlaub", krank: "Krankmeldung", tausch: "Tausch", vorschuss: "Vorschuss" });

/** Les LN pas encore clos, la semaine la plus récente d'abord ; une semaine à venir ne doit encore aucun LN.
 *  `vorab(block, woche)` écarte à bas prix : `lnDossier` redéplie toute la semaine à chaque Kasten (mesuré : 5 s à CPU ×4 sans ce tri). */
function lnZeilen(w, vorab, trifft) {
  const out = [], heute = heuteVon(w);
  for (const woche of liste(w.weeks)) {
    if (woche && woche.monday && isoDay(dayDate(woche.monday, 0)) > heute) continue;
    liste(woche && woche.blocks).forEach((b, bi) => {
      if (!b || !vorab(b, woche)) return;
      const d = lnGemerkt(woche, bi, w);
      if (!d || !d.tageGesamt || !trifft(d)) return;
      const m = dossierMeta(d.status);
      if (m.zaehltAlsErledigt) return;
      out.push(zeile(txt(m.label) || "Unbekannter Status", { haupt: d.titel, neben: [d.weekTag, d.empfaenger && d.empfaenger.name],
        ton: d.status === "abgelehnt" ? "rot" : "gelb", ziel: lnZiel(d.weekTag, bi) }));
    });
  }
  return kurz(out.reverse());
}
/** Le dossier d'un Kasten, gardé tant que la semaine, l'état des LN et les Stammdaten sont les mêmes objets. */
const lnMerke = new WeakMap();
function lnGemerkt(woche, bi, w) {
  let m = lnMerke.get(woche);
  if (!m || m.ln !== w.lnState || m.sd !== w.stammdaten) lnMerke.set(woche, m = { ln: w.lnState, sd: w.stammdaten, je: new Map() });
  if (!m.je.has(bi)) m.je.set(bi, lnDossier(woche, bi, w.lnState || {}, { stammdaten: w.stammdaten }));
  return m.je.get(bi);
}
/** La file du profil, gardée tant que le monde de la coque est le même objet. */
let fileMerke = { file: null, profil: null, liste: null };
function fileVon(c) {
  const f = c.welt.file;
  if (!f || typeof f !== "object") return entscheidungenFuer(c.profil, c.welt);
  if (fileMerke.file !== f || fileMerke.profil !== c.profil) fileMerke = { file: f, profil: c.profil, liste: entscheidungenFuer(c.profil, f) };
  return fileMerke.liste;
}
const imTeam = (b, name) => liste(b.pers).some((p) => liste(p && p.perDay).some((z) => z && (gleicherName(z.gemeldet, name) || gleicherName(z.abgerechnet, name))));
const FASSUNG_WORT = Object.freeze({ hochgeladen: "eingereicht", digital: "digital eingereicht", eingereicht: "eingereicht",
  geprueft: "akzeptiert", excel: "akzeptiert", whatsapp: "akzeptiert", abgelehnt: "abgelehnt", angefordert: "angefordert",
  zeitraum_bestaetigt: "Zeitraum bestätigt", zeitraum_vorschlag: "Zeitraum vorgeschlagen", unterschrieben: "unterschrieben" });

/** Les pièces d'UNE personne à UNE date, par la porte unique `maPlanbar`. */
function planbarAm(w, name, iso, funktion) {
  const ma = maVon(w, name);
  const docs = liste(w.maDokumente).filter((d) => d && (ma && ma.id && d.mitarbeiterId ? d.mitarbeiterId === ma.id : gleicherName(d.maName || d.name, name)));
  const fn = funktion ? [funktion] : funktionenVon(ma, w.maFunktionen);
  return maPlanbar(docs, liste(w.dokumentTypen), fn, new Date(`${iso}T12:00:00Z`), w.stammdaten || null, { maId: ma && ma.id });
}
/** `heute` : le motif est jugé au jour de la Schicht ; une pièce encore valable aujourd'hui est « dann abgelaufen ». */
const grundZeile = (g, heute, extra) => zeile(g.fehlt ? "fehlt" : g.ablaufAm ? (heute && txt(g.ablaufAm).slice(0, 10) >= heute ? "dann abgelaufen" : "abgelaufen") : "nicht geprüft", { haupt: g.typName, wann: g.ablaufAm, ton: "rot", ...extra });

const ruheText = (min) => `${Math.floor(min / 60)}:${String(Math.round(min % 60)).padStart(2, "0")} h`;

// Les états d'une NK (nkStatus) : ce qui est clos ne se montre pas ici.
const NK_ZU = ["geschlossen"];

// ------------------------------------------------------------
//  LA BASE : un groupe de `verbunden.js`, repris avec des cibles qui existent.
// ------------------------------------------------------------
const BASIS_TON = Object.freeze({ "Voraussetzung fehlt": "rot", "Nachweis abgelaufen": "rot", "Nachweis nicht geprüft": "gelb",
  "TÜV abgelaufen": "rot", "TÜV läuft bald ab": "gelb", "TÜV gültig": "ok", "Alle Voraussetzungen erfüllt": "ok",
  "Prüfpunkt offen": "rot", "Prüfpunkt gedeckt": "ok", "Prüfpunkt nicht bewertet": "gelb", "Unterweisung zu prüfen": "gelb" });
const BASIS_LIEST = Object.freeze({ "Ist-Zeiten": ["zeitbefunde", "weeks", "stammdaten"], Unterweisungen: ["unterweisungen"], Lektionen: ["lehren"], Material: ["materialVerlauf", "weeks"], "Auftrag & Machbarkeit": ["varianten"],
  Marge: ["rentabilitaet"], "TÜV": ["fahrzeuge", "fzProtokolle", "fzEreignisse"], "Anomalien des Monats": ["lohnRes", "lohnabzuege", "lohnRegeln", "stammdaten", "statusMap", "vorschuesse"], "Personen des Monats": ["lohnRes"] });
const TAG = /^\d{4}-\d{2}-\d{2}$/;
function ausBasis(ctx, titel, zielFuer = null) {
  // Seulement ce que CE groupe lit : les autres groupes d'hier se taisent tout de suite, sans parcourir le plan.
  const w = {};
  for (const k of [...(BASIS_LIEST[titel] || []), "jetzt"]) if (da(ctx.welt, k)) w[k] = ctx.welt[k];
  const g = verbundenFuer(ctx.objekt, w, { profil: ctx.profil }).gruppen.find((x) => x.titel === titel);
  if (!g || !g.gelesen) return null;
  return kurz(g.eintraege.map((e) => {
    const namen = liste(e.namen).map(txt).filter(Boolean);
    const wann = namen.find((n) => TAG.test(n)) || "";
    const rest = namen.filter((n) => n !== wann);
    return zeile(e.text, { haupt: rest[0] || "", wann, neben: rest.slice(1), zahl: e.zahl, ton: BASIS_TON[e.text] || null,
      ziel: zielFuer ? zielFuer(e) : (e.ziel && e.ziel.view ? { view: e.ziel.view } : null) });
  }));
}

// ------------------------------------------------------------
//  LES GROUPES, OBJET PAR OBJET : `[id, Titel, Dimension, Quellen, lies]`.
//  `lies` rend une liste (lue), ou `null` (pas lisible).
// ------------------------------------------------------------
/** Les tâches qui NOMMENT cet objet. `betrifftPerson` rend aussi celles qui ne nomment personne : sous une personne, « LN fehlt 16 »
 *  de toute la maison n'est pas relié à elle. Chacune ouvre son dossier. */
const NENNT = Object.freeze({
  person: (c, e) => !!txt(e.person) && gleicherName(e.person, c.objekt.name),
  baustelle: (c, e) => klein(e.baustelle) === klein(c.objekt.name),
  ln: (c, e) => klein(e.baustelle) === klein(c.objekt.baustelle),
  schicht: (c, e) => { const E = dieseSchicht(c)[0]; return txt(e.sid) ? txt(e.sid) === c.objekt.sid : !!E && betrifftSchicht(e, { sid: c.objekt.sid, baustelle: E.baustelle, tag: E.iso }); },
  monat: (c, e) => /^lohn/.test(txt(e.regel)),
  dokument: (c, e) => { const d = dokument(c), n = d && personDes(c, d); return !!n && !!txt(e.person) && gleicherName(e.person, n); },
  projekt: (c, e) => !!txt(e.baustelle) && projektOrte(c).has(klein(e.baustelle)),
});
const aufgaben = ["aufgaben", "Offene Aufgaben", "kompass", ["file"], (c) => kurz(fileVon(c)
  .filter((e) => e && !e.nichtGemessen && NENNT[c.objekt.art](c, e))
  .map((e) => zeile(txt(e.text), { haupt: c.objekt.art === "person" ? e.baustelle : e.person, neben: [["monat", "projekt"].includes(c.objekt.art) ? e.baustelle : ""], zahl: e.anzahl, ton: e.schwere === "rot" ? "rot" : "gelb",
    ziel: txt(e.id) ? { dossierId: txt(e.id) } : { view: txt(e.ziel) } })))];
const lohnLink = (monat) => ["lohn", "Lohn", "radar", ["recht:lohnauto"], () => [zeile("im Lohn ansehen", { ziel: { view: "lohnauto", tab: "monat", ...(monat ? { monat } : {}) } })]];
const lektionen = ["lektionen", "Lektionen", "erfahrung", ["lehren"], (c) => ausBasis(c, "Lektionen", (e) => (e.ziel && e.ziel.view ? { view: e.ziel.view } : null))];

const GRUPPEN = Object.freeze({
  person: [
    aufgaben,
    ["schichten", "Schichten", "zwilling", ["weeks"], (c) => schichten(c.welt, (e) => gleicherName(e.name, c.objekt.name))],
    ["unterlagen", "Unterlagen und Fristen", "radar", ["maDokumente", "dokumentTypen"], (c) => {
      const m = maVon(c.welt, c.objekt.name); const s = planbarAm(c.welt, c.objekt.name, heuteVon(c.welt), null);
      const z = m && m.id ? personZiel(c.welt, c.objekt.name) : { view: "dokumente" };
      return s.gruende.length ? kurz(s.gruende.map((g) => grundZeile(g, heuteVon(c.welt), { ziel: z }))) : [zeile("keine Sperre", { ton: "ok", ziel: z })];
    }],
    ["ketten", "Ketten", "kette", ["ketten"], (c) => ketten(c.welt, (x) => gleicherName(x.abwesender, c.objekt.name) || gleicherName(x.ersatz, c.objekt.name) || gleicherName(x.name, c.objekt.name))],
    ["antraege", "Anträge", "kette", ["antraege"], (c) => antraegeVon(c.welt, c.objekt.name)],
    ["ln", "Offene Leistungsnachweise", "kette", ["weeks", "lnState"], (c) => lnZeilen(c.welt, (b) => imTeam(b, c.objekt.name), (d) => d.empfaenger && gleicherName(d.empfaenger.name, c.objekt.name))],
    ["ist", "Ist-Zeiten", "zwilling", ["zeitbefunde"], (c) => ausBasis(c, "Ist-Zeiten", () => ({ view: "durchfuehrung" }))],
    ["unterkunft", "Unterkunft", "zwilling", ["unterkuenfte"], (c) => haeuserAm(c.welt, (b) => gleicherName(b.name, c.objekt.name), [heuteVon(c.welt)])
      .map(({ u }) => zeile("heute hier", { haupt: u.name, neben: [u.adresse], ziel: hausZiel(u.id) }))],
    ["fahrzeug", "Fahrzeug", "zwilling", ["fzZuordnungen", "fahrzeuge"], (c) => {
      const m = maVon(c.welt, c.objekt.name);
      const id = m && m.id ? fahrzeugFuerMitarbeiterAm(c.welt.fzZuordnungen, m.id, heuteVon(c.welt)) : null;
      const f = id ? liste(c.welt.fahrzeuge).find((x) => x && x.id === id) : null;
      return id ? [zeile("zugeordnet", { haupt: (f && (f.kennzeichen || f.name)) || "Fahrzeug", ziel: fzZiel("fzliste", id) })] : [];
    }],
    ["fahrt", "Fahrgemeinschaft", "zwilling", ["fahrgemeinschaften"], (c) => fahrten(c.welt, (f) => sitztIn(f, c.objekt.name))],
    ["unterweisungen", "Unterweisungen", "radar", ["unterweisungen"], (c) => ausBasis(c, "Unterweisungen", () => ({ view: "schulungen" }))],
    lohnLink(null),
    ["lektionen", "Lektionen", "erfahrung", ["lehren", "weeks"], (c) => lektionenDerPerson(c)],
  ],
  baustelle: [
    aufgaben,
    ["schichten", "Schichten", "zwilling", ["weeks"], (c) => {
      const heute = heuteVon(c.welt); const je = new Map();
      for (const e of planEinsaetze(c.welt.weeks)) {
        if (e.iso < heute || klein(e.baustelle) !== klein(c.objekt.name)) continue;
        const k = `${e.iso}|${e.block}`; if (!je.has(k)) je.set(k, { e, namen: new Set() }); je.get(k).namen.add(e.name);
      }
      return kurz([...je.values()].map(({ e, namen }) => zeile("eingeplant", { wann: e.iso, haupt: [...namen].join(", "), neben: [e.zeit], zahl: namen.size, ziel: kasten(e) })));
    }],
    ["ketten", "Ketten", "kette", ["ketten"], (c) => ketten(c.welt, (x) => klein(x.baustelle) === klein(c.objekt.name))],
    ["ln", "Leistungsnachweise", "kette", ["weeks", "lnState"], (c) => lnZeilen(c.welt, (b) => klein(liste(b.titles).find(Boolean)) === klein(c.objekt.name), (d) => klein(d.titel) === klein(c.objekt.name))],
    ["einweisung", "Einweisungen", "radar", ["weeks"], (c) => einweisungen(c.welt, c.objekt.name)],
    ["maengel", "Abweichungen", "radar", ["nichtkonformitaeten"], (c) => kurz(liste(c.welt.nichtkonformitaeten)
      .filter((n) => n && n.ziel && (klein(n.ziel.id) === klein(c.objekt.name) || klein(n.ziel.bezeichnung) === klein(c.objekt.name) || (c.objekt.key && txt(n.ziel.id) === c.objekt.key) || (c.objekt.anr && txt(n.ziel.id) === c.objekt.anr)))
      .filter((n) => !NK_ZU.includes(nkStatus(n)))
      .map((n) => zeile(NK_WORT[nkStatus(n)] || "offen", { haupt: n.titel, wann: berlinTag(n.erfasstAm) || "", ton: "rot", ziel: { view: "abweichungen" } })))],
    ["audit", "Audit-Probe", "radar", ["auditProben"], (c) => auditZeilen(c)],
    ["unterkunft", "Unterkünfte", "zwilling", ["unterkuenfte"], (c) => {
      const t = heuteVon(c.welt);
      return liste(c.welt.unterkuenfte).filter((u) => u && !u.deletedAt && klein(u.baustelle) === klein(c.objekt.name))
        .map((u) => zeile("belegt", { haupt: u.name, neben: [u.adresse], zahl: belegungAm(u, t).length, ziel: hausZiel(u.id) }));
    }],
    ["fahrt", "Fahrten", "zwilling", ["fahrgemeinschaften"], (c) => fahrten(c.welt, (f) => klein(f.baustelle) === klein(c.objekt.name))],
    ["material", "Material", "zwilling", ["materialVerlauf"], (c) => ausBasis(c, "Material", () => ({ view: "material" }))],
    ["auftrag", "Auftrag und Machbarkeit", "vorschau", ["varianten"], (c) => ausBasis(c, "Auftrag & Machbarkeit", () => ({ view: "projekte" }))],
    ["marge", "Marge", "radar", ["recht:rentab"], (c) => (da(c.welt, "rentabilitaet") ? ausBasis(c, "Marge", () => rentab(c)) : [zeile("in der Rentabilität ansehen", { ziel: rentab(c) })])],
    lektionen,
  ],
  schicht: [
    aufgaben,
    ["baustelle", "Baustelle", "zwilling", ["weeks", "recht:plan"], (c) => { const e = dieseSchicht(c)[0]; return e && e.baustelle ? [zeile("Akte öffnen", { haupt: e.baustelle, wann: e.iso, ziel: { akte: `${e.weekTag}|${e.block}` } })] : []; }],
    ["personen", "Personen und Bestätigung", "kette", ["weeks"], (c) => {
      const out = [];
      for (const e of dieseSchicht(c)) {
        const st = da(c.welt, "conf2") ? ((wochenStatus(e.w, c.welt.conf || {}, c.welt.conf2).get(e.id) || {}).st || "offen") : null;
        out.push(zeile(BEST_WORT[st] || "Bestätigung nicht gelesen", { haupt: e.name, neben: [e.funktion],
          ton: st === "bestaetigt" ? "ok" : (st === "abgelehnt" ? "rot" : (st ? "gelb" : null)), ziel: { view: "unbest", such: `ub:${e.name}`, weekTag: e.weekTag } }));
      }
      return out;
    }],
    ["nachweise", "Nachweise an diesem Tag", "radar", ["weeks", "maDokumente", "dokumentTypen"], (c) => { const out = [], frei = [];
      for (const e of dieseSchicht(c)) { const s = planbarAm(c.welt, e.name, e.iso, e.funktion);
        if (s.gruende.length) out.push(...s.gruende.map((g) => grundZeile(g, heuteVon(c.welt), { haupt: e.name, neben: [g.typName], ziel: personZiel(c.welt, e.name) }))); else frei.push(e.name); }
      return frei.length ? [...out, zeile("keine Sperre", { haupt: frei.join(", "), ton: "ok", ziel: { view: "dokumente" } })] : out; }],
    ["ruhe", "Ruhezeit davor und danach", "radar", ["weeks"], (c) => ruhezeiten(c)],
    ["kette", "Kette", "kette", ["ketten"], (c) => { const E = dieseSchicht(c); return ketten(c.welt, (x) => (txt(x.sid) ? txt(x.sid) === c.objekt.sid : E.some((e) => txt(x.weekTag) === txt(e.weekTag) && Number(x.block) === e.block && Number(x.tag) === e.tag))); }],
    ["ln", "Leistungsnachweis", "kette", ["weeks", "lnState"], (c) => {
      const e = dieseSchicht(c)[0]; if (!e) return [];
      const d = lnGemerkt(e.w, e.block, c.welt);
      const t = d && d.tage.find((x) => x.d === e.tag); if (!t) return [];
      return [zeile(txt(dossierMeta(t.status).label), { haupt: d.titel, wann: e.iso, ton: t.status === "akzeptiert" ? "ok" : "gelb", ziel: { ...lnZiel(e.weekTag, e.block), such: `tag:${t.key}`, extra: { seg: "offen" } } })];
    }],
    ["ist", "Ist-Zeiten", "zwilling", ["zeitbefunde"], (c) => ausBasis(c, "Ist-Zeiten", () => ({ view: "durchfuehrung" }))],
    ["unterkunft", "Unterkunft", "zwilling", ["weeks", "unterkuenfte"], (c) => { const E = dieseSchicht(c); const t = E[0] && E[0].iso;
      return t ? haeuserAm(c.welt, (b) => E.some((e) => gleicherName(e.name, b.name)), [t]).map(({ u, namen }) => zeile("untergebracht", { haupt: u.name, neben: namen, ziel: hausZiel(u.id) })) : []; }],
    ["fahrt", "Fahrt", "zwilling", ["weeks", "fahrgemeinschaften"], (c) => { const E = dieseSchicht(c);
      return kurz(liste(c.welt.fahrgemeinschaften).filter((f) => f && ["Bestätigt", "Problem"].includes(f.status) && E.some((e) => e.iso === txt(f.datum) && sitztIn(f, e.name)))
        .map((f) => zeile(f.status === "Problem" ? "Fahrt mit Problem" : "Fahrt", { haupt: f.fahrer && f.fahrer.name, wann: f.datum, neben: [f.kennzeichen], zahl: 1 + liste(f.mitfahrer).length, ton: f.status === "Problem" ? "rot" : null, ziel: { view: "fahrgemeinschaft" } }))); }],
    ["material", "Material", "zwilling", ["weeks"], (c) => ausBasis(c, "Material", () => ({ view: "material" }))],
    lohnLink(null),
  ],
  ln: [
    aufgaben,
    ["stand", "Stand und Fassungen", "kette", ["weeks", "lnState"], (c) => {
      const d = lnVon(c); if (!d) return [];
      const m = dossierMeta(d.status);
      const kopf = zeile(txt(m.label), { haupt: d.empfaenger && d.empfaenger.name, neben: [d.muster], ton: d.status === "akzeptiert" ? "ok" : (d.status === "abgelehnt" ? "rot" : "gelb"), ziel: lnZiel(d.weekTag, d.bi) });
      return [kopf, ...kurz(liste(d.versionen).filter((v) => v.st || v.ts).reverse().map((v) => zeile(FASSUNG_WORT[v.st] || "gespeichert", {
        wann: v.datum ? isoVon(v.datum) : (berlinTag(v.ts) || ""), zahl: v.anzahlDateien || null, neben: [v.ablehnungen ? `${v.ablehnungen} ×` : ""],
        ton: v.st === "abgelehnt" ? "rot" : null, ziel: v.d == null ? lnZiel(d.weekTag, d.bi) : { ...lnZiel(d.weekTag, d.bi), such: `tag:${d.weekTag}|${d.bi}|${v.d}`, extra: { seg: "offen" } } })))];
    }],
    ["ruecklauf", "Unterschriebene Scans", "kette", ["weeks", "lnState"], (c) => { const d = lnVon(c);
      return d ? kurz(liste(d.dateien).map((f) => zeile("abgelegt", { haupt: f.fname || "Datei", wann: berlinTag(f.ts) || "", ton: "ok", ziel: lnZiel(d.weekTag, d.bi) }))) : []; }],
    ["personen", "Schicht und Personen", "zwilling", ["weeks"], (c) => { const je = new Map();
      for (const e of planEinsaetze(c.welt.weeks)) { if (txt(e.weekTag) !== c.objekt.weekTag || klein(e.baustelle) !== klein(c.objekt.baustelle)) continue;
        if (!je.has(e.iso)) je.set(e.iso, { e, namen: new Set() }); je.get(e.iso).namen.add(e.name); }
      return [...je.values()].map(({ e, namen }) => zeile("eingeplant", { wann: e.iso, haupt: [...namen].join(", "), zahl: namen.size, ziel: kasten(e) })); }],
    ["baustelle", "Baustelle", "zwilling", ["weeks", "lnState", "recht:plan"], (c) => { const d = lnVon(c); return d ? [zeile("Akte öffnen", { haupt: d.titel, ziel: { akte: `${d.weekTag}|${d.bi}` } })] : []; }],
    ["ketten", "Ketten", "kette", ["ketten"], (c) => ketten(c.welt, (x) => klein(x.baustelle) === klein(c.objekt.baustelle))],
    lohnLink(null),
    lektionen,
  ],
  fahrzeug: [
    ["fahrer", "Fahrer", "zwilling", ["fzZuordnungen"], (c) => { const z = mitarbeiterFuerFahrzeugAm(c.welt.fzZuordnungen, c.objekt.id, heuteVon(c.welt)); if (!z) return [];
      const n = nameVon(c.welt, z.mitarbeiterId) || txt(z.mitarbeiterName);
      return [zeile("fährt seit", { haupt: n, wann: berlinTag(z.von) || txt(z.von).slice(0, 10), ziel: fzZiel("fzzuord", c.objekt.id) })]; }],
    ["tuev", "TÜV", "vorschau", ["fahrzeuge"], (c) => ausBasis(c, "TÜV", () => fzZiel("fzwartung", `tuev-${c.objekt.id}`))],
    ["schichten", "Schichten des Fahrers", "zwilling", ["fzZuordnungen", "weeks", "stammdaten"], (c) => { const heute = heuteVon(c.welt);
      const out = planEinsaetze(c.welt.weeks).filter((e) => { if (e.iso < heute) return false; const m = maVon(c.welt, e.name);
        return !!m && fahrzeugFuerMitarbeiterAm(c.welt.fzZuordnungen, m.id, e.iso) === c.objekt.id; });
      return kurz(out.map((e) => zeile("eingeplant", { haupt: e.baustelle, wann: e.iso, neben: [e.zeit, e.name], ziel: kasten(e) }))); }],
    ["fahrt", "Fahrgemeinschaft", "zwilling", ["fahrgemeinschaften"], (c) => fahrten(c.welt, (f) => txt(f.fahrzeugId) === c.objekt.id)],
    ["protokolle", "Übergabeprotokolle", "radar", ["fzProtokolle"], (c) => kurz(liste(c.welt.fzProtokolle).filter((p) => p && p.fahrzeugId === c.objekt.id)
      .sort((a, b) => txt(b.ts).localeCompare(txt(a.ts))).map((p) => zeile(p.art === "uebernahme" ? "Übernahme" : "Rückgabe", { haupt: p.maName, wann: berlinTag(p.ts) || "", ziel: fzZiel("fzprotokoll", p.id) })), 3)],
    ["ereignisse", "Ereignisse", "radar", ["fzEreignisse"], (c) => kurz(liste(c.welt.fzEreignisse).filter((x) => x && x.fahrzeugId === c.objekt.id && !x.deletedAt)
      .sort((a, b) => txt(b.datum || b.ts).localeCompare(txt(a.datum || a.ts))).map((x) => zeile(FZ_WORT[txt(x.typ || x.art)] || "Ereignis", { haupt: x.titel || x.beschreibung, wann: txt(x.datum).slice(0, 10) || berlinTag(x.ts) || "", ziel: fzZiel("fzereignis", x.id) })), 3)],
    ["kosten", "Kosten", "radar", ["fzKosten"], (c) => { const K = liste(c.welt.fzKosten).filter((x) => x && x.fahrzeugId === c.objekt.id); return K.length ? [zeile("Kostenpositionen", { zahl: K.length, ziel: fzZiel("fzkosten", "") })] : []; }],
  ],
  monat: [
    aufgaben,
    ["abschluss", "Abschluss und was ihn sperrt", "radar", ["abschluss"], (c) => { const a = c.welt.abschluss; const zu = !!(a && a.status === "geschlossen");
      const kopf = zu ? zeile("Der Monat ist geschlossen", { wann: berlinTag(a.geschlossenAm) || "", ton: "ok", ziel: monatZiel(c) }) : zeile("Der Monat ist offen", { ziel: monatZiel(c) });
      const p = liste(c.welt.pruefung && c.welt.pruefung.punkte).filter((x) => x && x.offen > 0);
      return [kopf, ...(zu ? [] : p.map((x) => zeile(PRUEF_WORT[x.id] || x.label, { zahl: x.offen, ton: "rot", ziel: PRUEF_ZIEL[x.id] || monatZiel(c) })))]; }],
    ["belege", "Fehlende Tankbelege", "radar", ["kraftstoff"], (c) => kurz(liste(c.welt.kraftstoff).filter((a) => a && belegFehlt(a, new Date(c.welt.jetzt || Date.now())) && txt(a.datum || a.ts || a.createdAt).slice(0, 7) === c.objekt.monat)
      .map((a) => zeile("Beleg fehlt", { haupt: a.maName || a.name, wann: txt(a.datum).slice(0, 10) || berlinTag(a.ts || a.createdAt) || "", ton: "rot", ziel: { view: "fuel", such: `anfrage:${a.id}` } })))],
    ["ln", "Offene Leistungsnachweise", "kette", ["weeks", "lnState"], (c) => lnZeilen(c.welt, (b, x) => !!x.monday && [0, 6].some((t) => isoDay(dayDate(x.monday, t)).slice(0, 7) === c.objekt.monat), (d) => liste(d.tage).some((t) => isoVon(t.datum).slice(0, 7) === c.objekt.monat))],
    ["anomalien", "Auffälligkeiten", "radar", ["lohnRes"], (c) => { const r = ausBasis(c, "Anomalien des Monats", () => monatZiel(c));
      return r && r.map((e) => (e.text === "Anomalie dieser Art" ? { ...e, text: (PRUEF_URSACHE[e.haupt] || {}).satz || "Auffälligkeit", haupt: "", ton: "gelb" } : e)); }],
    ["personen", "Personen", "zwilling", ["lohnRes"], (c) => { const r = ausBasis(c, "Personen des Monats", () => monatZiel(c)); return r && r.map((e) => (e.text === "Personen mit Lohnzeilen" ? { ...e, text: "im Monat" } : e)); }],
  ],
  dossier: [
    ["ursprung", "Ursprung", "kompass", ["file"], (c) => ausBasis(c, "Ursprung", (e) => (e.ziel && e.ziel.view ? { view: e.ziel.view } : null))],
    ["betrifft", "Wen und was es betrifft", "zwilling", ["file"], (c) => { const d = dossierVon(c), k = d && d.kopf; if (!k) return null;
      const s = txt(k.sid) ? planEinsaetze(c.welt.weeks).find((e) => dieser(e, txt(k.sid))) : null, n = txt(k.person);
      return [...(s ? [zeile("Schicht", { haupt: s.baustelle, wann: s.iso, neben: [s.zeit], ziel: kasten(s) })] : txt(k.baustelle) ? [zeile("Baustelle", { haupt: k.baustelle })] : []),
        ...(n ? [zeile("Person", { haupt: n, ziel: personZiel(c.welt, n) })] : [])]; }],
    ["folgen", "Was es sonst berührt", "zwilling", ["file"], (c) => { const d = dossierVon(c); if (!d || !d.folgen || !d.folgen.gelesen) return null;
      return kurz(d.folgen.gruppen.flatMap((g) => g.eintraege).map((x) => zeile(x.text, { haupt: x.baustelle || x.person, neben: [x.baustelle ? x.person : ""], zahl: x.anzahl, ton: x.schwere === "rot" ? "rot" : null, ziel: x.ziel && x.ziel.view ? { view: x.ziel.view } : null }))); }],
    ["kette", "Kette", "kette", ["ketten"], (c) => { const d = dossierVon(c); const fertig = d && d.kette && d.kette.gelesen ? d.kette.schritte : null;
      if (fertig && fertig.length) return fertig.map((s) => zeile(SCHRITT_WORT[`kette.schritt.${s.code}`] || s.code, { neben: [s.zugewiesen ? DROLE_LABEL[s.zugewiesen] || s.zugewiesen : ""], ton: s.stand === "erledigt" ? "ok" : (s.stand === "fehlgeschlagen" ? "rot" : "gelb") }));
      const k = d && d.kopf; return k ? ketten(c.welt, (x) => (k.sid && txt(x.sid) === k.sid) || (k.person && gleicherName(x.abwesender, k.person))) : []; }],
    ["beteiligte", "Beteiligte", "kompass", ["file"], (c) => { const d = dossierVon(c); return d && d.beteiligte ? d.beteiligte.profile.map((p) => zeile("ist beteiligt", { haupt: p.label })) : null; }],
    ["ende", "Fertig, wenn", "kompass", ["file"], (c) => { const d = dossierVon(c); if (!d || !d.abschluss) return null;
      return d.abschluss.bedingung ? [zeile(txt(typeof d.abschluss.bedingung === "string" ? d.abschluss.bedingung : d.abschluss.bedingung.text), { ton: d.abschluss.geschlossen ? "ok" : null })] : []; }],
  ],
  dokument: [
    ["kopf", "Person und Frist", "radar", ["maDokumente", "dokumentTypen"], (c) => { const d = dokument(c); if (!d) return []; const t = typVon(c, d); const bis = bisVon(d); const n = personDes(c, d);
      return [zeile(t ? t.name : "Dokument", { haupt: n, ziel: n ? personZiel(c.welt, n) : null }),
        bis ? zeile(bis < heuteVon(c.welt) ? "abgelaufen" : "gültig bis", { wann: bis, ton: bis < heuteVon(c.welt) ? "rot" : (bis <= plusTage(heuteVon(c.welt), 30) ? "gelb" : "ok") }) : zeile("ohne Ablaufdatum")]; }],
    ["gebraucht", "Schichten, die es brauchen", "vorschau", ["maDokumente", "dokumentTypen", "weeks"], (c) => { const d = dokument(c); if (!d) return []; const t = typVon(c, d); const n = personDes(c, d); const bis = bisVon(d); const heute = heuteVon(c.welt);
      if (!t || !n) return [];
      return kurz(planEinsaetze(c.welt.weeks).filter((e) => e.iso >= heute && gleicherName(e.name, n) && istVoraussetzung(t, e.funktion ? [e.funktion] : []))
        .map((e) => zeile(bis && bis < e.iso ? "dann abgelaufen" : "gültig an diesem Tag", { haupt: e.baustelle, wann: e.iso, neben: [e.funktion], ton: bis && bis < e.iso ? "rot" : "ok", ziel: kasten(e) }))); }],
    aufgaben,
  ],
  // 24.12. : quatre objets de plus, chacun a sa carte dans son module (Unterkunft, Fahrgemeinschaft, Projekte, Material).
  haus: [
    ["bewohner", "Wer hier wohnt", "zwilling", ["unterkuenfte"], (c) => { const u = hausVon(c), t = heuteVon(c.welt); if (!u) return null;
      return kurz([...belegungAm(u, t).map((b) => zeile("wohnt hier", { haupt: b.name, neben: [b.bett], ziel: personZiel(c.welt, b.name) })),
        ...liste(u.belegungen).filter((b) => b && txt(b.von).slice(0, 10) > t).sort((a, b) => txt(a.von).localeCompare(txt(b.von))).map((b) => zeile("zieht ein", { haupt: b.name, wann: txt(b.von).slice(0, 10), neben: [b.bett], ziel: personZiel(c.welt, b.name) }))], 8); }],
    ["auszug", "Auszug in den nächsten 14 Tagen", "vorschau", ["unterkuenfte"], (c) => { const u = hausVon(c), t = heuteVon(c.welt); if (!u) return null;
      return kurz(belegungAm(u, t).filter((b) => TAG.test(txt(b.bis).slice(0, 10)) && txt(b.bis).slice(0, 10) <= plusTage(t, 14)).map((b) => zeile("zieht aus", { haupt: b.name, wann: txt(b.bis).slice(0, 10), neben: [b.bett], ton: "gelb", ziel: hausZiel(u.id) }))); }],
    ["schichten", "Schichten der Bewohner", "zwilling", ["unterkuenfte", "weeks"], (c) => { const u = hausVon(c), t = heuteVon(c.welt); if (!u) return null;
      return kurz(planEinsaetze(c.welt.weeks).filter((e) => e.iso >= t && belegungAm(u, e.iso).some((b) => gleicherName(b.name, e.name))).map((e) => zeile("eingeplant", { haupt: e.name, wann: e.iso, neben: [e.zeit, e.baustelle], ziel: kasten(e) }))); }],
    ["ohne", "Bewohner ohne Schicht", "vorschau", ["unterkuenfte", "weeks"], (c) => { const u = hausVon(c), t = heuteVon(c.welt), bis = planBis(c.welt, t, 7); if (!u || !bis) return null;
      const E = planEinsaetze(c.welt.weeks).filter((e) => e.iso >= t && e.iso <= bis);
      return kurz(belegungAm(u, t).filter((b) => txt(b.name) && !E.some((e) => gleicherName(e.name, b.name))).map((b) => zeile("nicht eingeplant bis", { haupt: b.name, wann: bis, ton: "gelb", ziel: personZiel(c.welt, b.name) }))); }],
    ["baustelle", "Baustelle", "zwilling", ["unterkuenfte", "weeks", "recht:plan"], (c) => { const u = hausVon(c); return !u ? null : txt(u.baustelle) ? [akteZeile(c.welt, u.baustelle)] : []; }],
  ],
  fahrt: [
    ["schicht", "Schicht", "zwilling", ["weeks"], (c) => { const { datum, baustelle } = c.objekt; if (!planHat(c.welt, datum)) return null; const je = new Map();
      for (const e of planEinsaetze(c.welt.weeks)) if (e.iso === datum && klein(e.baustelle) === klein(baustelle)) { if (!je.has(e.block)) je.set(e.block, { e, namen: new Set() }); je.get(e.block).namen.add(e.name); }
      return [...je.values()].map(({ e, namen }) => zeile("eingeplant", { haupt: e.baustelle, wann: e.iso, neben: [e.zeit], zahl: namen.size, ziel: kasten(e) })); }],
    ["leute", "Fahrer und Mitfahrer", "kompass", ["weeks"], (c) => { const { datum, baustelle, leute } = c.objekt; if (!planHat(c.welt, datum)) return null;
      const E = planEinsaetze(c.welt.weeks).filter((e) => e.iso === datum);
      return leute.map((n) => { const M = E.filter((e) => gleicherName(e.name, n)), hier = M.find((e) => klein(e.baustelle) === klein(baustelle)), e = hier || M[0];
        return e ? zeile(hier ? "eingeplant" : "an diesem Tag woanders eingeplant", { haupt: n, neben: [e.zeit, hier ? "" : e.baustelle], ton: hier ? "ok" : "rot", ziel: kasten(e) }) : zeile("an diesem Tag nicht eingeplant", { haupt: n, ton: "rot", ziel: personZiel(c.welt, n) }); }); }],
    ["fahrzeug", "Fahrzeug", "radar", ["fahrzeuge"], (c) => { const id = c.objekt.fahrzeugId; if (!id || id === "privat") return []; const f = liste(c.welt.fahrzeuge).find((x) => x && x.id === id);
      const tuev = f ? txt(f.tuevBis).slice(0, 10) : "", ab = TAG.test(tuev) && tuev < c.objekt.datum;
      return [zeile(!f ? "Fahrzeug nicht gefunden" : ab ? "TÜV dann abgelaufen" : "zugeordnet", { haupt: f && (f.kennzeichen || f.name), wann: ab ? tuev : "", ton: !f || ab ? "rot" : null, ziel: fzZiel("fzliste", id) })]; }],
    ["unterkunft", "Unterkunft", "zwilling", ["unterkuenfte"], (c) => haeuserAm(c.welt, (b) => c.objekt.leute.some((n) => gleicherName(n, b.name)), [c.objekt.datum]).map(({ u, namen }) => zeile("untergebracht", { haupt: u.name, neben: namen, ziel: hausZiel(u.id) }))],
    ["ketten", "Ketten", "kette", ["ketten"], (c) => ketten(c.welt, (x) => txt(x.datum).slice(0, 10) === c.objekt.datum && (klein(x.baustelle) === klein(c.objekt.baustelle) || c.objekt.leute.some((n) => gleicherName(n, x.abwesender))))],
    ["baustelle", "Baustelle", "zwilling", ["weeks", "recht:plan"], (c) => [akteZeile(c.welt, c.objekt.baustelle)]],
  ],
  projekt: [
    ["aufgaben", "Offene Aufgaben", "kompass", ["file", "projekte", "weeks"], aufgaben[4]],
    ["schichten", "Schichten", "zwilling", ["projekte", "weeks"], (c) => { const E = projektPlan(c), t = heuteVon(c.welt); if (!E) return null; const je = new Map();
      for (const e of E) if (e.iso >= t) { const k = `${e.iso}|${e.weekTag}|${e.block}`; if (!je.has(k)) je.set(k, { e, namen: new Set() }); je.get(k).namen.add(e.name); }
      return kurz([...je.values()].map(({ e, namen }) => zeile("eingeplant", { haupt: e.baustelle, wann: e.iso, neben: [e.zeit], zahl: namen.size, ziel: kasten(e) }))); }],
    ["baustellen", "Baustellen", "zwilling", ["projekte", "weeks", "recht:plan"], (c) => { const E = projektPlan(c); if (!E) return null; const je = new Map();
      for (const e of E) if (e.baustelle && !je.has(klein(e.baustelle))) je.set(klein(e.baustelle), e.baustelle);
      return kurz([...je.values()].map((n) => akteZeile(c.welt, n))); }],
    ["personen", "Personen", "zwilling", ["projekte", "weeks"], (c) => { const E = projektPlan(c), t = heuteVon(c.welt); if (!E) return null; const je = new Map();
      for (const e of E) if (e.iso >= t) je.set(e.name, (je.get(e.name) || new Set()).add(e.iso));
      return kurz([...je].sort((a, b) => b[1].size - a[1].size).map(([n, T]) => zeile("Tage geplant", { haupt: n, zahl: T.size, ziel: personZiel(c.welt, n) }))); }],
    ["ln", "Offene Leistungsnachweise", "kette", ["projekte", "weeks", "lnState"], (c) => { if (!projektPlan(c)) return null; const O = projektOrte(c); return lnZeilen(c.welt, (b) => liste(b.titles).some((x) => O.has(klein(x))), (d) => O.has(klein(d.titel))); }],
    ["ketten", "Ketten", "kette", ["projekte", "weeks", "ketten"], (c) => { if (!projektPlan(c)) return null; const O = projektOrte(c); return ketten(c.welt, (x) => O.has(klein(x.baustelle))); }],
    ["maengel", "Abweichungen", "radar", ["projekte", "weeks", "nichtkonformitaeten"], (c) => { if (!projektPlan(c)) return null; const O = projektOrte(c);
      return kurz(liste(c.welt.nichtkonformitaeten).filter((n) => n && n.ziel && (txt(n.ziel.id) === c.objekt.id || O.has(klein(n.ziel.id)) || O.has(klein(n.ziel.bezeichnung))) && !NK_ZU.includes(nkStatus(n)))
        .map((n) => zeile(NK_WORT[nkStatus(n)] || "offen", { haupt: n.titel, wann: berlinTag(n.erfasstAm) || "", ton: "rot", ziel: { view: "abweichungen" } }))); }],
  ],
  artikel: [
    ["draussen", "Auf Baustellen", "zwilling", ["materialVerlauf"], (c) => kurz(bestandJeBaustelle(liste(c.welt.materialVerlauf).filter((v) => istArtikel(c, v))).filter((v) => DRAUSSEN_STATUS.includes(txt(v.status)))
      .map((v) => zeile("draußen", { haupt: v.baustelle, wann: txt(v.dateIso), neben: [v.einheit, txt(v.status) === "bei Mitarbeiter" ? v.standort : ""], zahl: menge(v), ziel: materialKasten(v) })))],
    ["geplant", "Geplant", "vorschau", ["materialVerlauf"], (c) => { const t = heuteVon(c.welt);
      return kurz(liste(c.welt.materialVerlauf).filter((v) => istArtikel(c, v) && txt(v.dateIso) >= t && !DRAUSSEN_STATUS.includes(txt(v.status))).sort((a, b) => txt(a.dateIso).localeCompare(txt(b.dateIso)))
        .map((v) => zeile("eingeplant", { haupt: v.baustelle, wann: v.dateIso, neben: [v.einheit], zahl: menge(v), ziel: materialKasten(v) }))); }],
    ["zuletzt", "Zuletzt gebraucht", "erfahrung", ["materialVerlauf"], (c) => { const t = heuteVon(c.welt);
      return liste(c.welt.materialVerlauf).filter((v) => istArtikel(c, v) && txt(v.dateIso) && txt(v.dateIso) < t).slice(0, 3).map((v) => zeile("im Plan", { haupt: v.baustelle, wann: v.dateIso, neben: [v.einheit], zahl: menge(v), ziel: materialKasten(v) })); }],
  ],
});

const hausVon = (c) => liste(c.welt.unterkuenfte).find((u) => u && txt(u.id) === c.objekt.id && !u.deletedAt) || null;
/** Le dernier jour lu du plan, au plus `n` jours après `t` ; "" quand le jour même n'est pas lu. Au-delà, « nicht eingeplant » serait inventé. */
function planBis(w, t, n) {
  if (!planHat(w, t)) return "";
  let bis = t;
  for (let i = 1; i <= n && planHat(w, plusTage(t, i)); i++) bis = plusTage(t, i);
  return bis;
}
const planHat = (w, iso) => liste(w.weeks).some((x) => x && x.monday && iso >= isoDay(dayDate(x.monday, 0)) && iso <= isoDay(dayDate(x.monday, 6)));
/** L'Akte d'une Baustelle nommée : par sa prochaine Schicht, sinon la dernière ; jamais planifiée : son nom, sans clic. */
function akteZeile(w, name) {
  const t = heuteVon(w), E = planEinsaetze(w.weeks).filter((e) => klein(e.baustelle) === klein(name)), e = E.find((x) => x.iso >= t) || E[E.length - 1];
  return zeile(e ? "Akte öffnen" : "nicht im Plan", { haupt: name, wann: e ? e.iso : "", ziel: e ? { akte: `${e.weekTag}|${e.block}` } : null });
}
/** Les Einsätze du projet (la règle de l'écran Projekte : Projekt-Nr., A-Nr., nom rattaché) ; `null` : projet pas trouvé. */
function projektPlan(c) {
  if (c.projektPlan === undefined) { const p = liste(c.welt.projekte).find((x) => x && txt(x.id) === c.objekt.id); c.projektPlan = p ? planEinsaetze(c.welt.weeks).filter((e) => gehoertZuProjekt(p, e)) : null; }
  return c.projektPlan;
}
const projektOrte = (c) => c.projektOrte || (c.projektOrte = new Set((projektPlan(c) || []).map((e) => klein(e.baustelle)).filter(Boolean)));
const istArtikel = (c, v) => !!v && (txt(v.artikelId) ? txt(v.artikelId) === c.objekt.id : klein(v.name) === klein(c.objekt.name));
const menge = (v) => { const n = Number(String(v.menge == null ? "" : v.menge).replace(",", ".")); return v.menge === "" || v.menge == null || !Number.isFinite(n) ? null : n; };
const materialKasten = (v) => (txt(v.tag) ? { view: "plan", weekTag: v.tag, bi: v.bi } : null);

const BEST_WORT = Object.freeze({ bestaetigt: "bestätigt", abgelehnt: "abgelehnt", offen: "noch nicht bestätigt", geaendert: "Schicht hat sich geändert", pendeln: "Rückfrage offen" });
const NK_WORT = Object.freeze({ erfasst: "erfasst", bewertet: "bewertet", massnahmen: "Maßnahme läuft", korrektur_gemeldet: "Behebung gemeldet",
  wirksamkeit_geprueft: "Wirkung geprüft", wirksamkeit_fehlgeschlagen: "Maßnahme wirkt nicht" });
const FZ_WORT = Object.freeze({ panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV", bussgeld: "Bußgeld" });
const PRUEF_WORT = Object.freeze({ bestaetigt: "Stunden nicht bestätigt", ist: "Ist-Zeiten ohne Entscheidung", belege: "Tankbelege fehlen", ln: "Leistungsnachweise offen",
  kosten: "Kosten ohne Entscheidung", lohnpruefung: "schwere Auffälligkeiten", klaerung: "Klärungen offen", konstat: "Durchführung nicht festgestellt" });
const PRUEF_ZIEL = Object.freeze({ bestaetigt: { view: "unbest" }, belege: { view: "fuel" }, ln: { view: "ln" }, kosten: { view: "statzuord" }, konstat: { view: "durchfuehrung" } });
const monatZiel = (c) => ({ view: "lohnauto", tab: "monat", monat: c.objekt.monat });
const rentab = (c) => ({ view: "rentab", such: `baustelle:${c.objekt.name}` });
const isoVon = (d) => (d instanceof Date ? isoDay(d) : (TAG.test(txt(d).slice(0, 10)) ? txt(d).slice(0, 10) : berlinTag(d) || ""));

const dieseSchicht = (c) => planEinsaetze(c.welt.weeks).filter((e) => dieser(e, c.objekt.sid));
const dokument = (c) => liste(c.welt.maDokumente).find((x) => x && txt(x.id) === c.objekt.id) || null;
const typVon = (c, d) => liste(c.welt.dokumentTypen).find((t) => t && t.id === d.typId) || null;
const bisVon = (d) => txt(d.ablaufAm || d.gueltigBis || d.ablauf).slice(0, 10);
const personDes = (c, d) => txt(d.maName || d.name) || nameVon(c.welt, d.mitarbeiterId);

function lnVon(c) {
  if (c.ln !== undefined) return c.ln;
  c.ln = null;
  for (const w of liste(c.welt.weeks)) {
    if (!w || txt(w.tag) !== c.objekt.weekTag) continue;
    liste(w.blocks).forEach((b, bi) => { if (c.ln || !b || klein(liste(b.titles).find(Boolean)) !== klein(c.objekt.baustelle)) return;
      const d = lnGemerkt(w, bi, c.welt);
      if (d && klein(d.titel) === klein(c.objekt.baustelle)) c.ln = d; });
  }
  return c.ln;
}

/** Le registre du dossier, seulement si c'est bien CE dossier. */
const akteZu = (c) => { const a = c.welt.dossierAkte; return a && [a.id, a.faktId, a.fakt && a.fakt.id].some((x) => txt(x) === c.objekt.id) ? a : null; };
function dossierVon(c) {
  if (c.dossier === undefined) c.dossier = da(c.welt, "dossier") ? c.welt.dossier : dossierFuer(c.objekt.id, { welt: hatFile(c.welt) ? c.welt : null, profil: c.profil, akte: akteZu(c) });
  return c.dossier && c.dossier.gelesen ? c.dossier : null;
}

/** Les leçons qui valent pour les chantiers où cette personne est PRÉVUE (jamais toute la mémoire de la maison). */
function lektionenDerPerson(c) {
  const heute = heuteVon(c.welt); const orte = new Set();
  for (const e of planEinsaetze(c.welt.weeks)) if (e.iso >= heute && e.iso <= plusTage(heute, 14) && gleicherName(e.name, c.objekt.name) && e.baustelle) orte.add(e.baustelle);
  const out = []; const schon = new Set();
  for (const ort of orte) {
    const r = verbundenFuer({ art: "ln", baustelle: ort, weekTag: "-" }, { lehren: c.welt.lehren, jetzt: c.welt.jetzt }, {}).gruppen.find((g) => g.titel === "Lektionen");
    for (const e of (r && r.gelesen ? r.eintraege : [])) {
      if (e.text !== "Lektion gilt hier") continue;
      const t = liste(e.namen)[1]; if (!t || schon.has(t)) continue; schon.add(t);
      out.push(zeile("gilt hier", { haupt: t, neben: [ort], ziel: e.ziel && e.ziel.view ? { view: e.ziel.view } : null }));
    }
  }
  return kurz(out, 3);
}

/** Les Einweisungen dues et pas faites d'un chantier, à partir d'aujourd'hui (même règle que le badge du plan). */
function einweisungen(w, name) {
  const heute = heuteVon(w); const out = [];
  for (const woche of liste(w.weeks)) liste(woche && woche.blocks).forEach((b, bi) => {
    if (!b) return;
    for (let d = 0; d < 7; d++) {
      const D = liste(b.days)[d]; const titel = txt(liste(b.titles)[d]) || txt(liste(b.titles).find(Boolean));
      if (!D || !D.zusatz || klein(titel) !== klein(name)) continue;
      const tag = woche.monday ? isoDay(dayDate(woche.monday, d)) : ""; if (!tag || tag < heute) continue;
      const z = zusatzZusammenfassen(D.zusatz);
      const fertig = z.einweisung === "erfolgt" || z.einweisung === "nachweis_erhalten";
      if (!fertig && !z.einweisungOffen) continue;
      out.push(zeile(z.einweisungOffen ? "noch offen" : "erledigt", { haupt: "Einweisung", wann: tag, ton: z.einweisungOffen ? "rot" : "ok", ziel: { view: "plan", weekTag: woche.tag, bi } }));
    }
  });
  return kurz(out);
}

/** Les personnes en règle tiennent en une ligne ; chaque repos trop court a la sienne. Le repos AVANT (le creux qui arrive ce jour-là) et APRÈS (le creux suivant), par personne. */
function ruhezeiten(c) {
  const out = [], gut = new Set(); let gemessen = false, erste = null;
  for (const e of dieseSchicht(c)) {
    const m = arbzgMessung(e.w, e.name);
    if (!m.gemessen) continue;
    gemessen = true; erste = erste || e;
    const L = liste(m.ruheLuecken);
    const vor = L.find((l) => String(l.tag) === String(e.tag));
    const nach = L.find((l) => l.vonTag != null && String(l.vonTag) === String(e.tag) && l !== vor);
    for (const [l, wort] of [[vor, "davor"], [nach, "danach"]]) {
      if (!l) continue;
      const kurzRuhe = l.minuten < ARBZG_MINUTEN.ruhe;
      if (kurzRuhe) out.push(zeile(`Ruhezeit ${wort} zu kurz`, { haupt: e.name, neben: [ruheText(l.minuten)], ton: "rot", ziel: kasten(e) })); else gut.add(e.name);
    }
  }
  const ohne = [...gut].filter((n) => !out.some((z) => z.haupt === n));
  if (ohne.length) out.push(zeile("eingehalten", { haupt: ohne.join(", "), ton: "ok", ziel: kasten(erste) }));
  return gemessen ? out : null;
}

/** L'Audit-Probe : celle que l'écran vient de tirer, sinon la dernière rangée au serveur (`audit_probe_lage`). */
function auditZeilen(c) {
  const passt = (z) => z && [c.objekt.name, c.objekt.key, c.objekt.anr].filter(Boolean).some((x) => klein(x) === klein(z.id) || klein(x) === klein(z.bezeichnung));
  const p = c.welt.auditProbe;
  if (p && passt(p.ziel)) return liste(p.zeilen).map((z) => zeile(z.gedeckt === true ? "gedeckt" : z.gedeckt === false ? "offen" : "nicht bewertet", { haupt: z.punkt || z.titel, ton: z.gedeckt === true ? "ok" : (z.gedeckt === false ? "rot" : "gelb") }));
  if (!Array.isArray(c.welt.auditProben)) return null;
  const r = c.welt.auditProben.find((x) => passt({ id: x.ziel_id, bezeichnung: x.bezeichnung }));
  return r ? [zeile("Prozent gedeckt", { zahl: Number(r.score), wann: berlinTag(r.gemessen_am) || "", ton: Number(r.luecken) ? "gelb" : "ok" }), ...(Number(r.luecken) ? [zeile("Lücken", { zahl: Number(r.luecken), ton: "rot" })] : [])]
    : [zeile("noch nicht gemessen")];
}

/** Ce qu'un groupe peut lire en plus de ses sources déclarées (toujours donné par l'écran ou la coque). */
const MITGELESEN = ["weeks", "stammdaten", "jetzt", "conf", "conf2", "pruefung", "dossier", "dossierAkte", "auditProbe", "maFunktionen", "lohnabzuege", "lohnRegeln", "statusMap", "vorschuesse", "rentabilitaet"];
/** L'objet, nettoyé ; `null` quand il n'est pas reconnaissable. */
export function objektEins(o) {
  const x = o && typeof o === "object" ? o : {};
  const art = txt(x.art);
  if ((art === "person" || art === "baustelle") && txt(x.name)) return { art, name: txt(x.name), key: txt(x.key), anr: txt(x.anr) };
  if (art === "schicht" && txt(x.sid)) return { art, sid: txt(x.sid) };
  if (art === "ln" && txt(x.baustelle) && txt(x.weekTag)) return { art, baustelle: txt(x.baustelle), weekTag: txt(x.weekTag) };
  if (["fahrzeug", "dossier", "dokument", "haus", "projekt"].includes(art) && txt(x.id)) return { art, id: txt(x.id) };
  if (art === "artikel" && txt(x.id) && txt(x.name)) return { art, id: txt(x.id), name: txt(x.name) };
  if (art === "fahrt" && TAG.test(txt(x.datum)) && txt(x.baustelle)) return { art, datum: txt(x.datum), baustelle: txt(x.baustelle), fahrzeugId: txt(x.fahrzeugId), leute: [...new Set(liste(x.leute).map(txt).filter(Boolean))] };
  if (art === "monat" && /^\d{4}-\d{2}$/.test(txt(x.monat))) return { art, monat: txt(x.monat) };
  return null;
}

/** Les sources dont CET objet a besoin (sans doublon) : ce que le volet lira à l'ouverture. */
export function quellenFuer(art) {
  return [...new Set((GRUPPEN[art] || []).flatMap((g) => g[3]))].filter((q) => !q.startsWith("recht:"));
}
export const EINS_ARTEN = Object.freeze(Object.keys(GRUPPEN));

/**
 *  Tout ce qui est relié à un objet.
 *  @param objekt  comme `verbundenFuer` (+ `key`, `anr` pour une Baustelle).
 *  @param welt    ce qui est lu ; une clé absente = pas lue.
 *  @param profil  le profil du compte (droits de la file).
 *  @param darf    (view) => boolean : ce profil a-t-il cet écran ? Un lien vers un écran fermé n'est pas offert.
 *  @param gesperrt  les sources que ce profil n'a pas le droit de lire.
 *  @param laedt     les sources encore en route.
 *  @param merke     une Map gardée par le volet : un groupe ne se recalcule que si une source qu'il lit a changé.
 *  @returns `{ objekt, gruppen: [{ id, titel, dimension, stand, eintraege }] }` — `[]` si l'objet est illisible.
 */
export function verbundenEins(objekt, welt, { profil = null, darf = () => true, gesperrt = [], laedt = [], merke = null } = {}) {
  const o = objektEins(objekt);
  if (!o) return { objekt: null, gruppen: [] };
  const w = welt && typeof welt === "object" ? welt : {};
  const ctx = { objekt: o, welt: w, profil: txt(profil) || null };
  const fehlt = (q) => (q === "file" ? !ctx.profil || !hatFile(w) : q === "auditProben" ? !da(w, q) && !da(w, "auditProbe") : !da(w, q));
  const gruppen = [];
  for (const [id, titel, dimension, q, lies] of GRUPPEN[o.art]) {
    const recht = q.filter((x) => x.startsWith("recht:")).map((x) => x.slice(6));
    if (recht.some((v) => !darf(v))) continue;   // un lien vers un écran que ce profil n'a pas : rien, pas même une ligne grise
    const quellen = q.filter((x) => !x.startsWith("recht:"));
    const offen = quellen.filter(fehlt);
    if (offen.length) {
      gruppen.push({ id, titel, dimension, eintraege: [], stand: offen.some((x) => gesperrt.includes(x)) ? "gesperrt" : offen.some((x) => laedt.includes(x)) ? "laedt" : "fehlt" });
      continue;
    }
    const stand = [darf, ctx.profil, ...[...quellen, ...MITGELESEN].map((k) => w[k])];
    const alt = merke && merke.get(id);
    if (alt && alt.stand.length === stand.length && alt.stand.every((x, i) => x === stand[i])) { gruppen.push(alt.gruppe); continue; }
    let r = null;
    try { r = lies(ctx); } catch (e) { console.warn(`[verbunden] ${o.art}/${id}`, e); }
    const eintraege = Array.isArray(r) ? r.map((e) => (e.ziel && e.ziel.view && !darf(e.ziel.view) ? { ...e, ziel: null } : e)) : [];
    const gruppe = { id, titel, dimension, eintraege, stand: !Array.isArray(r) ? "fehlt" : eintraege.length ? "voll" : "leer" };
    if (merke) merke.set(id, { stand, gruppe });
    gruppen.push(gruppe);
  }
  return { objekt: o, gruppen };
}
// La file n'est lue que si l'hôte a passé SON monde (`file`, posé par la coque) : un monde partiel donnerait un faux « rien ».
const hatFile = (w) => !!w.file || da(w, "dossier");

/** Le compte pour l'écran : reliés (lignes), et combien de choses à régler. */
export function einsStand(r) {
  const g = (r && r.gruppen) || [];
  return { voll: g.filter((x) => x.stand === "voll").length, rot: g.reduce((s, x) => s + x.eintraege.filter((e) => e.ton === "rot").length, 0),
    fehlt: g.filter((x) => x.stand === "fehlt").length, laedt: g.filter((x) => x.stand === "laedt").length };
}

const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
/** « Mi 23.12.2026 » ; une date illisible reste vide. `wort` traduit l'abrégé du jour. */
export function tagWort(iso, wort = (x) => x) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
  return m ? `${wort(WT[new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])).getUTCDay()])} ${m[3]}.${m[2]}.${m[1]}` : "";
}
