// Z2, 25.12.2026 — zurücknehmen und das Zurücknehmen selbst zurücknehmen, an den echten Türen (Speicher der Vorschau, erfundene Namen) ; und : keine zwei Türen mit demselben Namen.
import { it, expect, beforeEach } from "vitest"; import fs from "node:fs"; import { MEM, setDemo } from "../../lib/storage.js"; import { ZURUECK_TUER as T, lnZurueckTueren } from "../../modules/assistent/voll1224/lnZurueck1225.js";
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); }); const lies = (k) => (typeof MEM[k] === "string" ? JSON.parse(MEM[k]) : MEM[k]), t = lnZurueckTueren(), KEY = "21.12-27.12.26|3|1";
it("der Stand : weg, wieder da, und nie über eine neuere Eintragung", async () => {
  MEM["state:ln"] = { [KEY]: { phase: "entwurf", phaseGrund: null } }; const a = { key: KEY, titel: "Testdorf BÜ", alt: { phase: "entwurf", grund: "", frist: null }, grund: "Falsch eingetragen", profil: "chefin", von: "Probe" };
  expect(await t[T.STAND](a)).toEqual({ ok: true }); expect((lies("state:ln")[KEY] || {}).phase).toBeUndefined(); expect((await t[T.STAND](a)).ok).not.toBe(true);
  expect(await t.lnStandWieder(a)).toEqual({ ok: true }); expect(lies("state:ln")[KEY].phase).toBe("entwurf");
});
it("der abgelehnte Vorschlag : wieder da, und mit demselben Grund wieder abgelehnt", async () => {
  MEM["state:rechnungzuordnung"] = { [KEY]: { nr: "UE-1", betrag: 0, bestaetigt: false, abgelehnt: true, abgelehnt_grund: "Falsche Baustelle" } }; const a = { p: { key: KEY, title: "Testdorf BÜ", tage: [1] }, nr: "UE-1", betrag: 0, alt: "Falsche Baustelle", von: "Probe" };
  expect(await t[T.VORSCHLAG](a)).toEqual({ ok: true }); expect(lies("state:rechnungzuordnung")[KEY] || null).toBeNull(); expect((await t[T.VORSCHLAG](a)).ok).not.toBe(true);
  expect(await t.rechnungVorschlagWiederWeg(a)).toEqual({ ok: true }); expect(lies("state:rechnungzuordnung")[KEY]).toMatchObject({ abgelehnt: true, abgelehnt_grund: "Falsche Baustelle" });
});
it("jede Tür der Module Rechnungen, Kunden, Leistungsnachweise gibt es nur einmal", () => {
  const ordner = "src/modules/assistent/voll1224/", da = new Map(), doppelt = []; for (const f of fs.readdirSync(ordner).filter((x) => x.endsWith(".js"))) { const text = fs.readFileSync(ordner + f, "utf8"); for (const m of new Set([...text.matchAll(/(?:^|[\s,{])([a-z][A-Za-z0-9]*(?:Zurueck|Weg|Wieder))\s*:\s*(?:async\s*)?(?:\(|fehler\(|[a-z]+\()/gmu)].map((x) => x[1]))) { if (da.has(m)) doppelt.push(`${m} : ${da.get(m)}, ${f}`); da.set(m, f); } } expect(da.size).toBeGreaterThan(50); expect(doppelt).toEqual([]);
});
