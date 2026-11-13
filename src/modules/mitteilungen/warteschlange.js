// ============================================================
//  03.11.2026 · MITTEILUNGEN-ZENTRALE — « ANFRAGEN DER MITARBEITER ».
//
//  Inhaber (Wortlaut, französisch) : « Dans la Mitteilungen-Zentrale, selon
//  le profil, on doit pouvoir voir les messages et les attentes (demandes)
//  des Mitarbeiter et pouvoir rapidement traiter leur demande. »
//
//  EINE Schlange je Profil : alles, worauf ein Mitarbeiter wartet und das
//  DIESES Profil erledigen kann. Diese Datei ist REIN — sie liest, was die
//  Domänen schon gelesen haben (Posteingang, Anträge, Kraftstoff, Material,
//  LN, Unterkunft, Stellungnahmen), und macht daraus gleich geformte Zeilen :
//    { id, art, maName, maId, titel, detail, seit, faellig, prioritaet,
//      stufe, baustelle, kw, aktionen, ziel }
//
//  KEIN RECHT WIRD HIER GEGEBEN. Eine Quelle erscheint nur, wenn das Profil
//  ihre Ansicht schon im Menü hat (`ansichten` = die Live-Liste aus
//  DISPO_ALLOW + Matrix, `ansichtenVon`/`sitzung.menu`) UND die Domäne ihm
//  die Entscheidung schon zuspricht (`kannBearbeiten`, `kraftstoff.bearbeiten`,
//  `darfSchreiben("material")`). Wer etwas nur sehen darf, bekommt hier nichts
//  zu tun angezeigt — die Schlange ist eine Arbeitsliste, kein Archiv.
//
//  KEINE GESCHÄFTSREGEL WIRD KOPIERT. Die Entscheidungen (genehmigen,
//  freigeben, prüfen) leben in ihren Schirmen, mit ihren Rückfragen und
//  Pflichtfeldern ; die Zeile trägt deshalb fast immer « Öffnen » (ziel =
//  die bestehende Ansicht). Nur die Nachricht hat eine Antwort direkt hier,
//  über denselben Faden-Baustein wie der Posteingang.
// ============================================================
import { kannBearbeiten, vorschussBetragSichtbar } from "../antraege/logic.js";
import { abwesenheitUnentschieden } from "../abwesenheit/logic.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { darfSchreiben, msgTopic } from "../../lib/roles.js";
import { kwVon } from "../gemeinsam/modulNavigation.js"; import { euro, zahlAusDe } from "../../lib/format.js"; import { berlinTag } from "../../lib/dates.js"; import { schalterAn } from "../../data/backendFlag.js";   // FAUTE-A2-partiels-03 : interrupteur en fin de fichier

const clean = (s) => String(s == null ? "" : s).trim();
const TAG_MS = 24 * 60 * 60 * 1000;

/** Die Arten der Schlange, in der Reihenfolge der Filter-Chips. `ansicht` ist
 *  die Ansicht, die das Profil haben muss — und die « Öffnen » aufruft. */
export const ARTEN = Object.freeze({
  nachricht: { label: "Nachrichten", einzeln: "Nachricht", ansicht: "msgs", ic: "💬" },
  abwesenheit: { label: "Abwesenheiten", einzeln: "Abwesenheit", ansicht: "antr", ic: "🌴" },
  antrag: { label: "Anträge", einzeln: "Antrag", ansicht: "antr", ic: "📝" },
  kraftstoff: { label: "Kraftstoff", einzeln: "Kraftstoff", ansicht: "fuel", ic: "⛽" },
  material: { label: "Material", einzeln: "Material", ansicht: "material", ic: "📦" },
  ln: { label: "Leistungsnachweise", einzeln: "LN", ansicht: "ln", ic: "✅" },
  unterkunft: { label: "Unterkunft", einzeln: "Unterkunft", ansicht: "unterkunft", ic: "🏠" },
  stellungnahme: { label: "Stellungnahmen", einzeln: "Stellungnahme", ansicht: "notation", ic: "🗣" },
});
export const ART_REIHE = Object.freeze(Object.keys(ARTEN));

