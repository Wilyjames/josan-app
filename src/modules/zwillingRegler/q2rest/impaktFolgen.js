// ============================================================
//  Z1 · LOT N3 · reste Q2 (13.12.2026), contre-audit 6.P1 — L'APERÇU D'IMPACT DIT AUSSI CE QUI SUIT LA PERSONNE :
//  le LIT (Unterkunft), l'EINWEISUNG obligatoire de la Schicht et le MATÉRIEL qui lui est remis.
//  Clé `n3:q2_reste_1213` (readFromKarte, seul « an » allume). AUS : rien n'appelle ce fichier.
//
//  Fonctions PURES (ni React, ni réseau, rien n'est écrit) ; elles prennent ce que le lecteur a déjà lu :
//   · planSchicht   — ce que LE PLAN dit d'une Schicht (bloc, jour) : date, chantier, heure, Einweisung (Pflicht et
//                     statut du jour, zusatz.js), lignes de matériel du jour (`mat[].tag`, avec leur destinataire),
//                     les personnes posées et le Soll ;
//   · wechselFolgen — pour une liste de changements { schicht, rein, raus, reinEingewiesen }, les phrases allemandes
//                     et leur ton : { art: "unterkunft"|"einweisung"|"material", ton, text }.
//  RÈGLES :
//   (1) Unterkunft — `maUnterkunftAm` (la règle du module Unterkunft) au JOUR de la Schicht : celui qui ARRIVE a-t-il un
//       lit, et ce lit est-il au chantier de la Schicht (`u.baustelle`) ? Celui qui PART garde-t-il un lit au chantier
//       qu'il quitte ? Unterkünfte non lues → une seule phrase « nicht geprüft », jamais un « ok ».
//   (2) Einweisung — la Schicht porte « Einweisung ist Pflicht » (Zusatz du jour). Il n'existe AUCUN registre des
//       Einweisungen par personne : pour qui REJOINT une Schicht (Tausch), seule une confirmation explicite compte
//       (`einweisungBestaetigt` du Tausch) ; pour qui est déjà posé sur la Schicht (Plan senden), le statut du jour
//       (erfolgt / Unterschrift ausstehend / Nachweis erhalten) vaut pour l'équipe posée. Rien n'est déduit du passé.
//   (3) Material — seulement les lignes de matériel du JOUR qui nomment un destinataire (`empfaenger`/`empfaengerId`) :
//       c'est la seule remise par personne que le plan porte. Pas de ligne nominative → aucune phrase (le plan ne dit pas
//       que le matériel suit quelqu'un).
//  Aucun montant, aucune donnée de santé, aucune écriture.
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";
import { clean, gleicherName } from "../../../lib/format.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { einweisungNormalisieren } from "../../einsatzsteuerung/zusatz.js";
import { maUnterkunftAm } from "../../unterkunft/logic.js";
import { sollNormalisieren } from "../../../lib/sollBesetzung.js";

export const Q2_IMPAKT_SCHALTER = "n3:q2_reste_1213";
/** Le seul lecteur de la clé pour l'aperçu ; toute erreur de lecture = AUS. */
export function q2ImpaktAn(karte = null) {
  try { return ((karte || readFromKarte()) || {})[Q2_IMPAKT_SCHALTER] === "an"; } catch { return false; }
}

/** Les statuts du jour qui disent « l'équipe posée a été eingewiesen ». */
export const EINWEISUNG_ERFASST = Object.freeze(["erfolgt", "unterschrift_ausstehend", "nachweis_erhalten"]);
export const TON_RANG = Object.freeze({ gefahr: 0, warn: 1, ungemessen: 2, info: 3, ok: 4 });

const zahl = (v) => (v === null || v === undefined || v === "" ? null : (Number.isInteger(+v) ? +v : null));
export const deTag = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
const wer = (p) => (p ? clean(p.name) || "Die Person" : "");

