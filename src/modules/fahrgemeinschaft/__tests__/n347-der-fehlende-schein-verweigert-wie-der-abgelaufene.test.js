// ============================================================
//  DÉFAUT n°347 — L'ABSENT REFUSE COMME LE PÉRIMÉ, À LA CRÉATION AUSSI.
//
//  Wortlaut 170 (décision de Proprietaire, 26.08, verbatim « Q16)a ») : « un
//  salarié dont le permis n'est PAS au dossier ne reçoit pas de
//  véhicule […] La Fahrgemeinschaft, seule exception mesurée,
//  s'ALIGNE : personne ne conduit pour l'entreprise sans permis au
//  dossier. » Elle CONFIRME la décision du 07.08 (JOSAN-P1-033).
//
//  L'ÉTAT MESURÉ AVANT : les deux sites de PROPOSITION (l'analyse et
//  les candidats) excluaient déjà l'absent par `fahrbereit` — mais la
//  porte de CRÉATION (`fuehrerscheinPruefen`, appelée par le
//  repository avant d'écrire la Fahrt) ne refusait que l'expiré : un
//  Fahrer sans permis au dossier passait, sous la doctrine d'avant la
//  décision (« fehlt : on le dit, on ne condamne pas »).
//
//  Les attendus viennent du Wortlaut 170, jamais de l'implémentation.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { fuehrerscheinPruefen, fahrbereitAm } from "../logic.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const quelle = (p) => readFileSync(join(RACINE, "src", p), "utf8");

const HEUTE = "2026-08-29";
const GUELTIG = { nummer: "B123", klasse: "B", gueltigBis: "2030-01-01" };
const ABGELAUFEN = { nummer: "B123", klasse: "B", gueltigBis: "2026-01-01" };
const LAEUFT_AB = { nummer: "B123", klasse: "B", gueltigBis: "2026-09-20" };

describe("n°347 · UNIT — la porte de création sous le Wortlaut 170", () => {
  it("① le permis ABSENT du dossier refuse, en nommant la lacune ET l'endroit où compléter", () => {
    expect(() => fuehrerscheinPruefen("ma-1", { "ma-1": null }, HEUTE))
      .toThrow(/ohne Führerschein im Dossier/);
    expect(() => fuehrerscheinPruefen("ma-1", {}, HEUTE))
      .toThrow(/Geschäftsführung.*Fuhrpark unter „Führerscheine“ eintragen/);
  });

  it("② le permis PÉRIMÉ refuse toujours, comme avant", () => {
    expect(() => fuehrerscheinPruefen("ma-1", { "ma-1": ABGELAUFEN }, HEUTE))
      .toThrow(/abgelaufen/);
  });

  it("③ le permis VALABLE passe — et « bientôt expiré » reste fahrbereit (170 ne durcit pas ça)", () => {
    expect(fuehrerscheinPruefen("ma-1", { "ma-1": GUELTIG }, HEUTE).fahrbereit).toBe(true);
    expect(fuehrerscheinPruefen("ma-1", { "ma-1": LAEUFT_AB }, HEUTE).fahrbereit).toBe(true);
  });

  it("④ sans table fournie, les appelants d'hier gardent leur comportement (l'instrument absent n'est pas un dossier vide)", () => {
    expect(fuehrerscheinPruefen("ma-1", null, HEUTE)).toBeNull();
    expect(fuehrerscheinPruefen("", { "ma-1": GUELTIG }, HEUTE)).toBeNull();
  });
});

describe("n°347 · KETTE — la porte garde la création, l'autorité est unique", () => {
  it("⑤ le repository appelle la porte AVANT d'écrire la Fahrt", () => {
    const repo = quelle("modules/fahrgemeinschaft/repository.js");
    const iPruef = repo.indexOf("fuehrerscheinPruefen(");
    const iAnlage = repo.indexOf("mitfahrer: []");
    expect(iPruef, "la porte est appelée").toBeGreaterThan(0);
    expect(iAnlage, "et la création existe").toBeGreaterThan(0);
    expect(iPruef, "la porte AVANT l'écriture").toBeLessThan(iAnlage);
  });

  it("⑥ la même autorité que le Fuhrpark, jamais une copie : fahrbereitAm délègue à fuehrerscheinStatus", () => {
    const logik = quelle("modules/fahrgemeinschaft/logic.js");
    expect(logik).toMatch(/return fuehrerscheinStatus\(fs \|\| null/);
    // et l'absent au dossier rend fahrbereit:false par l'autorité elle-même
    expect(fahrbereitAm(null, HEUTE).fahrbereit).toBe(false);
    expect(fahrbereitAm(null, HEUTE).status).toBe("fehlt");
  });

  it("⑦ le PASSAGER reste libre : aucune porte de permis sur les mitfahrer", () => {
    const repo = quelle("modules/fahrgemeinschaft/repository.js");
    // 02.09.2026, agents : la porte garde désormais les DEUX chemins qui
    // désignent un conducteur — `anlegen` ET `aendern` (le geste du TEST 78,
    // changement de conducteur en cours de semaine). Compter les appels ne
    // mesurait donc plus la règle ; ce qu'elle dit reste le même et c'est ce
    // qui est épinglé ici : le FAHRER passe la porte, le MITFAHRER n'en a
    // aucune — un passager ne conduit pas.
    const bloc = repo.slice(repo.indexOf("  async einsteigen(id,"),
      repo.indexOf("export const fahrgemeinschaftRepository"));
    expect(bloc.length, "les blocs einsteigen/aussteigen ont bien été isolés").toBeGreaterThan(200);
    expect(bloc, "un passager ne conduit pas").not.toContain("fuehrerscheinPruefen");
    for (const weg of ["  async anlegen(daten, akteur)", "  async aendern(id, patch, akteur)"]) {
      const b = repo.slice(repo.indexOf(weg));
      expect(b.slice(0, b.indexOf("await sSet")), `${weg.trim()} passe par la porte`)
        .toContain("fuehrerscheinPruefen");
    }
  });
});