/** Was ein Mitarbeiter vom Büro erwartet — und nicht von sich selbst
 *  (Rückfrage) oder vom Kollegen (Tausch « kollege »). */
const WARTET_AUF_ANDERE = new Set(["rueckfrage", "kollege"]);
const SONSTIGE_ERLEDIGT = new Set(["abgelehnt", "abgezogen", "umgesetzt", "entfallen", "storniert"]);

// ---------------- Sicht : welche Quellen dieses Profil bearbeitet ----------------
/**
 * Die Arten, die DIESES Profil in der Schlange sieht. Reine Lesung bestehender
 * Rechte : Ansicht im Menü (`ansichten`) und, wo die Domäne eines hat, das
 * Entscheidungsrecht. Nie weiter als der Schirm, auf den « Öffnen » führt.
 */
export function sichtbareArten({ drole, ansichten = [], schreibRechte = null, ohneMaFaden = false } = {}) {
  const d = clean(drole);
  if (!d) return [];
  const hat = (v) => Array.isArray(ansichten) && ansichten.includes(v);
  const darf = {
    nachricht: hat("msgs") && !ohneMaFaden,   // BA09-F2 (203) : interrupteur komm:tl_ohne_dispo_faden, voir chat/logic.js maFadenSichtbar
    abwesenheit: hat("antr") && (kannBearbeiten(d, "urlaub") || kannBearbeiten(d, "krank")),
    antrag: hat("antr") && (kannBearbeiten(d, "sonstige") || kannBearbeiten(d, "tausch") || kannBearbeiten(d, "vorschuss")),
    kraftstoff: hat("fuel") && rechtOderStandard("kraftstoff.bearbeiten", d, ["master", "chefin", "kraftstoff"]),
    material: hat("material") && darfSchreiben("material", d, schreibRechte),
    ln: hat("ln") && (!nurMitEntscheidungAn() || darfSchreiben("ln", d, schreibRechte)),   // FAUTE-A2-partiels-03 : sous EIN, seulement à qui décide
    unterkunft: hat("unterkunft"),
    stellungnahme: hat("notation") && (!nurMitEntscheidungAn() || darfSchreiben("notation", d, schreibRechte)),   // FAUTE-A2-partiels-03
  };
  return ART_REIHE.filter((a) => darf[a]);
}

// ---------------- Zeit ----------------
const ms = (x) => { if (!x) return NaN; const t = Date.parse(x); return Number.isFinite(t) ? t : NaN; };
const isoTag = (x) => { const t = ms(x); return Number.isFinite(t) ? new Date(t).toISOString().slice(0, 10) : ""; };

/** « frisch » < 24 h ≤ « wartet » < 48 h ≤ « lange » ; ohne Zeitpunkt : « offen ». */
export function wartestufe(seit, jetzt = new Date()) {
  const t = ms(seit);
  if (!Number.isFinite(t)) return "offen";
  const d = (+jetzt - t) / TAG_MS;
  return d >= 2 ? "lange" : d >= 1 ? "wartet" : "frisch";
}

/** « wartet seit 3 Std. », « wartet seit 2 Tagen » — Wörter für tt() getrennt. */
export function wartetSeitText(seit, jetzt = new Date()) {
  const t = ms(seit);
  if (!Number.isFinite(t)) return "";
  const min = Math.max(0, Math.round((+jetzt - t) / 60000));
  if (min < 2) return "gerade eben";
  if (min < 60) return `seit ${min} Min.`;
  const std = Math.floor(min / 60);
  if (std < 24) return `seit ${std} Std.`;
  const tage = Math.floor(std / 24);
  return tage === 1 ? "seit 1 Tag" : `seit ${tage} Tagen`;
}

/** ANFR-1 (09.11.2026 · Wilfrid : « le texte doit être plus premium… mieux
 *  dargestellt ») : DIE DAUER ALLEIN, für die Zeile — « eben », « 12 Min. »,
 *  « 3 Std. », « 1 Tag », « 20 Tage ». Der ganze Satz (`wartetSeitText`)
 *  bleibt im `aria-label` : kürzer im Auge, gleich für den Schirmleser. */
