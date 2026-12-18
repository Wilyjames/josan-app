// ============================================================
//  JUMEAU LIVE 1218 · E2 — lesen/klingel.js : une sonnette → son domaine (table tirée du registre des sources).
//  La paie n'est jamais réveillée ; une clé inconnue → « Sonstiges ». Pur (la garde ④ le relit aussi). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { QUELLEN_REGISTER } from "../../../../data/quellenRegister.js";
import { klingelTabelle, schluesselDomaene, klingelDomaene, lesenKlingel, SONSTIGES } from "../klingel.js";

describe("la table vient du registre", () => {
  const T = klingelTabelle();
  it("chaque domaine du registre (hors paie) a au moins une clé ; la paie n'a que des null", () => {
    for (const d of Object.keys(QUELLEN_REGISTER)) {
      const eigene = klingelTabelle({ [d]: QUELLEN_REGISTER[d] });
      if (/^lohn/.test(d)) expect(eigene.every((t) => t.domaene === null), d).toBe(true);
      else if (eigene.length) expect(eigene.every((t) => typeof t.domaene === "string" && t.domaene.length > 0), d).toBe(true);
    }
    expect(T.length).toBeGreaterThan(20);
  });
  it("un registre qui change change la table (rien de recopié à la main)", () => {
    const t = klingelTabelle({ neu: { op: { kv: { autoritativ: "kv:state:neu_erfunden" } } } });
    expect(t).toEqual([{ muster: "state:neu_erfunden", praefix: false, domaene: "neu" }]);
    expect(schluesselDomaene("state:neu_erfunden", t)).toBe("neu");
  });
});

describe("clé app_state → domaine", () => {
  it.each([
    ["plan:week:2026-12-14", "Plan"], ["plan:index", "Plan"], ["state:verwaltung", "Verwaltung"], ["app:stammdaten", "Verwaltung"],
    ["state:fuhrpark", "Fuhrpark"], ["state:fuelreq", "Kraftstoff"], ["state:ln", "LN"], ["state:unterkunft_zuordnungen", "Unterkunft"],
    ["state:material", "Material"], ["chat:konv:k-erfunden-1", "Chat"], ["state:eventlog_archiv3", "Verlauf"], ["state:notifv2", "Glocke"],
    ["state:anschlaege", "Anschläge"], ["state:buero", "Büro"], ["state:fahrgemeinschaften", "Fahrgemeinschaft"],
  ])("%s → %s", (k, d) => { expect(schluesselDomaene(k)).toBe(d); });
  it.each([["state:lohnsaetze"], ["state:lohnkonfig"], ["lohn:monat:2026-12"], ["state:vorschuss"], ["paie:x"]])("%s : paie → null (jamais réveillée)", (k) => {
    expect(schluesselDomaene(k)).toBe(null);
  });
  it.each([["state:erfunden_neu"], [""], [null], [42]])("%s → Sonstiges", (k) => { expect(schluesselDomaene(k)).toBe(SONSTIGES); });
  it("le préfixe le plus long gagne ; l'exact avant le préfixe", () => {
    const t = [{ muster: "a:", praefix: true, domaene: "A" }, { muster: "a:b:", praefix: true, domaene: "AB" }, { muster: "a:b:c", praefix: false, domaene: "ABC" }];
    expect(schluesselDomaene("a:b:x", t)).toBe("AB");
    expect(schluesselDomaene("a:x", t)).toBe("A");
    expect(schluesselDomaene("a:b:c", t)).toBe("ABC");
  });
});

describe("les quatre sonnettes", () => {
  it("zwilling et zustand → Zwilling ; rechte → Rechte ; app_state → sa clé ; inconnue → Sonstiges", () => {
    expect(klingelDomaene({ art: "zwilling" })).toBe("Zwilling");
    expect(klingelDomaene({ art: "zustand" })).toBe("Zwilling");
    expect(klingelDomaene({ art: "rechte" })).toBe("Rechte");
    expect(klingelDomaene({ art: "app_state", key: "state:fuhrpark" })).toBe("Fuhrpark");
    expect(klingelDomaene({ art: "app_state", key: "state:lohnsaetze" })).toBe(null);
    expect(klingelDomaene({ art: "?" })).toBe(SONSTIGES);
    expect(klingelDomaene(null)).toBe(SONSTIGES);
  });
});

describe("le contrat des lecteurs : lesenKlingel(quellen, { profil, heute })", () => {
  it("une fenêtre de sonnettes → ses domaines, triés, sans doublon, paie retirée", () => {
    const klingeln = [{ art: "app_state", key: "state:fuhrpark" }, { art: "zwilling" }, { art: "zustand" }, { art: "app_state", key: "state:lohnsaetze" }, { art: "app_state", key: "plan:week:2026-12-14" }];
    expect(lesenKlingel({ klingeln }, { profil: "chefin", heute: "2026-12-18" })).toEqual({ domaenen: ["Fuhrpark", "Plan", "Zwilling"], anzahl: 5 });
  });
  it("rien lu → aucune domaine, 0 (jamais inventé)", () => {
    expect(lesenKlingel(null)).toEqual({ domaenen: [], anzahl: 0 });
    expect(lesenKlingel({ klingeln: "x" })).toEqual({ domaenen: [], anzahl: 0 });
  });
  it("le même résultat pour chaque profil et chaque jour", () => {
    const q = { klingeln: [{ art: "rechte" }] };
    expect(lesenKlingel(q, { profil: "lohn", heute: "2027-03-28" })).toEqual(lesenKlingel(q, { profil: "qm", heute: "2026-12-14" }));
  });
});
