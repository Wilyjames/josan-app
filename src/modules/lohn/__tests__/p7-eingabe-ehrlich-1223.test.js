// P7-LOHN · 23.12.2026 — une saisie allemande se lit juste, une écriture refusée ne dit pas « gespeichert », un mois clos garde ses Feiertage.
// Les clics eux-mêmes sont joués dans l'app montée (docs du lot). Monde inventé.
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
const zu = vi.hoisted(() => ({ alle: {}, sicher: true }));
vi.mock("../../abschluss/repository.js", async (o) => { const m = await o(); return { ...m, abschlussRepository: { ...m.abschlussRepository, list: async () => zu.alle } }; });
vi.mock("../../../lib/sperrLesung.js", async (o) => ({ ...(await o()), sperrSicher: () => zu.sicher }));
import { feiertagAenderungSchreiben } from "../feiertagSchreiben.js";
import { feiertagEntfernen, feiertagHinzufuegen, feiertagJahrZuruecksetzen } from "../../../lib/feiertagListe.js";
import { zuschlagSatzEintragen, saetzeUebersicht } from "../zuschlagSaetze.js";
import { uebernahmeAusfuehren } from "../datevPnrUebernahme.js";
import { zahlEingabeLesen } from "../../../lib/zahlEingabe.js";

describe("P7 · Feiertage", () => {
  const SD = { mitarbeiter: [] };
  const ruf = async (r, antwort = true, alt = SD) => { const g = []; const f = await feiertagAenderungSchreiben({ alt, neu: r.sd, jahr: 2026, setStammdaten: async (x) => { g.push(x); return antwort; } }); return [g.length, f]; };
  it("① mois ouvert : écrit ; mois clos : rien n'est écrit, et la raison nomme le mois", async () => {
    zu.alle = {}; expect(await ruf(feiertagEntfernen(SD, "2026-12-25"))).toEqual([1, ""]);
    zu.alle = { "2026-12": { status: "geschlossen" } };
    const [n, f] = await ruf(feiertagEntfernen(SD, "2026-12-25")); expect(n).toBe(0); expect(f).toMatch(/Dezember 2026.*geschlossen/);
    expect((await ruf(feiertagHinzufuegen(SD, "2026-12-15", "Übung")))[0]).toBe(0);
    expect(await ruf(feiertagHinzufuegen(SD, "2027-03-15", "Übung"))).toEqual([1, ""]);   // une AUTRE année que celle montrée, ouverte
  });
  it("② « Zurück zum Kalender » : refusé seulement si un jour d'un mois clos bouge", async () => {
    const eigen = feiertagHinzufuegen(SD, "2026-11-18", "Übung").sd, r = feiertagJahrZuruecksetzen(eigen, 2026);
    zu.alle = { "2026-10": { status: "geschlossen" } }; expect((await ruf(r, true, eigen))[0]).toBe(1);
    zu.alle = { "2026-11": { status: "geschlossen" } }; expect((await ruf(r, true, eigen))[0]).toBe(0);
  });
  it("③ verrou illisible → rien n'est écrit ; ④ serveur qui refuse → « Nicht gespeichert », jamais un succès", async () => {
    zu.alle = {}; zu.sicher = false; expect((await ruf(feiertagEntfernen(SD, "2026-12-25")))[0]).toBe(0);
    zu.sicher = true; expect((await ruf(feiertagEntfernen(SD, "2026-12-25"), false))[1]).toMatch(/Nicht gespeichert/);
  });
});

describe("P7 · une écriture refusée se dit, et ne laisse aucune trace", () => {
  it("⑤ Zuschlagssatz : `false` → erreur, pas de trace ; `true` → une trace", async () => {
    const sd = { mitarbeiter: [] }, z = saetzeUebersicht(sd, "2026-12-01").find((x) => !x.gesperrt);
    const eingabe = { art: z.art, name: z.name, wert: "30", gueltigAb: "2027-01-01" }, spuren = [];
    const ruf = (ok) => zuschlagSatzEintragen({ sd, eingabe, drole: "lohn", geschlossen: [], schreiben: async () => ok, journal: (...a) => spuren.push(a) });
    await expect(ruf(false)).rejects.toThrow(/Nicht gespeichert/); expect(spuren).toEqual([]);
    await ruf(true); expect(spuren.length).toBe(1);
  });
  it("⑥ DATEV-PNr. : refusé → `fertig` faux, aucune trace", async () => {
    const sd = { mitarbeiter: [{ id: "a", name: "Anna Test" }] }, zeilen = [{ nr: 1, an: true, maId: "a", name: "Anna Test", pnr: "123", status: "eindeutig" }], spuren = [];
    const ruf = (ok) => uebernahmeAusfuehren({ sd, zeilen, drole: "lohn", setStammdaten: async () => ok, journal: (...a) => spuren.push(a) });
    const r = ruf(false); expect(r.geschrieben.length).toBe(1); expect(await r.fertig).toBe(false); expect(spuren).toEqual([]);
    expect(await ruf(true).fertig).toBe(true); expect(spuren.length).toBe(1);
  });
});

describe("P7 · « 3.000 » vaut trois mille euros", () => {
  it("⑦ le champ de la maison rend 3000, et les cinq champs Büro-Personal l'emploient", async () => {
    expect(zahlEingabeLesen("3.000", { nachkomma: 2 }).wert).toBe(3000); for (const [t, w] of [["2.850,50", 2850.5], ["2.750", 2750], ["1.250,50", 1250.5], ["12.345,67", 12345.67], ["2750", 2750], ["2750,5", 2750.5]]) expect(zahlEingabeLesen(t, { nachkomma: 2 }).wert).toBe(w);
    const q = fs.readFileSync("src/modules/lohn/components/BueroPersonal.jsx", "utf8");
    for (const f of ["fixgehalt", "stundenlohn", "stundenTag", "stundenWoche", "stundenMonat"]) { expect(q).toMatch(new RegExp(`<ZahlFeld[^>]*value=\\{form\\.${f}\\}`)); expect(q).not.toMatch(new RegExp(`<input[^>]*value=\\{form\\.${f}\\}`)); }
  });
});
