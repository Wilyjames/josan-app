// BA-05 · AUDIT-1111 Flotte G-01 et G-02 (docs/AUDIT-1111/flotte.md, bancs
// rouges de M2.audit-flotte rejoués ici au vert). Cas inventés.
import { it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, fahrgemeinschaftRepository } from "../repository.js";
import { fgAnalyse, fgAlsFahrten } from "../logic.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

it("G-01 : le passager d'une FG confirmée ne monte pas dans une autre Fahrt du même jour", async () => {
  await fahrgemeinschaftenRepository.bestaetigen({ datum: "2026-11-20", baustelle: "Bau X", uhrzeit: "07:00", plaetze: 4,
    fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] }, "EL");
  const f = await fahrgemeinschaftRepository.anlegen({ datum: "2026-11-20", baustelle: "Bau Y",
    fahrerId: "ma-c", fahrerName: "Carlo", fahrzeugId: "privat", plaetze: 3 }, "EL");
  await expect(fahrgemeinschaftRepository.einsteigen(f.id, { maId: "ma-b", name: "Bruno" }, "EL"))
    .rejects.toThrow(/schon mit: Bau X \(als Mitfahrer\)/);
  // un autre jour : libre
  const g = await fahrgemeinschaftRepository.anlegen({ datum: "2026-11-21", baustelle: "Bau Y",
    fahrerId: "ma-c", fahrerName: "Carlo", fahrzeugId: "privat", plaetze: 3 }, "EL");
  await fahrgemeinschaftRepository.einsteigen(g.id, { maId: "ma-b", name: "Bruno" }, "EL");
});

it("G-01 : l'onglet « doppelt » lit aussi la FG confirmée", () => {
  const src = readFileSync(new URL("../components/FahrgemeinschaftBereich.jsx", import.meta.url), "utf8");
  expect(src).toMatch(/doppelFahrer\(\[\.\.\.alle, \.\.\.fgFahrten\], datum\)/);
});

it("G-02 : départ recommandé LA VEILLE — la cloche des hommes dit le jour du départ", async () => {
  const v = fgAnalyse({ datum: "2026-11-20", baustelle: "Bau X", baustellenAdr: "Z",
    eintraege: [{ name: "Anton", von: "05:00" }, { name: "Bruno", von: "05:00" }],
    mitarbeiter: [{ id: "ma-a", name: "Anton", start: "A" }, { id: "ma-b", name: "Bruno", start: "A" }],
    fuehrerscheine: { "ma-a": { nummer: "X1", privatAuto: true } }, dist: (a, b) => (a === b ? 0 : 305) }).vorschlaege[0];
  expect(v.abfahrtVortag).toBe(true);
  await fahrgemeinschaftenRepository.bestaetigen({ ...v, treffpunkt: "", abfahrtZeit: v.abfahrtEmpfohlen }, "EL");
  const glocke = (await notificationsRepository.list({ art: "ma", maId: "ma-b", id: "ma-b" })) || [];
  const text = glocke.map((n) => n.text).find((t) => /Bau X/.test(t));
  expect(text).toMatch(new RegExp(`Abfahrt ${v.abfahrtEmpfohlen} am 19\\.11\\.2026 \\(Vortag\\)`));
});

it("G-02 : la carte Fahrt d'une FG porte l'heure CONFIRMÉE (pas la recommandation) et son jour", () => {
  const [f] = fgAlsFahrten([{ id: "fg9", status: "Bestätigt", datum: "2026-11-20", baustelle: "Bau X",
    abfahrtEmpfohlen: "22:39", abfahrtZeit: "22:15", abfahrtTageVorher: 1, fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [] }], "2026-11-20");
  expect([f.abfahrtZeit, f.abfahrtTageVorher]).toEqual(["22:15", 1]);
});
