// ============================================================
//  11.11.2026 · Parcours 037 (routeur M1.r16a, 0bgk) — trois défauts mineurs de Team, KommTeam.jsx.
//  F2 : « Anheften » offert sans le droit schreiben.chat_anheften (Statistiker › Ganzes Team → 403 + toast technique) ;
//       le serveur (20261108240000) exige ce droit pour le groupe ET le DM.
//  F4 : le nom saisi au Profil n'apparaît pas dans le fil Mitarbeiter (MaFaden `von`) ni dans les Einstellungen.
//  F5 : bandeau Push bloqué : « …Nachrichten erhaltenIm Browser blockiert… » collé (span en ligne).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const K = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
const NAME = "(dgNamen && ich.kontoId && dgNamen.mitglieder[String(ich.kontoId).toLowerCase()]) || ich.name";

describe("P037 · Team", () => {
  it("F2 : pas de bouton « Anheften » sans schreiben.chat_anheften", () => {
    const z = K.split("\n").find((l) => l.includes("const onAnheften ="));
    expect(z).toContain('rechtOderStandard("schreiben.chat_anheften", ich.drole, ["master", "chefin", "teamleiter"])');
    expect(K).toMatch(/import \{[^}]*rechtOderStandard[^}]*\} from "\.\.\/\.\.\/\.\.\/lib\/rechteSpeicher\.js"/);
  });
  it("F4 : le nom du Profil (Dispo-Gruppe) dans le fil Mitarbeiter et dans les Einstellungen", () => {
    expect(K).toContain("von={" + NAME + " || tt(DROLE_LABEL[ich.drole] || \"Disposition\")}");
    expect(K).toContain("<EinstellungenPanel foto={fotoVonAdresse(ich.email)} name={" + NAME + "}");
  });
  it("F5 : « Im Browser blockiert » sur sa propre ligne", () => {
    expect(K).toContain('<span style={{ display: "block" }}>{tt("Im Browser blockiert');
  });
});
