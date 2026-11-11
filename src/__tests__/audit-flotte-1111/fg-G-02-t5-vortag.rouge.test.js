// AUDIT-1111 Flotte — Fahrgemeinschaft G-02 (voir docs/AUDIT-1111/flotte.md). Cas inventés. Rouge sur la prod 32i.
import { it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository } from "../../modules/fahrgemeinschaft/repository.js";
import { fgAnalyse, fgAlsFahrten } from "../../modules/fahrgemeinschaft/logic.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
beforeEach(() => { setDemo(true); setGlobalDemo(false); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });
it("départ recommandé la VEILLE : la confirmation le dit encore aux hommes", async () => {
  const v = fgAnalyse({ datum: "2026-11-20", baustelle: "Bau X", baustellenAdr: "Z",
    eintraege: [{ name: "Anton", von: "05:00" }, { name: "Bruno", von: "05:00" }],
    mitarbeiter: [{ id: "ma-a", name: "Anton", start: "A" }, { id: "ma-b", name: "Bruno", start: "A" }],
    fuehrerscheine: { "ma-a": { nummer: "X1", privatAuto: true } }, dist: (a, b) => (a === b ? 0 : 305) }).vorschlaege[0];
  // l'écran pré-remplit « Abfahrt » avec v.abfahrtEmpfohlen (FgVorschlaege.jsx l.367)
  const fg = await fahrgemeinschaftenRepository.bestaetigen({ ...v, treffpunkt: "", abfahrtZeit: v.abfahrtEmpfohlen }, "EL");
  const glocke = (await notificationsRepository.list({ art: "ma", maId: "ma-b", id: "ma-b" })) || [];
  const alle = JSON.stringify(MEM);
  const text = (glocke.map((n) => n.text).find((t) => /Bau X/.test(t)));
  console.log("VORTAG", JSON.stringify({ empf: v.abfahrtEmpfohlen, vortag: v.abfahrtVortag, glockeText: text, fahrtKarte: fgAlsFahrten([fg], "2026-11-20")[0].abfahrtZeit }));
  expect(text).toMatch(/Vortag|19\.11/);
});
