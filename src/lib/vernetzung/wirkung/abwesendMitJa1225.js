// ============================================================
//  Z4 · 25.12.2026 (ordre du Chef, 13:18 et 13:30 ; COORD, 14:50 et 15:20) — ABWESEND, ABER BESTÄTIGT EINGEPLANT : EIN VORSCHLAG MIT « JA ».
//  Schlüssel planung:nur_einsatzleitung_1225. Bisher hob das bloße Öffnen einer Woche die Zusage auf (bestaetigung/repository.js#abwesenheitAbgleichen).
//  Jetzt schreibt das Öffnen nichts. Der Durchgang findet den Konflikt und legt je Schicht einen Auftrag an :
//   · Stufe 3 (Standard) : er wartet auf ein Ja ; Stufe 4, eigens so eingestellt : angekündigt, dann von selbst ; darunter : was die Stufe sagt.
//   · Vor dem Schreiben werden Woche, Zusage und Abwesenheit neu gelesen. Besteht der Konflikt nicht mehr : nichts, und das steht da.
//   · « Rückgängig » setzt die Zusage zurück und schließt den Fall.
//  Im Auftrag stehen weder Name noch Grund der Abwesenheit : die Woche, die Schicht, die Nummer der Person (ohne Nummer ein Kennwert), Baustelle und Tag.
//  Schlüssel AUS : der Schritt von gestern (Deckel 1), kein Auslöser.
// ============================================================
import { berlinTag, berlinTagPlus, isoDay, montagVonWeekTag } from "../../dates.js";
import { gleicherName } from "../../format.js";
import { packen, auspacken, mitBild, sagbar } from "../../rueckBild1224.js";
import { darfSchreiben, schreibRechteAktuell } from "../../roles.js";
import { verlaufAkteur } from "../../verlauf.js";
import { lesungenGefallenSeitLaden } from "../../lesungGefallen.js";

export const ABGLEICH_GESTE_ID = "pl.app.abwesenheitAbgleich.abwesenheitAbgleichen";
const ABLAUF = "D1.app.abwesenheitAbgleich", SCHRITT = "app.abwesenheitAbgleichen", RUECK = "Rückgängig (Zwilling)";
const txt = (v) => (v == null ? "" : String(v).trim()), L = (x) => (Array.isArray(x) ? x : []);
const darf = () => { try { const a = verlaufAkteur() || {}; return darfSchreiben("bestaetigung", a.drole, schreibRechteAktuell()) === true; } catch { return false; } };
const WEG = "Diese Person ist an dem Tag nicht mehr abwesend, oder die Schicht ist nicht mehr bestätigt. Nichts geändert.", UNGELESEN = "Plan oder Abwesenheiten sind gerade nicht gelesen. Nichts geändert.";

/** Die Abwesenheiten, frisch : { antraege, verf, sd } ; null : nicht gelesen. */
async function abwesenheitenLesen() {
  const [{ abwesenheitTor }, { sGet }, { stammdatenLesen }] = await Promise.all([import("../../../modules/abwesenheit/repository.js"), import("../../storage.js"), import("../../lohnsaetze.js")]);
  const vor = lesungenGefallenSeitLaden(), [antraege, verf, sd] = await Promise.all([abwesenheitTor.liste(), sGet("state:verf", {}), stammdatenLesen()]);
  return Array.isArray(antraege) && sd && Array.isArray(sd.mitarbeiter) && lesungenGefallenSeitLaden() === vor ? { antraege, verf: verf || {}, sd } : null;
}
/** Dieselbe Frage wie im Wochenplan : (Name, Nummer, Tag) → Grund oder null. */
export async function prueferVon({ antraege, verf, sd }) {
  const [{ absenzenFuer, maIdAusName }, { buildAbsences, isAbsent }] = await Promise.all([import("../../../modules/bestaetigung/abwesendNachMaId1224.js"), import("../../woche.js")]), alle = buildAbsences(antraege);
  const istAbwesend = (name, id, iso) => {
    if (!iso) return null; const abs = absenzenFuer({ antraege, abs: alle, sd, name, id, iso }), tag = new Date(`${iso}T12:00:00`), m = id && sd.mitarbeiter.find((x) => x && x.id === id);
    return isAbsent(abs, name, tag) || (m && m.name && !gleicherName(m.name, name) ? isAbsent(abs, m.name, tag) : null) || (id && verf[id] && verf[id][iso] === "nein" ? "nicht verfügbar" : null);
  };
  return { istAbwesend, maId: (name) => maIdAusName(sd, name) };
}
/** Wer es ist, ohne Namen : die Nummer, sonst ein Kennwert. */
async function personVon(k) { if (txt(k.maId)) return txt(k.maId); const { kurzHash } = await import("../../../modules/zwillingZustand/kurzHash.js"); return `n-${kurzHash(txt(k.name).toLowerCase())}`; }

