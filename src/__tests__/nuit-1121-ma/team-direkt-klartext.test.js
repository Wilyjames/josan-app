// 21.11.2026 · nuit 1121 · M8.ma — Team › « Privat schreiben » : l'échec de chatRepository.direktOeffnen
//  (« direkt: <message brut du serveur> », chat/repository.js) était dit au Mitarbeiter TEL QUEL, en alerte et en toast.
//  T44 · I1 (16.11) a passé les messages d'erreur des modules par klartextBreit (clé fehler:klartext_breit, « an » en
//  prod) ; ce site-ci, écrit avec sagFehler au lieu de setFehler, y a échappé : c'est le seul de TeamMaB1.jsx.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const team = readFileSync(new URL("../../modules/maTeamB1/TeamMaB1.jsx", import.meta.url), "utf8");

describe("nuit 1121 · Team — l'échec de « Privat schreiben » se dit en allemand", () => {
  it("ROUGE sur la base : le texte de l'échec passe par klartextBreit, comme l'ouverture d'un fil de Baustelle", () => {
    const fang = team.split("\n").find((z) => z.includes('console.warn("[team] direktOeffnen", e)'));
    expect(fang).toBeTruthy();
    expect(fang).toContain('sagFehler(klartextBreit((e && e.message) || tt("Der private Chat konnte nicht geöffnet werden.")))');
    expect(fang).not.toContain('"direktOeffnen")');   // complément (M6, nngi) : sans message d'erreur, plus le mot interne « direktOeffnen »
    expect(team).toContain('setFehler(klartextBreit((e && e.message) || "schichtKonvId"))');   // le témoin : le site voisin
  });
  it("aucun message d'erreur brut ne va à sagFehler / setFehler dans TeamMaB1", () => {
    const roh = team.split("\n").filter((z) => /(sagFehler|setFehler)\(\(e && e\.message\)/.test(z));
    expect(roh).toEqual([]);
  });
  it("ce que le Mitarbeiter lit alors (clé « an ») : une phrase allemande, plus le texte du serveur", () => {
    const rls = fehlerKlartext('direkt: new row violates row-level security policy for table "chat_konversationen"');
    const netz = fehlerKlartext("direkt: TypeError: Failed to fetch");
    for (const s of [rls, netz]) { expect(s).not.toMatch(/direkt:|row-level|Failed to fetch/); expect(s).toMatch(/[.!]$/); }
    expect(netz).toBe("Keine Verbindung zum Server — bitte Internet prüfen und erneut versuchen.");
  });
});
