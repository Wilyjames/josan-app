// S2-HANDELN (24.12.2026) — « Diesen Weg nehmen » quand le serveur ne répond pas à l'instant du Ja : pour CHAQUE geste, jamais « erledigt », jamais « nichts geändert ».
import { describe, it, expect } from "vitest";
import { handPlan, handAusfuehren, handZurueck } from "../index.js";
import { gescheitert } from "../form.js"; import { stempelNachziehen, wocheNachher, planSenden } from "../handgriffe/plan.js"; import { urteil } from "../../../../../../lib/assistent/antwortFehlt.js";
import { falscheWelt, AKTIONEN } from "./_falsch.js";

const LESEN = new Set(["nichtMehrDabei"]);
const ja = async (w, a) => handAusfuehren(await handPlan([a], { porten: w.p }), { ja: true, porten: w.p });
const PANNE = { "réseau coupé": "Failed to fetch", "503 d'une passerelle": "503 Service Unavailable", "504 en HTML": "<html><body>504 Gateway Time-out</body></html>" };
const gut = async (a) => { const w = falscheWelt(), erg = await ja(w, a); return { w, erg, ruf: w.namen().filter((n) => !LESEN.has(n)) }; };

describe("hand · sans réponse du serveur", () => {
  it.each(Object.keys(AKTIONEN))("%s", async (k) => {
    const g = await gut(AKTIONEN[k]); if (g.erg.schritte[0].stand !== "erledigt" || !g.ruf.length) return;   // ce geste s'arrête avant d'écrire dans ce monde : ses propres bancs le couvrent
    for (const text of Object.values(PANNE)) {
      const w = falscheWelt(); for (const n of g.ruf) w.welt.kaputt[n] = text; const erg = await ja(w, AKTIONEN[k]), s = erg.schritte[0];
      expect(s.stand, `${k} ${text}`).toBe("nicht_bestaetigt"); expect(s.grund).toMatch(/Keine Antwort vom Server|nicht bestätigt/); expect(erg.satz).toMatch(/Bitte prüfen|nicht bestätigt/i); expect(erg.satz).not.toMatch(/^Erledigt|Nichts wurde/);
    }
    const w = falscheWelt(); for (const n of g.ruf) w.welt.kaputt[n] = "Keine Berechtigung für diesen Bereich."; const nein = await ja(w, AKTIONEN[k]); expect(nein.schritte[0].stand, k).not.toBe("nicht_bestaetigt"); expect(nein.schritte[0].stand).not.toBe("erledigt");
  });
  it("la plupart des gestes ont vraiment été joués ici", async () => { let n = 0; for (const a of Object.values(AKTIONEN)) { const g = await gut(a); if (g.erg.schritte[0].stand === "erledigt" && g.ruf.length) n += 1; } expect(n).toBeGreaterThanOrEqual(12); });
  it("le retour sans réponse : ni « zurückgenommen » ni « ging nicht », et la suite s'arrête", async () => {
    const w = falscheWelt(), erg = await ja(w, AKTIONEN.fahrzeug); w.welt.kaputt.zuordnen = "Failed to fetch";
    const r = await handZurueck(erg, { porten: w.p }); expect(r.schritte[0].stand).toBe("nicht_bestaetigt"); expect(r.satz).toMatch(/^Rückgängig nicht bestätigt/); expect(r.stand).not.toBe("zurueck");
  });
  it("deux personnes en même temps : la seconde ne passe pas par-dessus la première", async () => {
    const w = falscheWelt(), eins = await handPlan([AKTIONEN.fahrzeug], { porten: w.p }), zwei = await handPlan([{ ...AKTIONEN.fahrzeug, werte: { ...AKTIONEN.fahrzeug.werte, mitarbeiterId: "m3", mitarbeiterName: "Carl Probe" } }], { porten: w.p });
    expect((await handAusfuehren(eins, { ja: true, porten: w.p })).stand).toBe("ganz"); const r = await handAusfuehren(zwei, { ja: true, porten: w.p });
    expect(r.schritte[0].stand).toBe("veraltet"); expect(w.welt.fz[0].mitarbeiterId).toBe("m2");
  });
  it("la chaîne rend sa panne sans lever : la porte tombée reste « nicht bestätigt », le refus de l'app reste un refus", () => {
    expect(urteil(gescheitert({ code: "tor_fehler", text: "plan_woche_schreiben: TypeError: Failed to fetch" })).art).toBe("unklar");
    expect(urteil(gescheitert({ code: "kein_tag", text: "An dieser Stelle ist kein Arbeitstag erfasst." })).art).toBe("nein"); expect(gescheitert(null).message).toBe("Die App hat das abgelehnt.");
  });
  it("le retour déposé sur l'appareil n'est pas « zurückgenommen »", async () => {
    const w = falscheWelt(), erg = await ja(w, AKTIONEN.fahrzeug), p = { ...w.p, wartet: () => true };
    const r = await handZurueck(erg, { porten: p }); expect(r.schritte[0].stand).toBe("wartet"); expect(r.satz).toMatch(/wartet auf Netz/); expect(r.stand).not.toBe("zurueck");
  });
  it("l'heure du changement suit la case ; une autre Schicht n'est pas touchée", () => {
    const tag = (sid, am) => ({ blocks: [{ days: [{ sid, ...(am ? { stand: { am, von: null } } : null) }] }] }), w = { block: 0, tag: 0 }, st = (x) => (x.blocks[0].days[0].stand || {}).am;
    const a = tag("s1", "2026-12-20T08:00:00Z"); expect(stempelNachziehen(a, tag("s1", "2026-12-24T05:00:00Z"), w)).toBe(true); expect(st(a)).toBe("2026-12-24T05:00:00Z");
    const b = tag("s1"); stempelNachziehen(b, tag("s1"), w, "2026-12-24T06:00:00Z"); expect(st(b)).toBe("2026-12-24T06:00:00Z");
    const c = tag("s1"); expect(stempelNachziehen(c, tag("s2", "2026-12-24T05:00:00Z"), w)).toBe(false); expect(st(c)).toBeUndefined();
    const woche = { blocks: [{ days: [{ sid: "s1" }], pers: [{ perDay: [{ gemeldet: "A" }] }] }] }, n = wocheNachher(woche, [{ block: 0, tag: 0, pi: 0, name: "B", id: "b" }], "2026-12-24T06:00:00Z"); expect(st(n)).toBe("2026-12-24T06:00:00Z"); expect(st(woche)).toBeUndefined();
  });
  it("personne à prévenir : le pas « Plan senden » est fait, la suite continue", () => { expect(planSenden.schonGut({}, { offen: 0 })).toMatch(/^Nichts zu senden/); expect(planSenden.schonGut({}, { offen: 2 })).toBe(""); expect(planSenden.schonGut({}, null)).toBe(""); });
});
