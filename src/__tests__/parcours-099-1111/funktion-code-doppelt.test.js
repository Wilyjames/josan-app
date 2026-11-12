// ROUGE VOULU : deux fonctions maison au même code « 450 » sont dites « aktiv » toutes deux, et la SECONDE efface la première du catalogue sans un mot — à verdir par la correction dans src/lib/funktionen.js:164 (et l'affichage src/legacy/App.jsx:19021)
//
// Parcours 099 (Administrator, bureau 1366×768, 11.11.2026) : Verwaltung & System › Stammdaten ›
// « FUNKTIONEN — EIGENE ERGÄNZEN » : ligne 1 « 450 · FLAPO · Flaggenposten » (aktiv), puis
// « ＋ Funktion hinzufügen », ligne 2 « 450 · XY · Zweite » → les deux lignes disent « aktiv ».
// En réalité le catalogue ne garde que 450 XY : « FLAPO » n'est plus reconnu dans les plans importés
// et la colonne 450 du Lohn-Nachweis change de nom. Règle de la maison (concept update 1) :
// « un code existant n'est jamais écrasé » → la première ligne reste, la seconde est refusée et le dit.
import { describe, it, expect, afterEach } from "vitest";
import { setEigeneFunktionen, FUNKTIONS_KATALOG, eigeneFunktionGrund } from "../../lib/funktionen.js";

const A = { code: "450", kuerzel: "FLAPO", name: "Flaggenposten" };
const B = { code: "450", kuerzel: "XY", name: "Zweite" };
afterEach(() => setEigeneFunktionen([]));

describe("parcours 099 · Stammdaten — un code de fonction, une fonction", () => {
  it("la fonction déjà posée garde son code : la seconde ne l'écrase pas", () => {
    setEigeneFunktionen([A, B]);
    const k450 = FUNKTIONS_KATALOG.filter((f) => f.code === "450");
    expect(k450).toHaveLength(1);
    expect(k450[0].kuerzel).toBe("FLAPO");
  });
  it("la seconde ligne est jugée non valable, avec son motif", () => {
    const g = eigeneFunktionGrund(B, { funktionen: [A, B] });
    expect(g.ok).toBe(false);
    expect(g.text).toMatch(/Code/);
    expect(eigeneFunktionGrund(A, { funktionen: [A, B] }).ok).toBe(true);
  });
});
