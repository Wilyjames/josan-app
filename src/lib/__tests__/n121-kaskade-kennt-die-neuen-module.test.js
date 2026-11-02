// ============================================================
//  13.08 · DÉFAUT n°121 (S-150) — LES MODULES NÉS APRÈS LA CASCADE N'Y
//  SONT JAMAIS ENTRÉS.
//
//  Le dialogue de suppression promet, mot pour mot : « Material/QR ·
//  Rückgaben · LN · Dateien · **Zuordnungen** · Benachrichtigungen ».
//  Mesuré en production, en supprimant FINALTEST-BAU-003 par l'écran :
//
//      plan                      0     ✓
//      state:finanzen        1 → 0     ✓
//      state:notifv2        11 → 2     ✓ (les 2 restantes ANNONCENT la
//                                         suppression, cible « plan » valide)
//      state:unterkunft      1 → 1     ✗ une maison pointait encore le chantier
//      state:unterkunft_zuordnungen 2 → 2  ✗ des lits restaient réservés
//
//  Cause : le module Unterkunft est né le 07.08, la cascade ne l'a jamais
//  appris. Six magasins portent un nom de chantier et aucun n'y était lu.
//
//  ET LA SÉMANTIQUE DIFFÈRE — c'est le cœur de la correction. Une maison
//  SURVIT au chantier : on efface son rattachement, on ne la supprime pas.
//  Un projet aussi. Une réservation de lits pour un chantier disparu, elle,
//  n'a plus d'objet. Confondre les deux détruirait ce que personne n'a
//  demandé de détruire — le contraire exact d'un nettoyage.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { setDemo, MEM } from "../storage.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen } from "../baustelleCascade.js";

const BAU = "FINALTEST-BAU-003";
const AUTRE = "FINALTEST-BAU-009";

const woche = () => ({
  tag: "03.08-09.08.26", monday: "2026-08-03T00:00:00.000Z",
  blocks: [{
    addr: "", rechnr: "", titles: [BAU, "", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })),
    pers: [], mat: [],
  }],
});

const plan = () => baustellenLoeschplan([woche()], { baustelle: BAU });

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

describe("n°121 · la cascade connaît les modules récents", () => {
  it("① ce qui n'a plus d'objet PART — les lits réservés pour un chantier mort", async () => {
    MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [
      { id: "z1", baustelle: BAU, geplant: 3 },
      { id: "z2", baustelle: AUTRE, geplant: 2 },
    ] };
    await baustelleSidecarsLoeschen(plan());
    const restant = MEM["state:unterkunft_zuordnungen"].zuordnungen;
    expect(restant.map((z) => z.id), "z1 part, z2 reste").toEqual(["z2"]);
  });

  it("② ce qui SURVIT reste — la maison perd son rattachement, pas son existence", async () => {
    MEM["state:unterkunft"] = { unterkuenfte: [
      { id: "u1", name: "FINALTEST-UK-02", plaetze: 4, baustelle: BAU },
      { id: "u2", name: "FINALTEST-UK-01", plaetze: 12, baustelle: AUTRE },
    ] };
    await baustelleSidecarsLoeschen(plan());
    const u = MEM["state:unterkunft"].unterkuenfte;
    expect(u, "on ne supprime pas une maison parce qu'un chantier s'arrête").toHaveLength(2);
    expect(u[0].baustelle, "le rattachement est effacé").toBe("");
    expect(u[0].name, "…mais la maison est intacte").toBe("FINALTEST-UK-02");
    expect(u[1].baustelle, "l'autre maison ne bouge pas").toBe(AUTRE);
  });

  it("③ un projet survit aussi, et ne perd que sa ligne vers ce chantier", async () => {
    // FORME RÉELLE, relue en production : un Projekt porte `baustellen`, un
    // TABLEAU — pas un champ `baustelle`. Mon premier jet supposait la
    // seconde forme, et ce banc, écrit sur la même supposition, la
    // confirmait. Il lit désormais la vraie structure.
    MEM["state:projekte"] = { projekte: [
      { id: "mg5swx7", titel: "FINALTEST-PROJEKT-002", budget: { gesamt: 3000 },
        baustellen: [BAU, AUTRE] },
      { id: "p2", titel: "Projekt B", baustellen: [AUTRE] },
    ] };
    await baustelleSidecarsLoeschen(plan());
    const p = MEM["state:projekte"].projekte;
    expect(p, "un projet ne se supprime pas parce qu'un de ses chantiers s'arrête").toHaveLength(2);
    expect(p[0].baustellen, "seule la ligne du chantier mort part").toEqual([AUTRE]);
    expect(p[0].budget, "le reste du projet est intact").toEqual({ gesamt: 3000 });
    expect(p[1].baustellen, "l'autre projet ne bouge pas").toEqual([AUTRE]);
  });

  it("③ bis — la forme à champ simple marche aussi (Unterkunft)", async () => {
    MEM["state:unterkunft"] = { unterkuenfte: [{ id: "u1", name: "UK", baustelle: BAU }] };
    await baustelleSidecarsLoeschen(plan());
    expect(MEM["state:unterkunft"].unterkuenfte[0].baustelle).toBe("");
  });

  it("④ les trois clés plurielles de Fahrgemeinschaft suivent le chantier", async () => {
    MEM["state:fahrgemeinschaften"] = { fahrgemeinschaften: [
      { id: "f1", baustelle: BAU }, { id: "f2", baustelle: AUTRE }] };
    MEM["state:fahrgemeinschaft_vorschlaege"] = { vorschlaege: [{ id: "v1", baustelle: BAU }] };
    MEM["state:fahrgemeinschaft_probleme"] = { probleme: [{ id: "pr1", baustelle: BAU }] };
    await baustelleSidecarsLoeschen(plan());
    expect(MEM["state:fahrgemeinschaften"].fahrgemeinschaften.map((x) => x.id)).toEqual(["f2"]);
    expect(MEM["state:fahrgemeinschaft_vorschlaege"].vorschlaege).toEqual([]);
    expect(MEM["state:fahrgemeinschaft_probleme"].probleme).toEqual([]);
  });

  it("⑤ un module JAMAIS utilisé ne se fait pas créer par la suppression", async () => {
    // Écrire `{}` dans une clé vierge donnerait l'illusion d'un module en
    // service, et ferait grossir la sauvegarde pour rien.
    await baustelleSidecarsLoeschen(plan());
    expect(MEM["state:unterkunft"]).toBeUndefined();
    expect(MEM["state:projekte"]).toBeUndefined();
    expect(MEM["state:fahrgemeinschaften"]).toBeUndefined();
  });

  it("⑥ aucune écriture inutile : rien à découpler ⇒ la clé n'est pas réécrite", async () => {
    MEM["state:unterkunft"] = { unterkuenfte: [{ id: "u9", name: "UK", baustelle: AUTRE }] };
    const avant = MEM["state:unterkunft"];
    await baustelleSidecarsLoeschen(plan());
    expect(MEM["state:unterkunft"], "même objet — on n'a pas touché").toBe(avant);
  });
});
