// ============================================================
//  16.10.2026 · LE PROPRIÉTAIRE, PHOTO DU TÉLÉPHONE — « Ici ca beugue » : dans
//  l'app Mitarbeiter, l'en-tête d'écran et les filtres de la Zeiterfassung
//  (tous deux STICKY) avaient reçu « background:none » par la règle « plus
//  d'aplats beiges », et le contenu défilait dessous en transparence.
//
//  LA LOI : une surface collante ne peut pas être transparente. Ce banc la
//  garde par PROPRIÉTÉ : toute classe à la fois sticky (feuille de base) et
//  dans la liste maapp « background:none » doit recevoir, PLUS BAS dans la
//  feuille, un fond opaque sous .maapp. L'ordre compte : la cascade départage
//  deux règles de même spécificité par la dernière écrite.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const CSS = readFileSync(new URL("../styles.js", import.meta.url), "utf8");

describe("app Mitarbeiter : les surfaces sticky restent opaques", () => {
  const nones = [...CSS.matchAll(/\.maapp :is\(([^)]*)\)\{background:none\}/g)]
    .flatMap((m) => m[1].split(",").map((s) => s.trim()));
  const sticky = (cls) => new RegExp("\\" + cls + "\\{[^}]*position:sticky", "s").test(CSS);

  it("① le piège est bien réel : .schirm-kopf et .ze-filter sont sticky ET dans la liste background:none", () => {
    expect(nones).toContain(".schirm-kopf");
    expect(nones).toContain(".ze-filter");
    expect(sticky(".schirm-kopf"), ".schirm-kopf n'est plus sticky — relire ce banc").toBe(true);
    expect(sticky(".ze-filter"), ".ze-filter n'est plus sticky — relire ce banc").toBe(true);
  });

  it("② chaque classe sticky de la liste reçoit un fond opaque APRÈS le background:none", () => {
    const i = CSS.indexOf("){background:none}");
    for (const cls of nones.filter((c) => sticky(c))) {
      const re = new RegExp("\\.maapp :is\\([^)]*\\" + cls + "[^)]*\\)\\{background:var\\(--grund\\)\\}");
      const m = re.exec(CSS);
      expect(m, `${cls} est sticky et transparent — le contenu défilera dessous`).toBeTruthy();
      expect(m.index, `le fond opaque de ${cls} doit venir APRÈS le background:none (la cascade lit le dernier)`).toBeGreaterThan(i);
    }
  });
});
