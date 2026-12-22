// C2-PS-INNEN-W3 — le passage au dessin du socle : même contenu, forme du contrat, rien de technique.
import { describe, it, expect } from "vitest";
import { szene, SZENE_ORTE } from "./_w3Szene.js";
import { antwortVon, ausgangOrt, bildModell } from "../_bild.js";
import { vertragFehler, raeumeVon } from "../../_vertrag.js";
import { franzoesisch } from "../../../../../../../../scripts/sprache-1218/francais-sichtbar.mjs";

describe("les dix bâtiments dans le dessin", () => {
  it.each(SZENE_ORTE)("%s : contrat tenu, chaque objet dans une pièce, chaque arrêt avec sa porte", (ort) => {
    const { modell1222: m, ort1222: o } = szene(ort);
    expect(vertragFehler(m)).toEqual([]); expect(o.nach.titel).toBeTruthy();
    expect(raeumeVon(m).reduce((n, r) => n + r.objekte.length, 0)).toBe(m.objekte.length); expect(m.objekte.length).toBeGreaterThan(2);
    for (const x of m.objekte) {
      const t = [x.kurz, x.unter, ...x.punkte.flatMap((p) => [p.titel, p.ursache])].filter(Boolean);
      for (const s of t) { expect(s).not.toMatch(/undefined|null|_|\d{4}-\d{2}/); expect(franzoesisch(s), s).toBe(false); }
      if (x.zustand === "blockiert") expect(x.punkte[0].ursache).toMatch(/Steht vor: /); if (x.zustand === "ok") expect(x.punkte).toEqual([]);
    }
  });
  it("une pièce reçue montre son chemin, un autre objet non", () => {
    const m = szene("antraege").modell1222;
    expect(m.objekte.find((o) => o.id === "beleg:au:2").weg).toEqual([{ name: "Datei erhalten", text: "erledigt", zustand: "ja" }, { name: "Zugeordnet", text: "erledigt", zustand: "ja" }, { name: "Geprüft", text: "fehlt noch", zustand: "offen" }, { name: "Angenommen", text: "fehlt noch", zustand: "offen" }]);
    expect(m.objekte.find((o) => o.id === "antrag:a1")).toMatchObject({ weg: null, innen: { ziel: "baustelle:b1", titel: "Baustelle von innen" } });
    expect(m.objekte.find((o) => o.id === "beleg:au:2").innen).toEqual({ ziel: "mitarbeiter:m3", titel: "Person von innen" });
  });
  it("la semaine : « 2026-W52 », son lundi, ou le jour seul ; rien = null", () => {
    const m = { frage: "x?", achse: { art: "fluss", stufen: [] }, objekte: [], nichtGelesen: [] };
    for (const o of [{ kw: "2026-W52" }, { kw: "2026-12-21" }, { heute: "2026-12-22" }, { heute: "2026-12-22T09:00:00.000Z" }]) expect(bildModell(m, o).kw).toBe("2026-W52");
    expect(bildModell(m, {}).kw).toBe(null);
  });
  it("la phrase du haut : jamais « nichts » quand la source n'est pas lue", () => {
    const o = (...z) => ({ objekte: z.map((zustand) => ({ zustand })), nichtGelesen: [] });
    expect(antwortVon({ objekte: [], nichtGelesen: ["Anträge"] })).toBe("Hier ist noch nicht alles gelesen"); expect(antwortVon(o())).toBe("Gerade wartet hier nichts");
    expect(antwortVon(o("blockiert", "ok"))).toBe("1 von 2 Einträgen kommt nicht weiter"); expect(antwortVon(o("offen"))).toBe("1 Eintrag noch offen, nichts ist gesperrt"); expect(antwortVon(o("ok"))).toBe("Alles in Ordnung, 1 Eintrag");
    expect(ausgangOrt({ name: "Statistik", domaene: "profil/statistiker" })).toEqual({ titel: "Statistik", ziel: "profil:statistiker" });
  });
});
