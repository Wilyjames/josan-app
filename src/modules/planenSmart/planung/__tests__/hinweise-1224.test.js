// A1 SMART (24.12.2026, V5 §7.4.7) — « Im Plan aufgefallen » : les phrases du plan, une par personne ou Baustelle, sans répéter « Zu tun ».
import { describe, it, expect, vi } from "vitest";
import { hinweisZeilen, hinweisGruppen, wochenHinweiseMelden, planHinweiseStand, planHinweiseHoeren } from "../planHinweise.js";
import { PLAN_REGEL, PLAN_TEXT, kastenAnker } from "../../../../lib/smart/beifahrerPlan.js";
import { spaeter, aufschuebeLesen } from "../../../../lib/smart/aufschub.js";

const W = { tag: "KW 32", monday: "2026-08-03T00:00:00.000Z", blocks: [{ titles: Array(7).fill("Hanau") }, { titles: Array(7).fill("Kandel") }] }, JETZT = "2026-08-03T08:00:00.000Z";
const satz = (regel, text, bi, d, mehr = {}) => ({ id: `${regel}|${bi}|${d}|${mehr.person || ""}`, regel, text, schwere: "orange", baustelle: W.blocks[bi].titles[0], aktion: { view: "plan", anker: kastenAnker(bi, d) }, ...mehr });
const lies = (x) => hinweisZeilen({ week: W, jetzt: JETZT, ...x });
describe("Im Plan aufgefallen", () => {
  it("la même Doppelschicht sur cinq jours : une ligne, les deux Baustellen", () => {
    const r = lies({ saetze: [0, 1, 2, 3, 4].map((d) => satz(PLAN_REGEL.DOPPELSCHICHT, PLAN_TEXT.doppelschicht, 1, d, { person: "Muster A", baustellen: ["Hanau", "Kandel"] })) });
    expect(r).toHaveLength(1); expect(r[0]).toMatchObject({ wer: "Muster A", wo: "Hanau, Kandel", tage: "Mo bis Fr", bi: 1 }); expect(r[0].glieder).toHaveLength(5);
  });
  it("le repos dit ses heures et passe devant l'orange", () => {
    const r = lies({ saetze: [satz(PLAN_REGEL.UNTERKUNFT, PLAN_TEXT.kein_bett, 0, 0, { person: "Muster B" }), satz(PLAN_REGEL.RUHE, PLAN_TEXT.ruhe, 0, 3, { person: "Muster A", schwere: "rot", gemessen: 450 })] });
    expect(r.map((z) => z.wer)).toEqual(["Muster A", "Muster B"]); expect(r[0].zusatz).toBe("7,5 Std.");
  });
  it("ce que « Zu tun » dit déjà ne revient pas : Posten offen, Nachweis refusé par la porte", () => {
    const nur = satz(PLAN_REGEL.UNVOLLSTAENDIG, PLAN_TEXT.unvollstaendig, 0, 1, { fehlt: ["name_zur_funktion", "soll"], tage: [1] }), mehr = { ...nur, id: "x", fehlt: ["name_zur_funktion", "uhrzeit"], tage: [1, 2] };
    expect(lies({ saetze: [nur] })).toEqual([]); expect(lies({ saetze: [mehr] })[0]).toMatchObject({ wo: "Hanau", tage: "Di und Mi", zusatz: "Uhrzeit fehlt", schichten: 2 });
    const n = satz(PLAN_REGEL.NACHWEIS, PLAN_TEXT.nachweis, 0, 2, { person: "Muster A", objekte: ["Ausweis"] }), tuer = { art: "tuer", name: "Muster A", bi: 0, d: 2, gruende: [{ code: "dokument" }] };
    expect(lies({ saetze: [n] })[0].zusatz).toBe("Ausweis"); expect(lies({ saetze: [n], punkte: [tuer] })).toEqual([]);
  });
  it("trois Kästen du même lieu : UNE ligne, le nombre de Schichten et ce qui manque ; un manque de certains jours dit ses jours", () => {
    const l = (bi, tage, fehltJeTag) => satz(PLAN_REGEL.UNVOLLSTAENDIG, PLAN_TEXT.unvollstaendig, bi, tage[0], { baustelle: "Ledermuseum", tage, fehlt: ["tp"], fehltJeTag });
    const r = lies({ saetze: [l(0, [3, 4], { 3: ["tp"], 4: ["tp", "uhrzeit"] }), l(1, [5, 6], { 5: ["tp", "soll"], 6: ["tp"] }), satz(PLAN_REGEL.UNVOLLSTAENDIG, PLAN_TEXT.unvollstaendig, 1, 0, { baustelle: "Kaiserlei", tage: [0], fehlt: ["material"] })] });
    expect(r.map((z) => [z.wo, z.schichten, z.tage, z.zusatz])).toEqual([["Kaiserlei", 1, "Mo", "Material fehlt"], ["Ledermuseum", 4, "Do bis So", "Treffpunkt, Uhrzeit (Fr) fehlen"]]);
    expect(r[1].glieder).toHaveLength(2);
  });
  it("trajet sans place : la personne sans place, sa Baustelle, son jour ; une place libérée seule se tait", () => {
    const f = { id: "f1", baustelle: "Kandel", tag: "2026-08-05", stand: "platz_frei", weg: ["Muster B"], ohnePlatz: ["Muster C"], treffpunkt: "Bahnhof" };
    expect(lies({ fahrten: [f] })[0]).toMatchObject({ wer: "Muster C", wo: "Kandel", tage: "Mi", bi: 1, zusatz: "Bahnhof" });
    expect(lies({ fahrten: [{ ...f, ohnePlatz: [] }, { ...f, tag: "2026-08-02" }] })).toEqual([]);
  });
  it("« Später » cache toute la ligne jusqu'au lendemain, et un fait changé revient", () => {
    const m = new Map(), sp = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }, s = [0, 1].map((d) => satz(PLAN_REGEL.DOPPELSCHICHT, PLAN_TEXT.doppelschicht, 0, d, { person: "Muster A" }));
    const z = lies({ saetze: s })[0]; spaeter(sp, { aufgabe: { id: z.id, gleiche: z.glieder }, jetzt: JETZT });
    expect(lies({ saetze: s, aufschuebe: aufschuebeLesen(sp) })).toEqual([]); expect(lies({ saetze: s, aufschuebe: aufschuebeLesen(sp), jetzt: "2026-08-05T08:00:00.000Z" })).toHaveLength(1);
    expect(lies({ saetze: s.map((x) => ({ ...x, schwere: "rot" })), aufschuebe: aufschuebeLesen(sp) })).toHaveLength(1);
  });
  it("une ligne par sujet, le plus grave d'abord", () => {
    const r = hinweisGruppen(lies({ saetze: [satz(PLAN_REGEL.UNTERKUNFT, PLAN_TEXT.kein_bett, 0, 0, { person: "Muster B" }), satz(PLAN_REGEL.UNTERKUNFT, PLAN_TEXT.kein_bett, 1, 1, { person: "Muster C" }), satz(PLAN_REGEL.RUHE, PLAN_TEXT.ruhe, 0, 3, { person: "Muster A", schwere: "rot", gemessen: 450 })] }));
    expect(r.map((g) => [g.text, g.zeilen.length])).toEqual([[PLAN_TEXT.ruhe, 1], [PLAN_TEXT.kein_bett, 2]]);
  });
  it("le dépôt : même contenu, personne n'est réveillé ; rien de lu, rien d'inventé", async () => {
    const f = vi.fn(), weg = planHinweiseHoeren(f), S = []; wochenHinweiseMelden({ week: W, planSaetze: S }); wochenHinweiseMelden({ week: W, planSaetze: S }); await Promise.resolve();
    expect(f).toHaveBeenCalledTimes(1); expect(planHinweiseStand().tag).toBe("KW 32"); weg(); wochenHinweiseMelden({}); expect(lies({})).toEqual([]);
  });
});
