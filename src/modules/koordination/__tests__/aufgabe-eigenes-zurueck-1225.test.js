// JUMEAU-3 (25.12.2026) : « Rückgängig » sur sa propre Aufgabe ne sonne pas chez soi, et la cloche « Neue Aufgabe » du service part avec la tâche. Une suppression ordinaire prévient toujours celui qui avait confié la tâche.
import { beforeEach, describe, expect, it, vi } from "vitest";
const { M } = vi.hoisted(() => ({ M: { kv: {}, da: [], weg: [] } }));
vi.mock("../../../lib/storage.js", async (orig) => { const o = await orig(), klon = (x) => (x == null ? x : structuredClone(x)); return { ...o, sGet: async (k, d) => klon(k in M.kv ? M.kv[k] : d), sSet: async (k, v) => { M.kv[k] = klon(v); return true; } }; });
vi.mock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {} }));
vi.mock("../../notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: { sende: async (n) => { M.da.push(n); }, sendeAlle: async (l) => { M.da.push(...l); }, zurueckziehen: async (id) => { M.weg.push(id); } } }));
import { koordinationRepository as R } from "../repository.js";
beforeEach(() => { M.kv = {}; M.da = []; M.weg = []; });
const neu = async () => { const t = await R.todoSpeichern({ titel: "Prüfen", besitzerRolle: "lnb", quelle: "zugewiesen", zugewiesenVon: "einsatzleiter", gesetztVon: "einsatzleiter", deadline: "2026-12-28" }); M.da = []; return t; };
describe("la tâche repart", () => {
  it("son propre appui défait : personne n'est prévenu de soi-même", async () => { const t = await neu(); await R.todoLoeschen(t.id, "Zurück", { rolle: "einsatzleiter", eigene: true }); expect(M.da.filter((n) => n.typ === "aufgabe_geloescht")).toEqual([]); expect(M.weg).toContain(`aufgabe-zugewiesen:${t.id}:lnb`); });
  it("supprimée autrement : celui qui l'avait confiée l'apprend, comme avant", async () => { const t = await neu(); await R.todoLoeschen(t.id, "Doppelt"); expect(M.da.filter((n) => n.typ === "aufgabe_geloescht").map((n) => n.an)).toEqual(["dispo:einsatzleiter"]); });
});
