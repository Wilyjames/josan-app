// ============================================================
//  C2-ANSCHLUSS-MITTEL · 23.12.2026 — TROIS REGISTRES QUE LA PAGE CHARGEAIT OU ENTENDAIT SANS LES LIRE (relevé ANSCHLUSS-1223, « 77 retours,
//  2 demandes, 33 notes ») : les demandes de Leistungsnachweis (state:lnanfragen), les retours WhatsApp et téléphone (state:warueck), les notes
//  et Stellungnahmen (state:notation). LECTURE SEULE, par la lecture de l'app.
//  LES DROITS : l'écran qui les montre (ln · unbest ou wa · notation). Sans lui, { zu: true } ou la maison le dit ; la donnée n'est pas demandée.
//  NE SORT JAMAIS : le motif d'un refus, le texte d'une réponse, d'une note ou d'une décision, un téléphone.
// ============================================================
import { isoTag, liste, istObj, txt } from "../lesen/innen/_innen.js";
import { idVonNameEindeutig } from "../lesen/innen/_schichten.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { sichtWort } from "./serverSicht1223.js";

const kv = (key, leer) => import("../../../lib/storage.js").then((m) => m.sGetStand(key, leer)).then((r) => (istObj(r) && !r.gefallen ? r.wert ?? leer : null), () => null);
const norm = (n) => txt(n).normalize("NFC").toLowerCase().replace(/\s+/g, " ");
/** Étiquette de semaine → son lundi. */
const montage = (weeks) => new Map(liste(weeks).filter(istObj).map((w) => [txt(w.tag), kwGrenzen(isoTag(w.monday))]).filter(([k, g]) => k && g).map(([k, g]) => [k, g.von]));

export const LN_ANSICHT = "ln", RUECK_ANSICHTEN = Object.freeze(["unbest", "wa"]);

/** PUR : state:lnanfragen → [{ id, montag, bi, name, von, bis, status, am, mahnungen, letzte, an }]. `an` : combien de personnes, jamais lesquelles. */
export function lnAnfragenFlach(weeks, roh) {
  if (!Array.isArray(weeks) || !Array.isArray(roh)) return null;
  const mo = montage(weeks);
  return roh.filter((a) => istObj(a) && txt(a.id)).map((a) => { const k = txt(a.key).split("|"), bi = a.bi == null || a.bi === "" ? Number(k[1]) : Number(a.bi);
    return { id: txt(a.id), montag: mo.get(txt(a.tag) || k[0]) || null, bi: Number.isInteger(bi) ? bi : null, name: txt(a.titel) || null, von: isoTag(a.von) || null, bis: isoTag(a.bis) || null, status: txt(a.status) || "offen", am: isoTag(a.createdAt) || null, mahnungen: Number(a.mahnungen) || 0, letzte: isoTag(a.letzteMahnung) || null, an: liste(a.empfaenger).length }; });
}
export async function lnAnfragenLesen(weeks, rechte, { lesen = kv } = {}) { return rechte.includes(LN_ANSICHT) ? lnAnfragenFlach(weeks, await lesen("state:lnanfragen", [])) : null; }

/** PUR : state:warueck → une ligne par personne { ma, rueck: [{ montag, umfang, antwort, quelle, am, stand }] }, le plus récent d'abord. Un nom porté deux fois n'est à personne. */
export function rueckFlach(weeks, roh, mitarbeiter) {
  if (!Array.isArray(weeks) || !Array.isArray(roh) || !Array.isArray(mitarbeiter)) return null;
  const mo = montage(weeks), idVon = idVonNameEindeutig(mitarbeiter), je = new Map(mitarbeiter.filter((m) => istObj(m) && txt(m.id)).map((m) => [txt(m.id), []]));
  for (const r of roh) {
    const l = istObj(r) ? je.get(txt(r.maId) || idVon.get(norm(r.name))) : null; if (!l) continue;
    l.push({ montag: mo.get(txt(r.tag)) || null, umfang: r.umfang === "schicht" ? "schicht" : "woche", antwort: r.antwort === "abgelehnt" ? "abgelehnt" : "bestaetigt", quelle: txt(r.quelle) || null, am: isoTag(r.empfangen_am || r.erfasst_am) || null, stand: txt(r.st) || "offen" });
  }
  return [...je].map(([ma, rueck]) => ({ ma, rueck: rueck.sort((a, b) => txt(b.am).localeCompare(txt(a.am))) }));
}
/** Une ligne par personne ; sans l'écran : { ma, zu: true }. null : lecture tombée. */
export async function rueckLesen({ weeks, mitarbeiter, ...basis }, rechte, { lesen = kv } = {}) {
  if (!Array.isArray(mitarbeiter)) return null;
  if (!RUECK_ANSICHTEN.some((v) => rechte.includes(v)) || ["zu", "teil"].includes(sichtWort(basis, "state:warueck"))) return mitarbeiter.filter((m) => istObj(m) && txt(m.id)).map((m) => ({ ma: txt(m.id), zu: true }));
  return rueckFlach(weeks, await lesen("state:warueck", []), mitarbeiter);
}

