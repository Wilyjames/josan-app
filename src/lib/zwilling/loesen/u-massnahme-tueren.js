// ============================================================
//  DER ZWILLING LÖST · DIE MASSNAHME, DIE TÜREN (FONCTIONS-1, 25.12.2026) — das Entscheidungscenter (statistik/entscheidungen.js), dieselben Regeln, derselbe Verlauf. Frisch gelesen, vor jedem Schreiben der Stand verglichen.
// ============================================================
import { anzeigeTag, berlinTag } from "../../dates.js"; import { darfSchreiben } from "../../roles.js";
import { kurzHash } from "../../../modules/zwillingZustand/kurzHash.js"; import { MN_TUER } from "./u-massnahme.js"; import { nichts, uhr } from "./vertrag.js";

const L = (l) => (Array.isArray(l) ? l.filter(Boolean) : []), txt = (v) => String(v == null ? "" : v).trim(), wort = (e) => txt(e && e.message) || "Nicht geschrieben.", RUECK = "Im Zwilling zurückgenommen", KEIN_RECHT = "Dein Profil darf das nicht schreiben. Gib es als Aufgabe weiter.";
const darf = (r, wer) => darfSchreiben(r, wer && wer.drole, (wer && wer.schreibRechte) || undefined);
export const MN_HAUS = Object.freeze({ heute: () => berlinTag(new Date()), async repo() { return (await import("../../../modules/statistik/entscheidungen.js")).entscheidungRepository; } });
/** Kennung aus der Meldung (Fingerabdruck) oder die echte. */
const finde = (l, id) => { const k = txt(id).replace(/^massnahme:/u, ""); return L(l).find((e) => txt(e.id) === k || kurzHash(e.id) === k) || null; };
async function status({ dinge, von, nach, grund = "" }, wer, H) {
  if (!darf("entscheidung", wer)) return nichts(dinge, KEIN_RECHT); if (nach === "Abgelehnt" && !txt(grund)) return nichts(dinge, "Bitte einen Grund schreiben.");
  const repo = await H.repo(), l = await repo.liste(), getan = [], nicht = [], davor = [];
  for (const id of L(dinge)) { const e = finde(l, id); if (!e) { nicht.push([id, "Diese Maßnahme gibt es nicht mehr."]); continue; } if (!L(von).includes(e.status)) { nicht.push([id, `Der Stand ist inzwischen « ${e.status} ».`]); continue; }
    const vorher = e.status; try { await repo.statusSetzen(e.id, nach, wer.name, txt(grund)); davor.push({ id: e.id, status: vorher }); getan.push(id); } catch (x) { nicht.push([id, wort(x)]); } }
  if (!getan.length) return { ...nichts(dinge, (nicht[0] || [])[1] || "Nichts zu tun."), nicht };
  const wie = { Entschieden: "angenommen", "In Umsetzung": "in Umsetzung", Umgesetzt: "umgesetzt", Abgelehnt: "abgelehnt" }[nach] || nach; return { getan, nicht, text: `${getan.length === 1 ? "Maßnahme" : `${getan.length} Maßnahmen`} ${wie}, ${uhr()}`, zurueck: { porte: "mnZurueck", args: { dinge: getan, davor, nach } } };
}
/** Zurück : nur, was seither niemand weitergeführt hat. */
async function zurueck({ dinge, davor, nach }, wer, H) {
  if (!darf("entscheidung", wer)) return nichts(dinge, KEIN_RECHT); const repo = await H.repo(), l = await repo.liste(); let grund = "";
  for (const x of L(davor)) { const e = finde(l, x.id); if (!e || e.status !== nach) { grund = "Diese Maßnahme wurde inzwischen weitergeführt."; continue; } try { await repo.statusSetzen(x.id, x.status, wer.name, RUECK); } catch (y) { grund = wort(y); } }
  return grund ? nichts(dinge, grund) : { getan: L(dinge), nicht: [], text: `Zurückgenommen, ${uhr()}`, zurueck: null };
}
async function frist({ dinge, tag, grund = "Neue Frist, im Zwilling gewählt", zuletzt = false }, wer, H) {
  if (!darf("entscheidung_vorschlag", wer)) return nichts(dinge, KEIN_RECHT); if (!/^\d{4}-\d{2}-\d{2}$/u.test(txt(tag))) return nichts(dinge, "Bitte einen Tag wählen."); if (!zuletzt && tag < H.heute()) return nichts(dinge, "Dieser Tag ist schon vorbei.");
  const repo = await H.repo(), id = L(dinge)[0], e = finde(await repo.liste(), id); if (!e) return nichts(dinge, "Diese Maßnahme gibt es nicht mehr."); const alt = txt(e.frist).slice(0, 10);
  try { await repo.korrigieren({ id: e.id, felder: { frist: tag }, grund, akteur: wer.name }); } catch (x) { return nichts(dinge, wort(x)); }
  return { getan: [id], nicht: [], text: zuletzt ? `Zurückgenommen, ${uhr()}` : `Neue Frist ${anzeigeTag(tag)}, ${uhr()}`, zurueck: zuletzt || !alt ? null : { porte: "mnFristZurueck", args: { dinge: [id], tag: alt } } };
}
async function wirkung({ dinge, betrag }, wer, H) {
  if (!darf("entscheidung", wer)) return nichts(dinge, KEIN_RECHT); const roh = txt(betrag).replace(/[€\s]/gu, ""), z = roh.includes(",") ? roh.replace(/\./gu, "").replace(",", ".") : roh; if (!z || !Number.isFinite(Number(z)) || Number(z) < 0) return nichts(dinge, "Bitte einen Betrag eintragen, zum Beispiel 250.");
  const repo = await H.repo(), id = L(dinge)[0], e = finde(await repo.liste(), id); if (!e) return nichts(dinge, "Diese Maßnahme gibt es nicht mehr.");
  let r; try { r = await repo.wirkungErfassen(e.id, Number(z), wer.name, e.erreicht != null ? "Neu gemessen, im Zwilling eingetragen" : ""); } catch (x) { return nichts(dinge, wort(x)); }
  return { getan: [id], nicht: [], text: `${txt(r && r.status) || "Ergebnis eingetragen"}, ${uhr()}`, zurueck: null };
}
export const mnTueren = (H = MN_HAUS) => ({ [MN_TUER.STATUS]: (a, w) => status(a, w, H), mnZurueck: (a, w) => zurueck(a, w, H), [MN_TUER.FRIST]: (a, w) => frist(a, w, H), mnFristZurueck: (a, w) => frist({ ...a, grund: RUECK, zuletzt: true }, w, H), [MN_TUER.WIRKUNG]: (a, w) => wirkung(a, w, H) });
export const TUEREN = mnTueren();
