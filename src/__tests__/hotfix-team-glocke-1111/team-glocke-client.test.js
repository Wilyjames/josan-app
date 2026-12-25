// ============================================================
//  11.11.2026 · HOTFIX team-glocke — côté client : DM, Aufgabe, fil, et le LIEN.
//  ① DM et Aufgabe : la cloche va au compte du destinataire, typ dispo_nachricht.
//  ② fil (Baustelle) : l'auteur n'est jamais dans les destinataires.
//  ③ le lien : une cloche de groupe ouvre le fil du groupe, pas « dm:gruppe:dispo »
//     (ROUGE avant : dtZielFaden n'existait pas, KommTeam préfixait tout par « dm: »).
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { dmGlocke, dtZielFaden, DM_GLOCKE_TYP } from "../../modules/dispoteam/logic.js";
import { fadenGlockenEmpfaenger } from "../../modules/chat/pultAntwort.js";

const m = (art) => ({ id: "m-1", art, from: "rita.ruf@beispiel.test", fromName: "Rita Ruf", to: ["olaf.ost@beispiel.test"], text: "Geheim" });

describe("DM et Aufgabe", () => {
  for (const art of ["nachricht", "aufgabe"]) {
    it(`${art} : au compte du destinataire, sans le texte, ziel = la conversation`, () => {
      const n = dmGlocke(m(art), "konto-olaf");
      expect(n).toMatchObject({ an: "konto:konto-olaf", typ: DM_GLOCKE_TYP, ziel: { dispoTeam: "rita.ruf@beispiel.test" } });
      expect(JSON.stringify(n)).not.toContain("Geheim");
      expect(dtZielFaden(n.ziel.dispoTeam)).toBe("dm:rita.ruf@beispiel.test");
    });
  }
  it("pas de compte destinataire → pas de cloche", () => { expect(dmGlocke(m("nachricht"), "")).toBeNull(); });
});

describe("fil : l'auteur ne se notifie pas", () => {
  it("fadenGlockenEmpfaenger écarte celui qui écrit", () => {
    const team = [{ id: "ma-1", name: "Rita Ruf" }, { id: "ma-2", name: "Olaf Ost" }];
    const r = fadenGlockenEmpfaenger({ mitarbeiter: [] }, team, "Rita Ruf");
    expect(r.map((x) => x.id)).toEqual(["ma-2"]);
  });
});

describe("le lien de la cloche ouvre le bon fil", () => {
  it("dtZielFaden", () => {
    expect(dtZielFaden("gruppe:dispo")).toBe("team");
    expect(dtZielFaden("g:0000-abcd")).toBe("g:0000-abcd");
    expect(dtZielFaden("alle")).toBe("alle");
    expect(dtZielFaden("Olaf.Ost@Beispiel.test")).toBe("dm:olaf.ost@beispiel.test");
    expect(dtZielFaden("")).toBeNull();
  });
  it("KommTeam passe par dtZielFaden aux deux entrées (montage, événement)", () => {
    const src = fs.readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(src).toContain("useState(ausstehend0 ? dtZielFaden(ausstehend0) : (start || FIX.team))");
    // 25.12 (zwilling:team_1225, f4597b987aa) : le fil demandé par la ville arrive par `start` ; TeamChat vide d'abord la cible d'une vieille cloche
    const chat = fs.readFileSync("src/modules/dispoteam/components/TeamChat.jsx", "utf8");
    expect(chat).toContain("<KommTeam faden={faden} start={faden} ");
    expect(chat).toContain("if (faden) dtAusstehendNehmen();");
    expect(src).toContain("if (a) oeffnen(dtZielFaden(a));");
    expect(src).not.toContain('"dm:" + ausstehend0');
  });
});
