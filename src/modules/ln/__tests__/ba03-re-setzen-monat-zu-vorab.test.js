// M1.ba-03b · 12.11 — « actif puis refusé » : « € RE setzen ✓ » restait actif dans un mois clos ; la porte
// (hooks.js reSetzen → lnMonatVerriegeltFuer) refusait APRÈS le clic. Le bouton lit le même mois, avant.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lmvQuelle } from "./_ln-struktur-a.js";   // M9 (03.12) LN-STRUKTUR A : le source de l'écran = la vue + ses deux cartes (EintragKarte, BoxKarte), mêmes motifs
const V = lmvQuelle();
const H = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
const R = readFileSync(new URL("../managementRepository.js", import.meta.url), "utf8");
describe("RE setzen : le mois clos, avant le clic", () => {
  it("la porte juge le mois de e.dd (repli : la clé)", () => {
    expect(H).toContain('lnMonatVerriegeltFuer(e.dd instanceof Date ? isoDay(e.dd).slice(0, 7) : null, e.key)');
    expect(R).toContain('const m = String(monat || "").trim() || lnMonatAusKey(key);');
  });
  it("l'écran lit le même mois et grise le bouton avec la phrase de la porte", () => {
    expect(V).toContain('const reMonat = (e) => (e && e.dd instanceof Date ? isoDay(e.dd).slice(0, 7) : lnMonatAusKey(e && e.key));');
    expect(V).toContain('`${tt("Der Monat")} ${m} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`');
    expect(V).toMatch(/disabled=\{!!reZuText\(e\)\} title=\{reZuText\(e\) \|\| undefined\} onClick=\{\(\) => mgmt\.reSetzen\(e, true/);
  });
});

describe("LnDossier : Phase setzen / zurücknehmen lisent les mois des jours touchés, avant le clic", () => {
  const D = readFileSync(new URL("../components/LnDossier.jsx", import.meta.url), "utf8");
  const DR = readFileSync(new URL("../dossierRepository.js", import.meta.url), "utf8");
  it("la porte juge chaque jour par lnMonatAusKey(key)", () => {
    expect(DR).toContain("const monat = lnMonatAusKey(key);");
  });
  it("l'écran prend les mêmes jours (phaseZielTage) et le même mois, sans dépendre du montage", () => {
    expect(D).toContain("phaseZielTage(dossier, dossier.tage.find((t) => t.pflichtig) || dossier.tage[0]).map((t) => lnMonatAusKey(t && t.key))");
    expect(D).toContain("monatZu: !!monatGeschlossen || !!zuMonat });");
    expect(D).toContain('(monatGeschlossen || zuMonat) ? "Dieser Monat ist geschlossen — an diesem Nachweis ändert sich nichts mehr."');
  });
});
