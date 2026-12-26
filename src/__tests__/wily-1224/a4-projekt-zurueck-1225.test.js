// A4, 25.12.2026 — Un projet créé par Wily avec une date de début se reprend entièrement ; si une autre personne y a travaillé, rien n'est supprimé.
import { it, expect, vi, beforeEach } from "vitest";
let liste = [], uhr = 0;
vi.mock("../../modules/projekte/repository.js", () => ({ projekteRepository: { liste: async () => liste.map((p) => ({ ...p })), nachtraege: async () => [], anlegen: async (f) => { const p = { id: `n${liste.length}`, titel: f.titel }; liste.push(p); return { ...p }; }, aendern: async (id, teil) => { liste = liste.map((p) => (p.id === id ? { ...p, ...teil, geaendert: `t${(uhr += 1)}` } : p)); }, loeschen: async (id) => { liste = liste.filter((p) => p.id !== id); } } }));
const { akteTueren } = await import("../../modules/assistent/voll1224/projektAkte.js");
const T = akteTueren(), zurueck = (ergebnis) => T.projektAnlegenWeg({ ergebnis, profil: "projektmanager", von: "P" });
beforeEach(() => { liste = []; });
it("mit Beginn : anlegen, dann ganz zurück", async () => { const r = await T.projektAnlegen({ felder: { titel: "Übung Vier", anrs: [], zeitraum: { von: "2027-02-01" } }, von: "P" }); expect(liste).toHaveLength(1); expect((await zurueck(r)).ok).toBe(true); expect(liste).toEqual([]); });
it("ohne Beginn : wie bisher", async () => { const r = await T.projektAnlegen({ felder: { titel: "Übung Fünf", anrs: [] }, von: "P" }); expect((await zurueck(r)).ok).toBe(true); expect(liste).toEqual([]); });
it("jemand hat daran gearbeitet : es bleibt", async () => { const r = await T.projektAnlegen({ felder: { titel: "Übung Vier", anrs: [], zeitraum: { von: "2027-02-01" } }, von: "P" }); liste = liste.map((p) => ({ ...p, geaendert: "fremd" })); expect((await zurueck(r)).ok).not.toBe(true); expect(liste).toHaveLength(1); });