/** Ce que le plan dit de la Schicht (bloc `block`, jour `tag`) de la semaine `week`, ou null (introuvable). */
export function planSchicht(week, block, tag) {
  const bi = zahl(block), d = zahl(tag);
  const b = week && Array.isArray(week.blocks) && bi != null ? week.blocks[bi] : null;
  const D = b && Array.isArray(b.days) && d != null ? b.days[d] : null;
  if (!b || !D) return null;
  const dd = week.monday ? dayDate(week.monday, d) : null;
  const ei = einweisungNormalisieren(D.z && D.z.einweisung);
  const personen = [];
  (Array.isArray(b.pers) ? b.pers : []).forEach((p, pi) => {
    const c = p && p.perDay && p.perDay[d];
    if (!c) return;
    const ab = clean(c.abgerechnet), gm = clean(c.gemeldet);
    personen.push({ pi, name: ab || gm, maId: ab ? clean(c.abMaId) : clean(c.maId), funktion: clean(c.funktion), zweitfunktion: clean(c.zweitfunktion) });
  });
  return {
    weekTag: clean(week.tag), block: bi, tag: d,
    datum: (dd && isoDay(dd)) || "",
    baustelle: clean((b.titles || [])[d]) || clean((b.titles || []).find(Boolean)),
    adresse: clean(b.addr),
    uhrzeit: clean(D.uhrzeit), sid: clean(D.sid),
    einweisungPflicht: !!(ei && ei.pflicht), einweisungStatus: (ei && ei.status) || "",
    mat: (Array.isArray(b.mat) ? b.mat : []).filter((m) => m && Number(m.tag) === d && clean(m.name))
      .map((m) => ({ name: clean(m.name), menge: clean(m.menge), einheit: clean(m.einheit), empfaenger: clean(m.empfaenger), empfaengerId: clean(m.empfaengerId) })),
    personen,
    soll: sollNormalisieren(b.soll) || null,
  };
}

/** La même personne ? (identifiant d'abord quand les deux le portent, sinon le nom.) */
export function gleichePerson(a, b) {
  if (!a || !b) return false;
  const ia = clean(a.maId || a.id), ib = clean(b.maId || b.id);
  if (ia && ib) return ia === ib;
  return !!clean(a.name) && !!clean(b.name) && gleicherName(a.name, b.name);
}

function bettVon(uk, p, datum) {
  if (!Array.isArray(uk) || !p || !datum) return null;
  try {
    return (clean(p.maId) && maUnterkunftAm(uk, clean(p.maId), datum)) || (clean(p.name) && maUnterkunftAm(uk, clean(p.name), datum)) || null;
  } catch { return null; }
}
const gleicherOrt = (a, b) => !!clean(a) && !!clean(b) && clean(a).toLowerCase() === clean(b).toLowerCase();

/** (1) Unterkunft pour un changement. `modus` : "tausch" (dit aussi l'absence de lit) | "senden" (seulement le désaccord). */
export function unterkunftFolgen(w, uk, { modus = "tausch" } = {}) {
  const s = w && w.schicht;
  if (!s || !s.datum) return [];
  const out = [];
  const T = deTag(s.datum), B = s.baustelle || "der Baustelle";
  if (w.rein) {
    const hit = bettVon(uk, w.rein, s.datum);
    const haus = hit && (clean(hit.unterkunft.name) || "einer Unterkunft");
    const hausB = hit && clean(hit.unterkunft.baustelle);
    if (hit && hausB && !gleicherOrt(hausB, s.baustelle)) out.push({ art: "unterkunft", ton: "warn", text: `${wer(w.rein)} hat am ${T} ein Bett in ${haus} (Baustelle ${hausB}) — passt nicht zur Schicht auf ${B}. Bett umbuchen oder Fahrt prüfen.` });
    else if (hit && hausB && modus === "tausch") out.push({ art: "unterkunft", ton: "ok", text: `${wer(w.rein)} hat am ${T} ein Bett in ${haus} — passt zur Baustelle ${B}.` });
    else if (hit && !hausB && modus === "tausch") out.push({ art: "unterkunft", ton: "info", text: `${wer(w.rein)} hat am ${T} ein Bett in ${haus}; dieser Unterkunft ist keine Baustelle zugeordnet.` });
    else if (!hit && modus === "tausch" && Array.isArray(uk)) out.push({ art: "unterkunft", ton: "info", text: `${wer(w.rein)} hat am ${T} kein Bett gebucht — falls nötig, Unterkunft bei ${B} buchen.` });
  }
  if (w.raus) {
    const hit = bettVon(uk, w.raus, s.datum);
    const haus = hit && (clean(hit.unterkunft.name) || "einer Unterkunft");
    const hausB = hit && clean(hit.unterkunft.baustelle);
    if (hit && (!hausB || gleicherOrt(hausB, s.baustelle))) out.push({ art: "unterkunft", ton: "warn", text: `${wer(w.raus)} verlässt die Schicht, das Bett in ${haus} am ${T} bleibt gebucht — umbuchen oder freigeben.` });
  }
  return out;
}

/** (2) Einweisung pour un changement. */
export function einweisungFolge(w) {
  const s = w && w.schicht;
  if (!s || !s.einweisungPflicht) return null;
  const T = deTag(s.datum), B = s.baustelle || "dieser Schicht";
  if (!w.rein) return { art: "einweisung", ton: "warn", text: `Auf ${B} am ${T} ist eine Einweisung Pflicht — wer die Schicht übernimmt, braucht eine erfasste Einweisung.` };
  if (w.reinEingewiesen) return { art: "einweisung", ton: "ok", text: `Einweisung von ${wer(w.rein)} für ${B} am ${T} ist erfasst.` };
  return { art: "einweisung", ton: "warn", text: `Auf ${B} am ${T} ist eine Einweisung Pflicht — für ${wer(w.rein)} ist auf dieser Schicht keine Einweisung erfasst.` };
}

