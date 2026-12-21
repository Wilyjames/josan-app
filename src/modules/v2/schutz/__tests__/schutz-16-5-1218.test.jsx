// QUELLEN · LOT L5 — concept 16.5 (l.1254) : « Vérifier l'habilitation au chargement, à la relecture du dossier et à
// l'exécution. La fin d'une suppléance s'applique également aux liens enregistrés. » ; « Les projections, …, l'historique
// … respectent le même périmètre d'accès. » Bancs de PREUVE sur le code existant (aucun code ajouté) :
//  ① un lien de cas enregistré (?v2fall=, warum/modell.js fallLink) est rejugé À L'OUVERTURE avec les droits du moment
//    (anschluss/sicht.js) : pendant la suppléance « aktuell », après sa fin « nicht_sichtbar », sans aucun libellé ;
//  ② le droit se lit sur le profil COURANT (drole) seulement : un profil porté en plus (droles) n'ouvre rien ;
//  ③ l'historique (ansicht/ergebnis, gedaechtnis) ne lit aucun calcul réel hors de la porte (aucun lecteur de `lauf`).
import { resolve, relative } from "node:path";
import { readFileSync } from "node:fs";
import { describe, it, expect, afterEach } from "vitest";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { leserAus, verdikteSicht, LAUF_LESER } from "../../anschluss/sicht.js";
import { standardRollen } from "../../../../lib/rechteKatalog.js";
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { fallLink, fallOeffnen } from "../../ansicht/warum/modell.js";

const rollen = (recht) => standardRollen(recht) || [];
const V = Object.freeze({ id: "v2:A:2026-12-14:nacht", kurz: "A1", zustand: "zu_bestaetigen", baustelle: "A", tag: "2026-12-14", team: "Team R + SA",
  gruende: ["1 × SA offen"], fehlend: ["1 × SA"], quellen: { Wochenplan: "gelesen" } });
afterEach(() => akteurLeserSetzen(null));

describe("concept 16.5 — un lien enregistré suit les droits du moment", () => {
  const link = fallLink(V);
  it("pendant la suppléance (profil qui voit le plan) : le cas s'ouvre, « aktuell »", () => {
    const L = leserAus({ profil: "einsatzleiter", rollen });
    expect(L.darf.plan).toBe(true);
    expect(fallOeffnen(link, verdikteSicht([V], L)).status).toBe("aktuell");
  });
  it("après la fin de la suppléance (retour à un profil sans le plan) : « nicht_sichtbar », aucun libellé", () => {
    const L = leserAus({ profil: "mitarbeiter", rollen });
    expect(L.darf.plan).toBe(false);
    const o = fallOeffnen(link, verdikteSicht([V], L));
    expect(o).toEqual({ status: "nicht_sichtbar", v: null, aenderungen: [] });
    expect(JSON.stringify(o)).not.toMatch(/Baustelle|A1|2026-12-14|SA/);
  });
  it("droits pas lus : rien ne s'ouvre (jamais le standard du code)", () => {
    const L = leserAus({ profil: "einsatzleiter", rollen: () => null });
    expect(fallOeffnen(link, verdikteSicht([V], L)).status).toBe("nicht_sichtbar");
  });
});

describe("concept 16.5 — le profil courant seulement", () => {
  it("un second profil porté (droles, ex. une suppléance) n'élargit pas la vue V2", async () => {
    const { aktuellerLeser } = await import("../../anschluss/sicht.js");
    akteurLeserSetzen(() => ({ name: "", drole: "mitarbeiter", droles: ["mitarbeiter", "einsatzleiter"] }));
    const L = aktuellerLeser();
    expect(L.profil).toBe("mitarbeiter");
    expect(fallOeffnen(fallLink(V), verdikteSicht([V], L)).status).toBe("nicht_sichtbar");
  });
});

describe("concept 16.5 — l'historique dans le même périmètre", () => {
  it("les données de l'historique (ansicht/ergebnis/beispiel.js, gedaechtnis) n'atteignent aucun lecteur du calcul réel", () => {
    const V2 = resolve(__dirname, "../..");
    const LESER = new Set(LAUF_LESER.filter((f) => /\.js$/.test(f) && f !== "index.js").map((f) => resolve(V2, "anschluss", f)));
    for (const e of ["ansicht/ergebnis/beispiel.js", "gedaechtnis/index.js"]) {
      const erreicht = reinheit(resolve(V2, e)).dateien.filter((f) => LESER.has(f)).map((f) => relative(V2, f));
      expect(erreicht, e).toEqual([]);
    }
  });
  it("l'écran d'historique n'importe lui-même aucun lecteur : seulement les pièces communes (Teile → QuellenBand, déjà filtré)", () => {
    const src = readFileSync(resolve(__dirname, "../../ansicht/ergebnis/V2Ergebniskontrolle.jsx"), "utf8");
    const imp = [...src.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1]);
    expect(imp.filter((x) => /anschluss\/(echt|lage|rechnen|signale|assistent|lesen)(\.js)?$/.test(x))).toEqual([]);
    expect(LAUF_LESER).toContain("QuellenBand.jsx");
  });
});
