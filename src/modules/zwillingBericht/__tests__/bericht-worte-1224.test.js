// 24.12.2026 (CSS-BUERO, MA-TELEFON) : le rapport de la nuit montrait les titres du code (« Glocke an Tagestraeger und Netz-Fakt »). Tous les titres du catalogue, tels que le rapport les dit.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { berichtVon } from "../bericht.js";
import { berichtLesen } from "../lesen.js";
import { probe, JETZT } from "../../planspiel1215/host/plan1222/ville-autopilot/__tests__/_probe.js";
import { ablaufName } from "../../planspielFassung/direkt/ablaufNamen.js";

const titel = [...new Set([...fs.readFileSync("src/lib/vernetzung/ketten.gen.js", "utf8").matchAll(/"titel": "((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`)))];
const CODE = /\b\w*(?:traeger|aeuft|fuer|ueber|pruef|naechst|moeglich|loesch|aend|waehl|schliess)\w*|Netz-Fakt|\bFaktum?\b|\bKaskade\b|→|->|\(Kern\)/iu;

describe("Bericht der Nacht : Wörter des Büros", () => {
  it("jeder Titel des Katalogs, wie der Bericht ihn sagt", () => {
    expect(titel.length).toBeGreaterThan(100);
    const roh = titel.map((t) => [t, ablaufName(t)]).filter(([, t]) => !t || CODE.test(t));
    expect(roh).toEqual([]);
  });
  it("die Zeile des Berichts benutzt sie", async () => {
    const { netzVerlauf, auftraege } = probe(), q = { netzVerlauf, auftraege }, roh = berichtVon(q, { jetzt: JETZT }), wie = await berichtLesen({ jetzt: JETZT, leitung: true, leser: { netzVerlauf: async () => q.netzVerlauf, auftraege: async () => q.auftraege } });
    expect(wie.allein.map((z) => z.name)).toEqual(roh.allein.map((z) => ablaufName(z.name))); expect(wie.allein.length).toBeGreaterThan(0);
    expect(berichtVon(q, { jetzt: JETZT, name: (t) => `«${t}»` }).allein[0].name).toMatch(/^«/);
  });
});