/** Wen und welche Schicht es betrifft : beim Anzeigen gelesen, nie gespeichert ; nur für den, der diese Schichten bearbeiten darf. */
async function worauf(e = {}) {
  if (!darf()) return ""; const [{ stammdatenLesen }, { planungRepository }, { weekEinsaetze }, { sKey }] = await Promise.all([import("../../lohnsaetze.js"), import("../../../data/repositories/planung.js"), import("../../woche.js"), import("../../../modules/bestaetigung/logic.js")]);
  const m = L((await stammdatenLesen() || {}).mitarbeiter).find((x) => x && txt(x.id) === e.personId); let name = m && txt(m.name);
  if (!name) { const week = await planungRepository.readWeek(e.wocheId); for (const x of week && Array.isArray(week.blocks) ? weekEinsaetze(week) : []) if (sKey(x) === e.schichtId && (await personVon({ name: x.name })) === e.personId) name = txt(x.name); }
  const tag = /^\d{4}-\d{2}-\d{2}$/.test(e.datum) ? new Date(`${e.datum}T12:00:00Z`).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }) : "";
  return [name, tag, e.titel].filter(Boolean).join(" · ");
}

/** [{ schluessel, ctx }] ; null : nicht gelesen. Diese Woche und alle späteren, in denen überhaupt jemand abwesend ist. */
export async function abwesendFunde(jetzt = new Date()) {
  const vor = lesungenGefallenSeitLaden(), q = await abwesenheitenLesen(); if (!q) return null;
  const [{ rueckRepository }, { planungRepository }, { abwesenheitInKraft }] = await Promise.all([import("../../../modules/bestaetigung/repository.js"), import("../../../data/repositories/planung.js"), import("../../../modules/abwesenheit/regeln.js")]);
  const heute = berlinTag(jetzt), ab = berlinTagPlus(heute, -((new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7)), zeiten = [];
  for (const a of q.antraege) if (a && a.von && ["urlaub", "krank", "abwesend"].includes(a.typ) && abwesenheitInKraft(a)) zeiten.push([txt(a.von).slice(0, 10), txt(a.bis || a.von).slice(0, 10)]);
  for (const je of Object.values(q.verf)) for (const [iso, wert] of Object.entries(je || {})) if (wert === "nein") zeiten.push([iso, iso]);
  const tags = L(await planungRepository.listWeeks()).filter((t) => { const m = montagVonWeekTag(t), mo = m && isoDay(m); return mo && mo >= ab && zeiten.some(([v, b]) => v <= berlinTagPlus(mo, 6) && b >= mo); });
  const p = await prueferVon(q), aus = [];
  for (const tag of tags) {
    const week = await planungRepository.readWeek(tag); if (!week || !Array.isArray(week.blocks)) continue;
    for (const k of (await rueckRepository.abwesenheitAbgleichen({ week, ...p, jetzt, nurLesen: true })).konflikte) {
      const personId = await personVon(k); aus.push({ schluessel: `${ABGLEICH_GESTE_ID}:${tag}:${k.schichtKey}:${personId}`, ctx: { wocheId: tag, schichtId: k.schichtKey, personId, titel: txt(k.baustelle), datum: k.tagIso } });
    }
  }
  return lesungenGefallenSeitLaden() === vor ? aus : null;
}

export const ABGLEICH_GESTE = Object.freeze({
  id: ABGLEICH_GESTE_ID, ablauf: ABLAUF, schritt: SCHRITT, text: "Zusage aufheben: Person ist abwesend",
  entwurf: (c = {}) => ({ wocheId: txt(c.wocheId), schichtId: txt(c.schichtId), personId: txt(c.personId), titel: txt(c.titel), datum: txt(c.datum) }),
  rueckGeht: mitBild, reservieren: true,
  darf, worauf,
  ausfuehren: async (e) => {
    const [q, { planungRepository }, { bestaetigungRueckweg }] = await Promise.all([abwesenheitenLesen(), import("../../../data/repositories/planung.js"), import("../../../modules/bestaetigung/rueckweg1224.js")]);
    const week = q && await planungRepository.readWeek(e.wocheId); if (!week || !Array.isArray(week.blocks)) throw sagbar(UNGELESEN);
    const r = await bestaetigungRueckweg.abwesenheitAufheben({ week, ...(await prueferVon(q)), nur: async (k) => k.schichtKey === e.schichtId && (await personVon(k)) === e.personId });
    if (!r) throw sagbar(WEG); return { wocheId: e.wocheId, fallId: r.fallId, wieder: packen(r) };
  },
  rueckgaengig: async (e, ctx, ergebnis = {}) => { const { bestaetigungRueckweg } = await import("../../../modules/bestaetigung/rueckweg1224.js"), a = verlaufAkteur() || {}; await bestaetigungRueckweg.abwesenheitZurueckstellen({ ...auspacken(ergebnis.wieder), wer: txt(ctx && ctx.wer) || txt(a.name) || null, grund: RUECK }); },
});
export const ABGLEICH_AUSLOESER = Object.freeze({ id: ABGLEICH_GESTE_ID, geste: ABGLEICH_GESTE_ID, domaene: "plan", ablauf: ABLAUF, schritt: SCHRITT,
  async finden(cache, jetzt = new Date()) { if (!cache.has("plan:abwesend")) cache.set("plan:abwesend", abwesendFunde(jetzt).catch(() => null)); return (await cache.get("plan:abwesend")) || []; } });