export function warteKurz(seit, jetzt = new Date()) {
  const t = ms(seit);
  if (!Number.isFinite(t)) return "";
  const min = Math.max(0, Math.round((+jetzt - t) / 60000));
  if (min < 2) return "eben";
  if (min < 60) return `${min} Min.`;
  const std = Math.floor(min / 60);
  if (std < 24) return `${std} Std.`;
  const tage = Math.floor(std / 24);
  return tage === 1 ? "1 Tag" : `${tage} Tage`;
}

/** Tage bis zu einem Datum (Kalendertage, negativ = vorbei). */
function tageBis(datum, jetzt) {
  const t = ms(/^\d{4}-\d{2}-\d{2}$/.test(String(datum || "")) ? `${datum}T12:00:00Z` : datum);
  if (!Number.isFinite(t)) return null;
  const heute = Date.parse(`${berlinTag(new Date(+jetzt)) || new Date(+jetzt).toISOString().slice(0, 10)}T12:00:00Z`);   // audit 11.11 (mitteilungen H2) : le jour de BERLIN — à 00:30 le jour UTC est encore la veille
  return Math.round((t - heute) / TAG_MS);
}

/** « 2026-11-03 » → « 03.11.2026 », auch mitten im Text. */
export const datumDe = (s) => String(s == null ? "" : s).replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g, "$3.$2.$1");

const kwText = (x) => { const k = kwVon(x); return k ? `KW ${k.kw}` : ""; };

// ---------------- Dringlichkeit ----------------
/**
 * 3 = dringend, 2 = bald, 1 = normal. Zwei Gründe heben eine Zeile :
 * die WARTEZEIT (≥ 2 Tage dringend, ≥ 1 Tag bald) und die NÄHE des Termins,
 * den sie betrifft (heute/morgen dringend, ≤ 7 Tage bald). Eine Krankmeldung
 * ist immer dringend — die Einsatzleitung muss am selben Morgen ersetzen
 * (n°96). Der höhere der Gründe gilt.
 */
export function dringlichkeit({ seit = null, faellig = null, krank = false } = {}, jetzt = new Date()) {
  let p = 1;
  const st = wartestufe(seit, jetzt);
  if (st === "lange") p = 3; else if (st === "wartet") p = 2;
  const bis = faellig ? tageBis(faellig, jetzt) : null;
  if (bis != null) { if (bis <= 1) p = 3; else if (bis <= 7) p = Math.max(p, 2); }
  if (krank) p = 3;
  return p;
}

const oeffnen = (art) => ({ id: "oeffnen", label: "Öffnen", ziel: ARTEN[art].ansicht });

function zeile(art, felder, jetzt) {
  const f = { maName: "", maId: null, titel: "", detail: "", seit: null, faellig: null, baustelle: "", kw: "", ...felder };
  const prioritaet = dringlichkeit({ seit: f.seit, faellig: f.faellig, krank: f.krank }, jetzt);
  const { krank, ...rest } = f;   // eslint-disable-line no-unused-vars
  return {
    ...rest, art, maName: clean(f.maName), baustelle: clean(f.baustelle),
    kw: f.kw || kwText(f.faellig || f.seit),
    prioritaet, stufe: wartestufe(f.seit, jetzt),
    aktionen: f.aktionen || [oeffnen(art)],
    ziel: f.ziel || { view: ARTEN[art].ansicht },
  };
}

// ---------------- die Quellen, je eine kleine Lesung ----------------
function ausPosteingang(faeden, jetzt) {
  return (faeden || []).filter((f) => f && f.konvId && !f.archiviert && !f.vomBuero)
    .map((f) => zeile("nachricht", {
      id: `nachricht:${f.konvId}`, maName: f.wer, maId: f.maId || null,
      titel: f.abteilung && f.abteilung.label ? `an ${f.abteilung.label}` : "Nachricht",
      detail: clean(f.letzterText), seit: f.letzteTs || null, ungelesen: f.ungelesen || 0,
      faden: f,
      aktionen: [{ id: "antworten", label: "Antworten" }, { id: "archivieren", label: "Archivieren" }],
      ziel: { view: "msgs" },
    }, jetzt));
}

