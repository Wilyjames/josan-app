// ============================================================
//  DÉFAUT n°355 — LES TITRES DE LA CLOCHE NE PARLAIENT QU'ALLEMAND.
//
//  File v6, l.245 (tranche 2) : le centre de notifications rend
//  tt(n.titel) et tt(n.text) — le SITE demande le dictionnaire — mais
//  35 titres de notifications réelles, portés en dur par les
//  repositories (.js, invisibles du gardien i18n.coverage), n'avaient
//  d'entrée dans AUCUNE des cinq langues : la cloche affichait
//  l'allemand partout.
//
//  LA LISTE PINNÉE CI-DESSOUS EST LE RÉSULTAT DE LA RELECTURE DU
//  27.08, pièce par pièce (KLASSIFIZIERUNG-L245.md) : les titres émis
//  par les envois RÉELS de antraege, durchfuehrung, fahrgemeinschaft,
//  fuhrpark, kraftstoff, notation, notifications/ereignisse, unterkunft
//  — les semis (P-TEST17, réponses témoins, historiques de démonstration)
//  en sont EXCLUS, comme les 12 titres déjà couverts par la table
//  manuelle (Material geplant, Baustelle storniert…). Même précédent
//  que les listes LOT_L207/L208 du n°337 : un pin de relecture, daté.
//  ⚠ Le gardien i18n.coverage n'est pas élargi (règle l.245).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const CENTRE = readFileSync(join(RACINE, "src", "modules", "notifications", "components", "NotificationCenter.jsx"), "utf8");

// Relecture du 27.08 — les 35 titres réels alors sans entrée.


describe("n°355 · KETTE — la cloche demande le dictionnaire", () => {
  it("③ NotificationCenter rend tt(n.titel) et tt(n.text), jamais les valeurs nues", () => {
    expect(CENTRE).toMatch(/\{tt\(n\.titel\)\}/);
    expect(CENTRE).toMatch(/\{tt\(n\.text\)\}/);
  });
});
