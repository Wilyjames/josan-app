// ============================================================
//  11.11.2026 · revue maHeute (rev-maheute 4) — F15 vu de Heute.
//  Urlaub accordé au NOM de X, semaine ANCIENNE dont la cellule du plan ne porte que le nom :
//  « 📍 Ich bin vor Ort » du héros de Heute passait (la porte ne connaissait pas le nom).
//  Après : Heute donne `mitarbeiterName` à la porte → refusé, rien d'écrit, l'homme LIT le refus.
//  Le banc joue le MAGASIN réel (démo) et le geste réel de Heute (checkinAusfuehren).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { checkinRef } from "../../antraege/logic.js";
import { sonstigeAntraegeRepository as repo, SONSTIGE_KEY, CHECKIN_ABWESEND } from "../../antraege/repository.js";
import { checkinAusfuehren } from "../checkin.js";

const TAG = "17.08-23.08.26", MONDAY = "2026-08-17", MI = 2;
const X = { id: "ma-rev-x", name: "Xaver Probe" }, Y = { id: "ma-rev-y", name: "Yusuf Zeuge" };
async function altePlanWoche() {   // cellule au NOM seul (semaine ancienne)
  const b = emptyBlock(); b.titles = Array(7).fill(""); b.titles[MI] = "P-REV"; b.days[MI].uhrzeit = "07:00-15:00";
  b.pers = [X, Y].map((p) => ({ perDay: Array(7).fill(null).map((_, d) => (d === MI ? { funktion: "SI", gemeldet: p.name, abgerechnet: "" } : { funktion: "SI", gemeldet: "", abgerechnet: "" })) }));
  await planungRepository.writeWeek(TAG, { tag: TAG, monday: MONDAY, blocks: [b] });
}
const schicht = (p) => ({ ref: checkinRef({ tag: TAG }, { block: 0, tag: MI }, p.id), startIso: "2026-08-19T05:00:00.000Z", baustelle: "P-REV" });
const checkins = () => ((MEM[SONSTIGE_KEY] || {}).checkins || []);

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("rev-maheute 4 · Heute : un homme en Urlaub accordé ne pointe pas, même sur une semaine ancienne", () => {
  it("X en Urlaub (Antrag au nom seul) : refusé, aucun check-in écrit, toast d'erreur", async () => {
    await altePlanWoche();
    await sSet("state:antraege", [{ id: "a1", typ: "urlaub", name: X.name, status: "genehmigt", erstellt: "2026-08-01T08:00:00.000Z", von: "2026-08-19", bis: "2026-08-19" }]);
    await sSet("state:verwaltung", { urlaubFreigaben: { a1: { status: "freigegeben" } } });
    const toast = vi.fn(), statusMelden = vi.fn(async () => ({ ok: true }));
    expect(await checkinAusfuehren({ sa: repo, me: X, schicht: schicht(X), toast, statusMelden })).toEqual({ ok: false, grund: "checkin" });
    expect(checkins()).toHaveLength(0);
    expect(statusMelden).not.toHaveBeenCalled();
    expect(toast.mock.calls[0]).toEqual([expect.stringContaining(CHECKIN_ABWESEND.slice(0, 12)), "err"]);
  });
  it("le collègue Y de la même Schicht pointe (aucun droit retiré)", async () => {
    await altePlanWoche();
    await sSet("state:antraege", [{ id: "a1", typ: "urlaub", name: X.name, status: "genehmigt", erstellt: "2026-08-01T08:00:00.000Z", von: "2026-08-19", bis: "2026-08-19" }]);
    const r = await checkinAusfuehren({ sa: repo, me: Y, schicht: schicht(Y), statusMelden: async () => ({ ok: true }) });
    expect(r).toEqual({ ok: true, status: true });
    expect(checkins()).toHaveLength(1);
  });
});