const empfaengerVon = (m) => ({ name: m.empfaenger, maId: m.empfaengerId });
const menge = (m) => [m.menge, m.einheit].filter(Boolean).join(" ");

/** (3) Material : les lignes nominatives du jour qui suivent la personne qui part, ou qui nomment quelqu'un d'absent. */
export function materialFolgen(w, { modus = "tausch" } = {}) {
  const s = w && w.schicht;
  if (!s) return [];
  const nominativ = (s.mat || []).filter((m) => m.empfaenger || m.empfaengerId);
  if (!nominativ.length) return [];
  const T = deTag(s.datum), B = s.baustelle || "der Baustelle";
  const out = [];
  for (const m of nominativ) {
    const e = empfaengerVon(m);
    const was = `„${m.name}“${menge(m) ? ` (${menge(m)})` : ""}`;
    if (modus === "tausch" && w.raus && gleichePerson(e, w.raus)) {
      out.push({ art: "material", ton: "warn", text: `${was} ist ${wer(w.raus)} zugeteilt — geht nicht von selbst an ${w.rein ? wer(w.rein) : "die nachfolgende Person"} über.` });
    } else if (modus === "senden" && !(s.personen || []).some((p) => p.name && gleichePerson(e, p))) {
      out.push({ art: "material", ton: "warn", text: `${was} ist ${e.name || "einer Person"} zugeteilt — am ${T} steht ${e.name || "diese Person"} nicht auf ${B} im Plan.` });
    }
  }
  return out;
}

/**
 * Les conséquences d'une liste de changements, triées par ton (gefahr, warn, ungemessen, info, ok), sans doublon.
 * `wechsel` : [{ schicht: planSchicht(...), rein?:{name,maId}, raus?:{name,maId}, reinEingewiesen?:bool }]
 * `unterkuenfte` : la liste du module Unterkunft, ou null (non lue).
 * `modus` : "tausch" (un changement de personne) | "senden" (le plan part tel qu'il est) | "ablehnen" (la personne part).
 * → { folgen:[{art,ton,text}], gelesen:{ plan, unterkunft } }
 */
export function wechselFolgen({ wechsel = [], unterkuenfte = null, modus = "tausch", max = 8 } = {}) {
  const liste = (Array.isArray(wechsel) ? wechsel : []).filter((w) => w && w.schicht);
  const out = [];
  if (!liste.length) return { folgen: [], gelesen: { plan: false, unterkunft: Array.isArray(unterkuenfte) } };
  const ukModus = modus === "senden" ? "senden" : "tausch";
  if (!Array.isArray(unterkuenfte)) out.push({ art: "unterkunft", ton: "ungemessen", text: "Unterkünfte nicht gelesen — Betten nicht geprüft." });
  else for (const w of liste) out.push(...unterkunftFolgen(w, unterkuenfte, { modus: ukModus }));
  if (modus === "senden") {
    // Une phrase par Schicht à Einweisung obligatoire non faite, avec le nombre de personnes qui partent dessus.
    const je = new Map();
    for (const w of liste) {
      const s = w.schicht;
      if (!s.einweisungPflicht || EINWEISUNG_ERFASST.includes(s.einweisungStatus)) continue;
      const k = `${s.weekTag}|${s.block}|${s.tag}`;
      const x = je.get(k) || { s, n: 0 };
      x.n += 1; je.set(k, x);
    }
    for (const { s, n } of je.values()) out.push({ art: "einweisung", ton: "warn", text: `Auf ${s.baustelle || "einer Schicht"} am ${deTag(s.datum)} ist eine Einweisung Pflicht und noch nicht erfasst — ${n} ${n === 1 ? "Person geht" : "Personen gehen"} mit diesem Plan hinaus.` });
    const gesehen = new Set();
    for (const w of liste) {
      const k = `${w.schicht.weekTag}|${w.schicht.block}|${w.schicht.tag}`;
      if (gesehen.has(k)) continue;
      gesehen.add(k);
      out.push(...materialFolgen(w, { modus: "senden" }));
    }
  } else {
    for (const w of liste) { const e = einweisungFolge(w); if (e) out.push(e); }
    for (const w of liste) out.push(...materialFolgen(w, { modus: "tausch" }));
  }
  const ohneDoppel = [...new Map(out.map((f) => [f.text, f])).values()];
  const sortiert = ohneDoppel.map((f, i) => ({ f, i })).sort((a, b) => ((TON_RANG[a.f.ton] ?? 9) - (TON_RANG[b.f.ton] ?? 9)) || (a.i - b.i)).map((x) => x.f);
  return { folgen: sortiert.slice(0, max), weitere: Math.max(0, sortiert.length - max), gelesen: { plan: true, unterkunft: Array.isArray(unterkuenfte) } };
}

