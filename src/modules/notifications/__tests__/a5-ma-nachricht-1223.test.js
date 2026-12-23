import { it, expect, vi } from "vitest";
import { maNachrichtNotif, maNachrichtLaeuten, maNachrichtWeg } from "../maNachrichtGlocke.js";
import { zielFehler } from "../absender.js";
const M = { id: "m1", maId: "p1", name: "Dario Beispiel", from: "ma", topic: "allgemein", text: "Der Schlüssel fehlt" };
it("cloche à l'Einsatzleitung, le clic nomme le fil de la personne", () => {
  const n = maNachrichtNotif(M);
  expect(n).toMatchObject({ an: "dispo:einsatzleiter", titel: "Neue Nachricht: Dario Beispiel", ziel: { view: "msgs", konvId: "ma:p1" } }); expect(zielFehler(n)).toBeFalsy();
});
it("un Thema que l'Einsatzleitung ne lit pas va à son service", () => {
  for (const [t, r] of [["lohn", "lohn"], ["kraftstoff", "kraftstoff"], ["material", "material"], ["ln", "lnb"], ["problem", "einsatzleiter"], [undefined, "einsatzleiter"]]) expect(maNachrichtNotif({ ...M, topic: t }).an).toBe("dispo:" + r);
});
it("message du bureau, vide ou sans personne : rien", () => { for (const m of [null, { ...M, from: "dispo" }, { ...M, text: " " }, { ...M, maId: "" }]) expect(maNachrichtNotif(m)).toBeNull(); });
it("clé éteinte : rien ; allumée : la même cloche est retirée à la lecture", async () => {
  const repo = { sendeAlle: vi.fn(async () => []), zurueckziehenAlle: vi.fn(async () => ({})) }, p = { repo: async () => repo };
  await maNachrichtLaeuten(M, { ...p, an: false }); await maNachrichtWeg([M], { ...p, an: false }); expect(repo.sendeAlle).not.toHaveBeenCalled(); expect(repo.zurueckziehenAlle).not.toHaveBeenCalled();
  await maNachrichtLaeuten(M, { ...p, an: true }); await maNachrichtWeg([M, { ...M, id: "x", from: "dispo" }], { ...p, an: true });
  expect(repo.zurueckziehenAlle).toHaveBeenCalledWith([repo.sendeAlle.mock.calls[0][0][0].id]);
});
