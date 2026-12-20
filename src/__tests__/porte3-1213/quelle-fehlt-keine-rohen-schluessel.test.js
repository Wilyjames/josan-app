// ============================================================
//  PORTE-3 · 13.12.2026 — prod 19:05Z (téléphone, Lage, chefin/master) : la Leiste montrait
//  « Quelle fehlt — Benachrichtigungen, Chat (999), Dokumente, Verlauf, state:eventlog_tag_* — die Daten
//  konnten nicht gelesen werden ». Une clé brute (« state: », « * ») et un compteur n'ont rien à faire à l'écran.
//  Ce banc rougit si une clé brute arrive au texte que la Leiste affiche (anzeigeText, quellenText) ou si un
//  chemin d'affichage de la Leiste lit encore schluesselText(...).text directement.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

vi.mock("../../i18n.js", async (orig) => ({ ...(await orig()), tt: (s) => s }));
const { anzeigeText, schluesselText } = await import("../../lib/kollisionsText.js");

const ROH = /state:|\*|^[a-z_]+:|\(\d+\)/;
const PROD_1905 = ["state:notifv2", ...Array.from({ length: 999 }, (_, i) => `chat:kanal-${i}`), "lesefehler:Dokumente", "state:eventlog", "state:eventlog_tag_*", "state:eventlog_tag_2026-12-13"];
const LEISTE = readFileSync(fileURLToPath(new URL("../../components/OfflineLeiste.jsx", import.meta.url)), "utf8");
// La fonction de la Leiste : depuis N2 (13.12), elle vit dans lib/quellenText.js et la Leiste l'importe (Z1 fusion, décision Z1 :
// le banc lit lib/quellenText.js ; la règle — chaque nom une fois, aucun compteur, aucune clé brute — est la même).
const { quellenText } = await import("../../lib/quellenText.js");

describe("« Quelle fehlt » : aucune clé brute, aucun compteur à l'écran", () => {
  it("le cas de la prod 19:05 se lit en noms de la maison, chacun une fois", () => {
    const t = quellenText(PROD_1905);
    expect(t).not.toMatch(ROH);
    expect(t).toBe("Benachrichtigungen, Chat, Dokumente, Verlauf");
  });
  it("les tranches du jour du Verlauf s'appellent « Verlauf »", () => {
    expect(schluesselText("state:eventlog_tag_2026-12-13").text).toBe("Verlauf");
    expect(schluesselText("state:eventlog_tag_*").text).toBe("Verlauf");
  });
  it("une clé sans nom de la maison devient « Weitere Daten », jamais elle-même", () => {
    for (const k of ["state:xyz", "irgendwas:ab*", "kv:quelle_neu", "", null]) {
      const t = anzeigeText(k);
      expect(t, String(k)).not.toMatch(ROH);
      expect(t).toBeTruthy();
    }
    expect(anzeigeText("state:xyz")).toBe("Weitere Daten");
    // schluesselText garde sa convention text === roh (kollisionsMeldung s'y fie) : seul l'affichage change.
    expect(schluesselText("state:xyz").text).toBe("state:xyz");
  });
  it("la Leiste n'affiche jamais schluesselText(...).text directement", () => {
    expect(LEISTE.match(/schluesselText\([^)]*\)\.text/g) || []).toEqual([]);
    expect(LEISTE).toMatch(/quellenText\(fehltGeteilt\.lesefehler\)/);
  });
});