/** Das alte Mitteilungs-Brett (`state:msgs`) : ungelesene Nachrichten des
 *  Mitarbeiters, je Person eine Zeile, in den Themen des Profils. */
function ausMitteilungen(msgs, topics, mitarbeiter, jetzt) {
  if (!Array.isArray(msgs)) return [];
  const erlaubt = Array.isArray(topics) ? topics : null;
  const je = new Map();
  for (const m of msgs) {
    if (!m || m.from !== "ma" || m.rd) continue;
    if (erlaubt && !erlaubt.includes(msgTopic(m))) continue;
    const k = clean(m.maId) || clean(m.name);
    if (!k) continue;
    const g = je.get(k) || { maId: m.maId || null, n: 0, erste: null, letzte: null };
    g.n += 1;
    if (!g.erste || String(m.ts) < String(g.erste.ts)) g.erste = m;
    if (!g.letzte || String(m.ts) > String(g.letzte.ts)) g.letzte = m;
    je.set(k, g);
  }
  const nameVon = (id) => ((mitarbeiter || []).find((x) => x && x.id === id) || {}).name || "";
  return [...je.entries()].map(([k, g]) => zeile("nachricht", {
    id: `mitteilung:${k}`, maId: g.maId, maName: nameVon(g.maId) || clean(g.letzte.name) || k,
    titel: g.n === 1 ? "1 ungelesene Mitteilung" : `${g.n} ungelesene Mitteilungen`,
    detail: clean(g.letzte.text).slice(0, 160), seit: g.erste.ts || null, ungelesen: g.n,
    aktionen: [{ id: "nachrichten", label: "Lesen" }], ziel: { view: "msgs" },
  }, jetzt));
}

const ANTRAG_WORT = { urlaub: "Urlaubsantrag", krank: "Krankmeldung", sonstige: "Antrag", gespraech: "Gesprächswunsch" };

function ausAntraegen(antraege, drole, jetzt) {
  return (antraege || []).filter((a) => a && !a.deletedAt && abwesenheitUnentschieden(a.status)
    && !WARTET_AUF_ANDERE.has(clean(a.status)) && kannBearbeiten(drole, a.typ))
    .map((a) => {
      const abw = a.typ === "urlaub" || a.typ === "krank";
      const zeitraum = a.von ? (a.bis && a.bis !== a.von ? `${datumDe(a.von)} – ${datumDe(a.bis)}` : datumDe(a.von)) : "";
      const text = datumDe(clean(a.detail || a.grund || a.text));
      return zeile(abw ? "abwesenheit" : "antrag", {
        id: `antrag:${a.id}`, maName: a.name, maId: a.maId || a.mitarbeiterId || null,
        titel: ANTRAG_WORT[a.typ] || "Antrag", detail: (text && text.includes(datumDe(a.von || "-")) ? [text] : [zeitraum, text]).filter(Boolean).join(" · "),
        seit: a.erstellt || a.createdAt || a.ts || null, faellig: a.von || null, krank: a.typ === "krank",
        ziel: { view: "antr" }, aktionen: [{ id: "oeffnen", label: "Entscheiden", ziel: "antr" }],
      }, jetzt);
    });
}

const SONSTIGE_WORT = { tausch: "Schichttausch", vorschuss: "Vorschuss" };

