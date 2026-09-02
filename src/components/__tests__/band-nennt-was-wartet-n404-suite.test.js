// ------------------------------------------------------------
//  n°404-suite et n°410-suite (parts déposées le 02.09 à la clôture de n404
//  et n410) — LE STORAGE RETIENT, L'ÉCRAN DOIT LE DIRE.
//
//  Depuis 979f97b0, ce qu'une session morte a refusé reste dans la file
//  (wartetAufBestaetigung) et ne repart qu'après ausstandBestaetigen(key).
//  Mais le bandeau comptait ces saisies parmi « N Änderungen warten — sie
//  werden automatisch gesendet » (faux : elles ne le seront pas), et le
//  formulaire Verwaltung disait « ✓ Dokument gespeichert » pendant un vrai
//  401 (K-0199), formulaire fermé.
//
//  Ce banc lit la source des deux écrans et le dictionnaire.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const LEISTE = readFileSync(new URL("../OfflineLeiste.jsx", import.meta.url), "utf8");
const VERW = readFileSync(new URL("../../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const I18N = readFileSync(new URL("../../i18n.auto.js", import.meta.url), "utf8");

describe("n°404-suite — le bandeau nomme ce qui attend une confirmation", () => {
  it("① il compte à part ce qui attend un OK, et le dit", () => {
    expect(LEISTE).toContain("setWartend(ausstehendeSchreibungen().filter((x) => x.wartetAufBestaetigung).length)");
    expect(LEISTE, "et il compte toujours des CLÉS, comme n°429 l exige").toContain("ausstehendeSchreibungen().length");
    expect(LEISTE).toContain('tt("warten auf dein OK")');
    expect(LEISTE).toContain('tt("(die Sitzung war abgelaufen, als du sie eingegeben hast)")');
  });

  it("② le geste existe : confirmer PUIS envoyer, jamais l'inverse", () => {
    const i = LEISTE.indexOf("const bestaetigen = async () => {");
    expect(i).toBeGreaterThan(0);
    const bloc = LEISTE.slice(i, i + 600);
    const k = bloc.indexOf("ausstandBestaetigen(x.key)");
    const s = bloc.indexOf("await ausstandSenden()");
    expect(k).toBeGreaterThan(0);
    expect(s, "on confirme d'abord, on envoie ensuite").toBeGreaterThan(k);
    expect(LEISTE).toContain('tt("Prüfen & senden")');
    expect(LEISTE, "le bouton d'envoi ordinaire reste (n°117)").toMatch(/ausstandSenden/);
    expect(LEISTE, "et le mot de la promesse P8 aussi (n°117)").toMatch(/gespeichert und später gesendet/);
  });
});

describe("n°410-suite — le formulaire ne dit plus « gespeichert » quand rien n'est parti", () => {
  it("③ après la sauvegarde ET après le contrôle, l'écran vérifie ce que la file a retenu", () => {
    expect(VERW).toContain("const zurueckgehalten = () => ausstehendeSchreibungen()");
    expect(VERW).toContain('x.wartetAufBestaetigung && (x.key === "state:verwaltung" || x.key === "state:personalakte")');
    const spe = VERW.indexOf("await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId });");
    const pru = VERW.indexOf("await vw.dokumentPruefen({ id: d.id, status,");
    for (const i of [spe, pru]) {
      expect(i).toBeGreaterThan(0);
      const suite = VERW.slice(i, i + 400);
      const check = suite.indexOf("if (zurueckgehalten())");
      const ok = suite.indexOf('toast && toast("✓ "');
      expect(check, "la vérification précède le toast de succès").toBeGreaterThan(0);
      expect(check).toBeLessThan(ok);
    }
    expect(VERW, "K-0199 : le formulaire ne se ferme pas sur un refus").toContain('if (zurueckgehalten()) { toast && toast("⛔ " + tt(NICHT_GESENDET), "err"); return; }');
  });

  it("④ les cinq langues portent les mots neufs", () => {
    for (const k of ["wartet auf dein OK", "warten auf dein OK", "Prüfen & senden",
      "Nicht gesendet — die Sitzung war abgelaufen. Die Eingabe wartet im Banner auf dein OK."]) {
      expect(I18N.split(JSON.stringify(k) + ": ").length - 1, k).toBe(5);
    }
  });
});