// ------------------------------------------------------------
//  Les changements de chaque geste de l'aperçu, depuis ce que le lecteur a lu (semaines par weekTag).
// ------------------------------------------------------------
/** L'adresse (weekTag, block, tag) d'un Einsatz (`${weekTag}_${bi}_${d}_${pi}`) ou d'un schichtRef. */
export function einsatzOrt(e) {
  if (!e) return null;
  if (e.weekTag != null && zahl(e.block) != null && zahl(e.tag) != null && typeof e.id !== "string") return { weekTag: String(e.weekTag), block: zahl(e.block), tag: zahl(e.tag) };
  const s = String(e.id || "");
  const t = s.split("_");
  if (t.length < 4) return null;
  t.pop();
  const tag = zahl(t.pop()), block = zahl(t.pop());
  const weekTag = t.join("_");
  return weekTag && block != null && tag != null ? { weekTag, block, tag } : null;
}

/** Tausch : celui qui demande part, le collègue nommé (ou personne) arrive. `wochen` : Map weekTag → semaine. */
export function tauschWechsel(antrag, wochen) {
  const a = antrag || {};
  const r = a.schichtRef || {};
  const week = wochen && wochen.get ? wochen.get(String(r.weekTag || "")) : null;
  const schicht = week ? planSchicht(week, r.block, r.tag) : null;
  if (!schicht) return [];
  const rein = a.zielMitarbeiterId || clean(a.zielName) ? { name: clean(a.zielName) || clean(a.zielMitarbeiterName), maId: clean(a.zielMitarbeiterId) } : null;
  if (rein && !rein.name) rein.name = "Der Kollege";
  return [{ schicht, raus: { name: clean(a.name), maId: clean(a.mitarbeiterId) }, rein, reinEingewiesen: !!a.einweisungBestaetigt }];
}

/** Plan senden / Bestätigung : chaque Einsatz sur sa Schicht. `rolle` : "rein" (il part avec le plan) | "raus" (il refuse). */
export function einsaetzeWechsel(einsaetze, wochen, { rolle = "rein" } = {}) {
  const out = [];
  for (const e of Array.isArray(einsaetze) ? einsaetze : []) {
    const o = einsatzOrt(e);
    const week = o && wochen && wochen.get ? wochen.get(o.weekTag) : null;
    const schicht = week ? planSchicht(week, o.block, o.tag) : null;
    if (!schicht) continue;
    const p = { name: clean(e.name), maId: clean(e.maId) };
    out.push(rolle === "raus" ? { schicht, raus: p, rein: null } : { schicht, rein: p, raus: null, reinEingewiesen: EINWEISUNG_ERFASST.includes(schicht.einweisungStatus) });
  }
  return out;
}

// ------------------------------------------------------------
//  Ce que le volet montre (ImpaktFolgen.jsx) et la ligne repliée.
// ------------------------------------------------------------
export const FOLGE_ART = Object.freeze({ unterkunft: "Unterkunft", einweisung: "Einweisung", material: "Material" });
export const FOLGE_WORT = Object.freeze({ gefahr: "dringend", warn: "prüfen", ok: "passt", info: "Hinweis", ungemessen: "nicht geprüft" });
export const FOLGE_TITEL = Object.freeze({
  tausch: "Unterkunft, Einweisung, Material",
  senden: "Mit dem Plan: Unterkunft, Einweisung, Material",
  ablehnen: "Bei Ablehnung: Unterkunft, Einweisung, Material",
});
/** Les lignes à montrer (avec l'état « wird geprüft », « nicht gelesen », « nichts betroffen »). */
export function folgenZeilen(f) {
  if (!f) return [];
  if (f.laedt) return [{ art: null, ton: "info", text: "Unterkunft, Einweisung und Material werden geprüft …" }];
  if (!f.gelesen || !f.gelesen.plan) return [{ art: null, ton: "ungemessen", text: "Plan dieser Schicht nicht gelesen — Unterkunft, Einweisung und Material nicht geprüft." }];
  const l = Array.isArray(f.folgen) ? f.folgen : [];
  if (!l.length) return [{ art: null, ton: "ok", text: "Kein Bett, keine Einweisungspflicht und kein zugeteiltes Material betroffen." }];
  return f.weitere ? [...l, { art: null, ton: "info", text: `${f.weitere} weitere ${f.weitere === 1 ? "Folge" : "Folgen"} — im Plan prüfen.` }] : l;
}

/** Combien de conséquences demandent un geste (gefahr/warn) — pour la ligne repliée. */
export const folgenPruefen = (f) => (f && Array.isArray(f.folgen) ? f.folgen.filter((x) => x.ton === "warn" || x.ton === "gefahr").length : 0);
