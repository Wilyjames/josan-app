// Z2, 25.12.2026 — die Befunde der Rentabilität an den echten Türen (Speicher der Vorschau, erfundene Namen) : zurücknehmen und wieder öffnen, jedes rückgängig.
import { it, expect, beforeEach, vi } from "vitest"; import { MEM, setDemo } from "../../lib/storage.js"; import { BF_GESTEN, bfTueren } from "../../modules/assistent/voll1224/befundGeld1225.js"; import { befundRepository } from "../../modules/statistik/befunde.js"; import { WELT, JETZT } from "./_banc.js";
vi.mock("../../modules/notifications/repository.js", async (o) => { const m = await o(); return { ...m, notificationsRepository: { ...m.notificationsRepository, sende: async () => null } }; });
const K = "state:statistik_befunde", t = bfTueren(), lies = () => (typeof MEM[K] === "string" ? JSON.parse(MEM[K]) : MEM[K]).befunde.find((b) => b.id === "b1"), karte = (satz) => BF_GESTEN.find((g) => g.re.test(satz)).lesen({ satz, welt: WELT, jetzt: JETZT, kontext: { drole: "chefin" } });
const ja = async (satz) => { const k = await karte(satz); expect(k.schritt, JSON.stringify(k)).toBeTruthy(); const a = { ...k.schritt.args, von: "Eva Probe" }; expect(await t[k.schritt.porte](a)).toEqual({ ok: true }); return async () => expect(await t[`${k.schritt.porte}Zurueck`](a)).toEqual({ ok: true }); };
const B = (id, titel, baustelle) => ({ id, titel, baustelle, status: "offen", besitzerRolle: "fuhrpark", frist: "2027-01-15", nachweis: "Fahrtenbuch", ursacheArt: "hypothese", vorherWert: 1000, monat: "2026-12", verlauf: [] });
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); MEM[K] = { befunde: [B("b1", "Zu viele Fahrten", "Musterstadt Gbf"), B("b2", "Hotel zu teuer", "Testdorf BÜ")] }; });
it("welcher Befund : Titel, Baustelle, sonst eine Frage mit den Titeln", async () => {
  for (const x of ["„Zu viele Fahrten“", "viele Fahrten", "Musterstadt Gbf"]) expect((await karte(`Nimm den Befund ${x} zurück: War ein Irrtum`)).schritt.args.id).toBe("b1"); const f = await karte("Nimm den Befund zurück"); expect(f.halt).toMatch(/Welcher/); expect(JSON.stringify(f.zeilen)).toContain("Hotel zu teuer");
});
it("zurücknehmen mit Grund, und zurück", async () => {
  expect((await karte("Nimm den Befund „Zu viele Fahrten“ zurück")).halt).toMatch(/Grund/); const z = await ja("Nimm den Befund „Zu viele Fahrten“ zurück: War ein Irrtum"); expect(lies().status).toBe("zurueckgenommen"); await z(); expect(lies().status).toBe("offen");
});
it("ein abgeschlossener geht auf, und mit derselben Zahl wieder zu", async () => {
  await befundRepository.befundAbschliessen({ id: "b1", nachherWert: -300, grund: "Probe", akteur: "Eva Probe" }); expect((await karte("Öffne den Befund „Zu viele Fahrten“ wieder")).halt).toMatch(/Grund/); const y = await ja("Öffne den Befund „Zu viele Fahrten“ wieder: Nicht behoben"); expect(lies().status).toBe("offen"); await y(); expect(lies()).toMatchObject({ status: "abgeschlossen", nachherWert: -300 });
});
it("ohne Recht schreibt keine Tür", async () => { for (const f of Object.values(t)) expect((await f({ id: "b1", alt: "offen", profil: "mitarbeiter" })).ok).not.toBe(true); expect(lies().status).toBe("offen"); });