/** PUR : state:notation → { personen: [{ ma, note, stufe, posten: [{ wort, punkte, am }] }], faelle: [{ id, baustelle, betreff, status, am, personen: [{ ma, schuld, antwort }] }], offen: [{ id, ma, wort, punkte, am }] }. `N` = notation/logic.js. */
export function notenAus(S, N) {
  if (!istObj(S) || !Array.isArray(S.bewertungEreignisse) || !Array.isArray(S.stellungnahmen)) return null;
  const E = S.bewertungEreignisse.filter((e) => istObj(e) && txt(e.mitarbeiterId));
  return {
    personen: [...new Set(E.map((e) => txt(e.mitarbeiterId)))].map((ma) => { const x = N.notationFuerMa(E, ma);
      return { ma, note: x.gesamt, stufe: N.noteStufe100(x.gesamt, S.regeln), posten: x.ereignisse.map((e) => ({ wort: N.quelleLabel(e.quelle), punkte: Number(e.delta) || 0, am: isoTag(e.createdAt) || null })).sort((a, b) => txt(b.am).localeCompare(txt(a.am))) }; }),
    faelle: S.stellungnahmen.filter((s) => istObj(s) && txt(s.id)).map((s) => ({ id: txt(s.id), baustelle: txt(s.baustelle) || null, betreff: txt(s.betreff) || null, status: txt(s.status) || "offen", am: isoTag(s.createdAt) || null,
      personen: liste(s.verursacher).map(txt).filter(Boolean).map((ma) => ({ ma, schuld: N.schuldStand(s, ma, E).status, antwort: !!txt(((s.antworten || {})[ma] || {}).text) })) })),
    offen: liste(S.notenVorschlaege).filter((v) => istObj(v) && txt(v.id) && v.status === "vorgeschlagen").map((v) => ({ id: txt(v.id), ma: txt(v.mitarbeiterId), wort: N.quelleLabel(v.quelle), punkte: Number(v.delta) || 0, am: isoTag(v.am || v.createdAt) || null })),
  };
}
/** Le serveur ne donne la Notation entière qu'à certains : sinon les points viennent sans personne ni valeur, et les réponses manquent. `noteZu`, `antwortZu` : à dire, jamais « noch keine Note » ni « fehlt ». */
export async function notenLesen({ lesen = kv, basis = null } = {}) {
  const wort = sichtWort(basis, "state:notation");
  if (wort === "zu") return { personen: [], faelle: [], offen: [], noteZu: true, antwortZu: true };
  const [S, N] = await Promise.all([lesen("state:notation", { bewertungEreignisse: [], stellungnahmen: [] }), import("../../notation/logic.js")]);
  const aus = notenAus(S, N);
  if (!aus || wort !== "teil") return aus;
  // en partie : les réponses manquent toujours ; les points seulement si le serveur n'a pas nommé la personne (20261223156000 la donne avec « alles lesen »)
  const punkte = Array.isArray(S.notenVorschlaege) && S.bewertungEreignisse.every((e) => istObj(e) && txt(e.mitarbeiterId));
  return { ...aus, ...(punkte ? {} : { personen: [], offen: [], noteZu: true }), antwortZu: true };
}