function ausSonstigen(antraege, drole, jetzt) {
  return (antraege || []).filter((a) => a && !a.geloescht && !a.deletedAt
    && !SONSTIGE_ERLEDIGT.has(clean(a.status)) && !WARTET_AUF_ANDERE.has(clean(a.status)) && kannBearbeiten(drole, a.typ))
    .map((a) => {
      const ref = a.schichtRef || {};
      const betragZahl = a.typ === "vorschuss" && vorschussBetragSichtbar(drole) ? zahlAusDe(a.betrag) : null;   // audit 11.11 (mitteilungen H4) : « 5,5 » se lit, un champ vide n'affiche rien
        const betrag = betragZahl == null ? "" : euro(betragZahl);
      const genehmigt = clean(a.status) === "genehmigt";
      return zeile("antrag", {
        id: `sonstig:${a.id}`, maName: a.name, maId: a.mitarbeiterId || null,
        titel: (SONSTIGE_WORT[a.typ] || "Antrag") + (genehmigt ? " · genehmigt, Umsetzung offen" : ""),
        detail: [betrag, clean(a.grund)].filter(Boolean).join(" · "),
        baustelle: ref.baustelle || "", seit: a.createdAt || null, faellig: ref.datum || (/^\d{4}-\d{2}-\d{2}/.test(String(ref.tag == null ? "" : ref.tag)) ? ref.tag : null),   /* FAUTE-A2-partiels-02 : `tag` est le numéro du jour (0–6), pas une date — lu en premier, il rendait le Tausch « dringend » et « KW 1 » */
        ziel: { view: "antr" }, aktionen: [{ id: "oeffnen", label: genehmigt ? "Umsetzen" : "Entscheiden", ziel: "antr" }],
      }, jetzt);
    });
}

/** Kraftstoff, Material, LN : die « Neue Anfragen von Mitarbeitern » ihrer
 *  Module (`maAnfragen` aus ausgabeRueckgabe.js), gleich geformt. */
function ausMaAnfragen(art, liste, jetzt, { name, wort, aktion }) {
  return (liste || []).filter(Boolean).map((e) => zeile(art, {
    id: `${art}:${e.id}`, maName: name(e), maId: (e.anfrage && e.anfrage.maId) || (e.einreichung && e.einreichung.maId) || null,
    titel: wort(e), detail: (e.meta || []).filter(Boolean).join(" · "), baustelle: e.baustelle,
    seit: (e.ohneDatum ? (e.box && ((e.box.boxRec && e.box.boxRec.ts) || e.box.eingereichtAm || e.box.ts)) : e.datum) || null /* audit 11.11 (mitteilungen H3) : `ohneDatum` = le datum est le début du chantier, pas la remise */, kw: (e.kws && e.kws[0] ? `KW ${Number(String(e.kws[0]).split("-W")[1])}` : ""),
    aktionen: [{ id: "oeffnen", label: aktion, ziel: ARTEN[art].ansicht }],
  }, jetzt));
}

function ausUnterkunft(personen, jetzt) {
  return (personen || []).filter((p) => p && p.name).map((p) => zeile("unterkunft", {
    id: `unterkunft:${p.id || p.baustelle + ":" + p.name}`, maName: p.name, maId: p.maId || null,
    titel: p.status === "pruefen" ? "Unterkunft prüfen" : "Braucht eine Unterkunft",
    detail: [p.tageText, p.naechte ? `${p.naechte} ${p.naechte === 1 ? "Nacht" : "Nächte"}` : ""].filter(Boolean).join(" · "),
    baustelle: p.baustelle, faellig: p.von || null, kw: p.kwLabel || "",
    aktionen: [{ id: "oeffnen", label: "Zuordnen", ziel: "unterkunft" }],
  }, jetzt));
}

/** Eine Stellungnahme wartet auf das Büro, sobald der Mitarbeiter geantwortet
 *  hat und seine Schuldfrage noch nicht entschieden ist. */
function ausStellungnahmen(liste, mitarbeiter, jetzt) {
  const nameVon = (id) => ((mitarbeiter || []).find((x) => x && x.id === id) || {}).name || "";
  const out = [];
  for (const s of liste || []) {
    if (!s || s.geloescht || s.deletedAt) continue;
    const ant = s.antworten || {}, schuld = s.schuldfrage || {};
    for (const maId of s.verursacher || []) {
      const a = ant[maId];
      if (!a || !clean(a.text) || schuld[maId]) continue;
      out.push(zeile("stellungnahme", {
        id: `stellungnahme:${s.id}:${maId}`, maId, maName: nameVon(maId) || maId,
        titel: clean(s.betreff) || "Stellungnahme", detail: clean(a.text).slice(0, 160),
        baustelle: s.baustelle, seit: a.beantwortetAm || a.erfasstAm || null,
        aktionen: [{ id: "oeffnen", label: "Bewerten", ziel: "notation" }],
      }, jetzt));
    }
  }
  return out;
}

