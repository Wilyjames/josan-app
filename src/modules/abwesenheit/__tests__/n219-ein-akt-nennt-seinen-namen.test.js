// ============================================================
//  n°219 — UN ACTE ANNONCE SON NOM, AUSSI DANS LA POCHE DU MITARBEITER.
//
//  MESURÉ EN PRODUCTION le 17.08.2026 (TEST 40, Gespräch `a1786945429585`,
//  T14-MA-B) — quatre transitions jouées, quatre messages reçus :
//
//    05:44:23  → in Prüfung   « ❌ Mitarbeitergespräch — abgelehnt »
//    05:44:51  → abgelehnt    « ❌ Mitarbeitergespräch — abgelehnt »
//    05:45:02  → genehmigt    « ✅ Mitarbeitergespräch — genehmigt »
//    05:45:14  → storniert    « ❌ Mitarbeitergespräch — abgelehnt »
//
//  TROIS refus annoncés pour UN refus réel. La mise « in Prüfung » — dont
//  le but déclaré, dans le même fichier, est de dire au Mitarbeiter
//  « on s'en occupe » — arrivait comme un refus. Le storno d'un accord
//  aussi. Pendant ce temps le toast du DÉCIDEUR (trois lignes plus haut)
//  nommait correctement chacun des cinq états.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT : `status` porte cinq
//  états, le bâtisseur du message n'en lisait que « genehmigt ? ✅ : ❌ ».
//  RÉFÉRENCE — n°144 : « une Ablehnung annonce une Ablehnung » ; en
//  miroir : une mise en examen n'annonce pas un refus.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { antragStatusMeldung } from "../logic.js";

// ---------------------------------------------------------------
//  ÉTAGE 1 — UNIT : cinq états, cinq annonces distinctes.
// ---------------------------------------------------------------
describe("n219 · UNIT — chaque statut porte son propre libellé", () => {

  it("les cinq états de la maison, chacun son signe et son mot", () => {
    expect(antragStatusMeldung("genehmigt")).toEqual({ zeichen: "✅", label: "genehmigt" });
    expect(antragStatusMeldung("abgelehnt")).toEqual({ zeichen: "❌", label: "abgelehnt" });
    expect(antragStatusMeldung("in_pruefung")).toEqual({ zeichen: "⏳", label: "in Prüfung" });
    expect(antragStatusMeldung("storniert")).toEqual({ zeichen: "↩", label: "storniert" });
    expect(antragStatusMeldung("eingereicht")).toEqual({ zeichen: "🔁", label: "wieder offen" });
  });

  it("le cas mesuré : in Prüfung et storniert ne sont PLUS des refus", () => {
    for (const st of ["in_pruefung", "storniert", "eingereicht"]) {
      const m = antragStatusMeldung(st);
      expect(m.label, `${st} ne s annonce pas comme abgelehnt`).not.toBe("abgelehnt");
      expect(m.zeichen, `${st} ne porte pas le signe du refus`).not.toBe("❌");
    }
  });

  it("un état inconnu se montre tel quel — jamais déguisé", () => {
    expect(antragStatusMeldung("zukunft_status")).toEqual({ zeichen: "ℹ", label: "zukunft_status" });
    expect(antragStatusMeldung(null).label).toBe("");
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la règle vit dans le module, App.jsx (setStatus,
//  la porte que TOUTES les transitions empruntent) la consomme, et les
//  libellés existent dans les 5 langues pour le message du Mitarbeiter.
//  Source lue commentaires retirés, mesurée par structure (I11).
// ---------------------------------------------------------------
const ohneKommentare = (p) => readFileSync(p, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("n219 · KETTE — la porte des transitions parle la langue du module", () => {

  it("App.jsx importe la règle et le message la consomme", () => {
    const src = ohneKommentare("src/legacy/App.jsx");
    expect(src, "l import traverse la frontiere").toMatch(/antragStatusMeldung/);
    expect(src, "le texte du message vient de la regle")
      .toMatch(/const sm=antragStatusMeldung\(status\)/);
    expect(src).toMatch(/sm\.zeichen\+" "\+ttFor\(L,lbl\)/);
    expect(src, "le libelle est traduit dans la langue du Mitarbeiter")
      .toMatch(/ttFor\(L,sm\.label\)/);
  });

  it("le binaire « genehmigt ? ✅ : ❌ » a disparu du bâtisseur de message", () => {
    const src = ohneKommentare("src/legacy/App.jsx");
    expect(src).not.toMatch(/status==="genehmigt"\?"✅ ":"❌ "/);
  });

  it("les cinq libellés existent dans les 5 langues", () => {
    const i18n = readFileSync("src/i18n.auto.js", "utf8");
    for (const key of ['"genehmigt"', '"abgelehnt"', '"in Prüfung"', '"storniert"', '"wieder offen"'])
      expect((i18n.match(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length,
        `${key} x5`).toBeGreaterThanOrEqual(5);
  });
});
