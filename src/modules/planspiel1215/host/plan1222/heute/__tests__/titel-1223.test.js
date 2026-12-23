// C2-EINSTELLEN G13 — les titres nés d'un nom de code : la liste colle au catalogue, et l'écran n'en montre plus.
import { describe, it, expect } from "vitest";
import KATALOG from "../../../../lesen/ablaeufeKatalog1217.gen.json";
import { TITEL_1223 } from "../titel1223.js";
import { klarName } from "../worte.js";

const ALLE = [...new Set(KATALOG.ablaeufe.flatMap((a) => [a.name, ...a.schritte.map((s) => s.titel)]))];
describe("les titres du catalogue", () => {
  it("chaque entrée vise un titre réel ; un titre renommé dans le catalogue se voit ici", () => { const s = new Set(ALLE.map((t) => t.trim())); expect(Object.keys(TITEL_1223).filter((t) => !s.has(t))).toEqual([]); });
  it("plus aucun « … glocke », profil technique, identifiant ou mot du serveur", () => {
    expect(ALLE.map(klarName).filter((t) => /\p{L} glocke$|\((qm|lnb|master|material|unterkunft|verwaltung|teamleiter|einsatzleiter|projektmanager)\b|, Kern\)|\(Kern\)|\b[Ss]erver|\b[Cc]lient|md5|ticken|\b[a-z]+_[a-z]+\b|[Ee]ngpass-Glied/u.test(t))).toEqual([]);
  });
  it("un titre déjà clair reste tel quel", () => { expect(klarName("Projekt anlegen")).toBe("Projekt anlegen"); expect(klarName("Ohne ersatz melden")).toBe("Fehlenden Ersatz melden"); });
});