// ---------------- die Schlange ----------------
/** Dringendes zuerst ; bei gleicher Dringlichkeit wartet das Älteste vorn ;
 *  ohne Zeitpunkt nach dem nächsten Termin ; dann nach Name (stabil). */
export function sortiereWarteschlange(zeilen) {
  const zeit = (z) => { const t = ms(z.seit); return Number.isFinite(t) ? t : Infinity; };
  const termin = (z) => { const t = ms(z.faellig); return Number.isFinite(t) ? t : Infinity; };
  return [...(zeilen || [])].sort((a, b) => (b.prioritaet - a.prioritaet)
    || (zeit(a) - zeit(b)) || (termin(a) - termin(b))
    || clean(a.maName).localeCompare(clean(b.maName), "de") || String(a.id).localeCompare(String(b.id)));
}

/**
 * ANFR-1 : DIE BÄNDER DER SCHLANGE — « mieux sortiert » (Wilfrid, 09.11.2026).
 * Die Disposition liest von oben nach unten : was überfällig ist, dann was
 * diese Woche fällig wird, dann das Neue. Die Reihenfolge INNERHALB eines
 * Bandes bleibt die der Schlange (das Älteste vorn) — nichts wird umgestellt,
 * nur benannt. Die Dringlichkeit ist dieselbe (`dringlichkeit`), kein neues
 * Recht, keine neue Regel.
 */
export const GRUPPEN = Object.freeze([
  { id: "dringend", prio: 3, titel: "Dringend", unter: "überfällig, bis morgen fällig, krank gemeldet oder seit 2 Tagen offen" },
  { id: "bald", prio: 2, titel: "Diese Woche", unter: "wartet seit einem Tag oder wird bald fällig" },
  { id: "neu", prio: 1, titel: "Neu", unter: "neu oder ohne Datum" },
]);

/** Die Schlange in ihren Bändern ; ein leeres Band erscheint nicht.
 *  @returns {{ id, prio, titel, unter, zeilen }[]} */
export function gruppiereWarteschlange(zeilen) {
  const sortiert = sortiereWarteschlange(zeilen);
  return GRUPPEN
    .map((g) => ({ ...g, zeilen: sortiert.filter((z) => z.prioritaet === g.prio) }))
    .filter((g) => g.zeilen.length > 0);
}

/**
 * DIE SCHLANGE. `quellen` trägt, was die Domänen gelesen haben ; eine Quelle,
 * die `undefined` ist, wurde nicht gelesen und zählt in `ungelesen` — sie wird
 * nie als « nichts offen » gezeigt (n°450).
 * @returns {{ zeilen, arten, ungelesen }}
 */
