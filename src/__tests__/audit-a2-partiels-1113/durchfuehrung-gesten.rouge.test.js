// AUDIT A2-partiels (13.11) — FAUTE-A2-partiels-10 et -11 (durchführung, écrans).
// Bancs de LECTURE DU SOURCE (méthode « lies » de la maison) : ces deux portes vivent
// dans le JSX, sans fonction pure à appeler. Ils rougissent tant que le geste fort
// passe à côté de la garde du geste faible.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const BOARD = lies("../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx");
const PK = lies("../../modules/durchfuehrung/components/PraesenzKontrolle.jsx");

describe("FAUTE-A2-partiels-10 · ✗ → ✓ (repayer une Schicht) en un clic, sans motif", () => {
  // A1-8 (DurchfuehrungBoard.jsx:275) : défaire un constat tranché = décision de paie,
  // « dans les deux sens », motif obligatoire. ✗→offen l'exige ; ✗→✓ (plus fort) non.
  it("le bouton « ✓ Durchgeführt » en mois ouvert n'appelle pas setze(z, \"durchgefuehrt\") sans question", () => {
    const i = BOARD.indexOf('data-anker="df.durchgefuehrt"');
    expect(i, "bouton trouvé").toBeGreaterThan(0);
    const bloc = BOARD.slice(i, i + 600);
    expect(bloc, "aujourd'hui : « : setze(z, \"durchgefuehrt\")) » direct").not.toMatch(/:\s*setze\(z,\s*"durchgefuehrt"\)\)/);
  });
});

describe("FAUTE-A2-partiels-11 · « Kontrolle abschließen » passe à côté des gardes de « bestätigen »", () => {
  // AUD-D07-G2-007 (bestaetigenPruefung.js) : pas avant le début de la Schicht ;
  // nommer les « noch nicht geprüft ». Le geste PLUS fort (cadenas) n'y passe pas.
  it("bestaetigenPruefung n'est pas réservée au seul statut « bestaetigt »", () => {
    expect(PK, "aujourd'hui : if (status === \"bestaetigt\") { … bestaetigenPruefung").not.toMatch(/if \(status === "bestaetigt"\) \{[^}]*\n[^]*?bestaetigenPruefung\(/);
  });
});
