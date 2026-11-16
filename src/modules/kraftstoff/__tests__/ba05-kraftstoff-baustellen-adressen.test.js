// ============================================================
//  BA-05 E-03 (audit métier 11.11.2026) — LE KRAFTSTOFF SAISIT LES ADRESSES
//  DES BAUSTELLEN (Wortlaut 29) : « Le Kraftstoff-Manager doit avoir lui
//  aussi un endroit où il entre l'ADRESSE PRÉCISE de chaque Baustelle — et
//  cette adresse est REPRISE dans le tableau de la planification. »
//  Avant : le Leitstand LISAIT l'Adressbuch (« Gelesen, nie hier
//  geschrieben ») ; aucun endroit pour l'écrire dans le module. Le panneau
//  central de la maison (BaustellenAdressenPanel, une seule source
//  `stammdaten.baustellenAdr`) est posé dans « Einstellungen » dès que l'hôte
//  donne `stammdaten` + `mutiereStammdaten` ; sans le droit
//  « baustellen.adresse_bearbeiten », il se lit et le DIT (porte du panneau
//  et du serveur inchangées : le droit du rôle Kraftstoff est routé à A).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx", "utf8");

describe("BA-05 E-03 · Kraftstoff › Einstellungen › Baustellen-Adressen", () => {
  it("le Leitstand reçoit stammdaten et mutiereStammdaten", () => {
    expect(SRC).toMatch(/export default function KraftstoffLeitstand\(\{[^}]*stammdaten = null, mutiereStammdaten = null \}\)/);
  });
  it("le panneau central est monté sous Einstellungen, jamais une seconde saisie", () => {
    expect(SRC).toMatch(/import BaustellenAdressenPanel from "\.\.\/\.\.\/stammdaten\/BaustellenAdressenPanel\.jsx";/);
    expect(SRC).toMatch(/\{seg === "einstellungen" && stammdaten && <BaustellenAdressenPanel weeks=\{weeks\} stammdaten=\{stammdaten\} mutiereStammdaten=\{mutiereStammdaten\} drole=\{drole\} toast=\{toast\} \/>\}/);
  });
});