export function anfragenWarteschlange({ drole, ansichten = [], schreibRechte = null, quellen = {}, mitarbeiter = [], topics = null, jetzt = new Date(), ohneMaFaden = false } = {}) {
  const arten = sichtbareArten({ drole, ansichten, schreibRechte, ohneMaFaden });
  const q = quellen || {};
  const zeilen = [];
  const ungelesen = [];
  const nimm = (art, schluessel, f) => {
    if (!arten.includes(art)) return;
    const v = q[schluessel];
    if (v === undefined || v === null) { ungelesen.push(schluessel); return; }
    zeilen.push(...f(v));
  };
  nimm("nachricht", "posteingang", (v) => ausPosteingang(v, jetzt));
  nimm("nachricht", "mitteilungen", (v) => ausMitteilungen(v, topics, mitarbeiter, jetzt));
  if (arten.includes("abwesenheit") || arten.includes("antrag")) {
    if (q.antraege === undefined || q.antraege === null) ungelesen.push("antraege");
    else zeilen.push(...ausAntraegen(q.antraege, drole, jetzt).filter((z) => arten.includes(z.art)));
  }
  nimm("antrag", "sonstige", (v) => ausSonstigen(v, drole, jetzt));
  nimm("kraftstoff", "kraftstoff", (v) => ausMaAnfragen("kraftstoff", v, jetzt, {
    name: (e) => (e.anfrage && (e.anfrage.name || e.anfrage.maName)) || "",
    wort: (e) => (String(e.id).startsWith("mb:") ? "Tankbeleg zu prüfen" : "Tankanfrage"),
    aktion: "Prüfen" }));
  nimm("material", "material", (v) => ausMaAnfragen("material", v, jetzt, {
    name: (e) => (e.einreichung && e.einreichung.maName) || "",
    wort: (e) => `Rückgabe · ${e.titel || "Material"}`, aktion: "Rückgabe prüfen" }));
  nimm("ln", "ln", (v) => ausMaAnfragen("ln", v, jetzt, {
    name: (e) => (e.box && (e.box.wer || e.box.sakra)) || "",
    wort: (e) => e.titel || "Leistungsnachweis", aktion: "LN prüfen" }));
  nimm("unterkunft", "unterkunft", (v) => ausUnterkunft(v, jetzt));
  nimm("stellungnahme", "stellungnahmen", (v) => ausStellungnahmen(v, mitarbeiter, jetzt));
  // Eine Zeile pro id — zwei Lesungen desselben Fakts zählen einmal.
  const gesehen = new Set();
  const eindeutig = zeilen.filter((z) => (gesehen.has(z.id) ? false : (gesehen.add(z.id), true)));
  return { zeilen: sortiereWarteschlange(eindeutig), arten, ungelesen };
}

// ---------------- Filter, Suche, Zahlen ----------------
const fold = (s) => clean(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

/** `art` = "alle" | eine Art ; `suche` trifft Mitarbeiter (und Baustelle). */
export function filtereWarteschlange(zeilen, { art = "alle", suche = "" } = {}) {
  const s = fold(suche);
  return (zeilen || []).filter((z) => (art === "alle" || !art || z.art === art)
    && (!s || fold(z.maName).includes(s) || fold(z.baustelle).includes(s)));
}

/** Die Zahlen für Kopf, Chips und — wenn gewünscht — das Menü-Abzeichen. */
export function warteschlangeZahlen(zeilen) {
  const z = zeilen || [];
  const jeArt = {};
  for (const x of z) jeArt[x.art] = (jeArt[x.art] || 0) + 1;
  const nachrichten = z.filter((x) => x.art === "nachricht").reduce((s, x) => s + (x.ungelesen || 0), 0);
  return {
    gesamt: z.length, jeArt, dringend: z.filter((x) => x.prioritaet >= 3).length,
    ungeleseneNachrichten: nachrichten, anfragen: z.filter((x) => x.art !== "nachricht").length,
    vorn: sortiereWarteschlange(z)[0] || null,
  };
}

/** Initialen für den Avatar : « Jan Novak » → « JN », « novak » → « NO ». */
export function initialen(name) {
  const t = clean(name).split(/[\s,.-]+/).filter(Boolean);
  if (!t.length) return "?";
  if (t.length === 1) return t[0].slice(0, 2).toUpperCase();
  return (t[0][0] + t[t.length - 1][0]).toUpperCase();
}

export const _intern = { isoTag, tageBis };

// ============================================================
//  13.11.2026 · FAUTE-A2-partiels-03 (OUI M1 10:06Z) — LA FILE MONTRAIT DU
//  TRAVAIL SANS DROIT DE DÉCISION. Teamleiter et QM voient les vues « ln » et
//  « notation » en lecture seule, mais la file leur listait les LN et les
//  Stellungnahmen comme du travail à faire. Sous EIN, ces deux sortes ne
//  vont qu'à qui peut décider (darfSchreiben). Sous AUS (défaut), la file
//  d'avant, mot pour mot. Fiche : docs/schalter/mitteilungen-arten-nur-mit-entscheidung.md
// ============================================================
export const NUR_MIT_ENTSCHEIDUNG_SCHALTER = "mitteilungen.arten_nur_mit_entscheidung";
function nurMitEntscheidungAn() { try { return schalterAn(NUR_MIT_ENTSCHEIDUNG_SCHALTER); } catch { return false; } }
