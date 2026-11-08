// ============================================================
//  08.11.2026 · B.k5 — « Module je Profil » : « nicht entziehbar » vient du SERVEUR
//  (A x6bc point 8 ; B : rechteModule.js#fest() = katalogZusammen(serveur), le
//  serveur fait foi partout, comme dans RechteMatrix).
//   ① sans lecture du serveur : le catalogue du code, comme avant (chefin fixe sur
//     schreiben.notation : Schreiben / Lesen + Schreiben)
//   ② le serveur dit unentziehbar = [master] là où le code dit [master, chefin] :
//     chefin peut de nouveau choisir « Kein » ou « Lesen » ; modulAenderungen retire
//     le droit au lieu de le garder
//   ③ le serveur fixe un droit pour teamleiter, que le code ne fixe pas : teamleiter
//     n'a plus que Schreiben / Lesen + Schreiben, et « Kein » est refusé
//   ④ une lecture vide ou illisible rend le code
//  Contre-preuve : ce banc est ROUGE sur l'ancien fest() (code seul) — ②, ③ tombent.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { modulListe, modiFuer, modulAenderungen, unentziehbarVomServer } from "../rechteModule.js";

const NOTATION = () => modulListe().find((m) => m.ansicht === "notation");
afterEach(() => unentziehbarVomServer([]));

describe("rechteModule · fest() suit le serveur", () => {
  it("① sans serveur : le code (chefin fixe sur schreiben.notation)", () => {
    expect(modiFuer("chefin", NOTATION())).toEqual(["schreiben", "beides"]);
    expect(modiFuer("teamleiter", NOTATION())).toEqual(["kein", "lesen", "schreiben", "beides"]);
  });

  it("② le serveur rend chefin libre : Kein et Lesen reviennent, le droit part", () => {
    unentziehbarVomServer([{ recht: "schreiben.notation", unentziehbar: ["master"] }]);
    expect(modiFuer("chefin", NOTATION())).toEqual(["kein", "lesen", "schreiben", "beides"]);
    const hat = new Set(["ansicht.notation", "schreiben.notation", ...NOTATION().liest]);
    const r = modulAenderungen("chefin", "notation", "lesen", hat);
    expect(r.aenderungen).toContainEqual({ drole: "chefin", recht: "schreiben.notation", an: false });
    expect(r.hinweise.join(" ")).not.toMatch(/schreiben\.notation bleibt/);
  });

  it("③ le serveur fixe teamleiter : Kein est refusé", () => {
    unentziehbarVomServer([{ recht: "schreiben.notation", unentziehbar: ["master", "chefin", "teamleiter"] }]);
    expect(modiFuer("teamleiter", NOTATION())).toEqual(["schreiben", "beides"]);
    const hat = new Set(["ansicht.notation", "schreiben.notation", ...NOTATION().liest]);
    expect(() => modulAenderungen("teamleiter", "notation", "kein", hat)).toThrow(/nicht entziehbar/);
  });

  it("④ une lecture vide ou illisible rend le code", () => {
    for (const z of [null, undefined, "kaputt", [], [null, { recht: 5 }]]) {
      unentziehbarVomServer(z);
      expect(modiFuer("chefin", NOTATION()), JSON.stringify(z)).toEqual(["schreiben", "beides"]);
    }
  });
});
