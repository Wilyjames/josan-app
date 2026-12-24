// M1.ba-03b · 12.11 — « actif puis refusé » : la Freigabe d'UNE ligne du Lohn-Monat ne lisait que le verrou
// des documents ; mois clos, Klärung ouverte et Schicht sans Satz venaient APRÈS une ou deux questions, au
// refus de la porte. La Rücknahme n'avait aucun `disabled` (mois clos). DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { freigabeVorabSperre, ruecknahmeVorabSperre, lohnMonatZuText } from "../freigabeVorab.js";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const LB = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");

describe("Freigabe d'une ligne : le refus de la porte, avant le clic", () => {
  it("mois clos → la phrase de repository.js#monatZu, mot pour mot", () => {
    expect(REPO).toContain('`${tt("Der Monat")} ${clean(monat)} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`');
    expect(freigabeVorabSperre({ monat: "2026-10", monatZu: true, name: "A" })).toBe(lohnMonatZuText("2026-10"));
    expect(lohnMonatZuText("2026-10")).toMatch(/2026-10 ist geschlossen/);
  });
  it("Klärung ouverte de CET homme (ou sans personne) → refus ; celle d'un autre → rien", () => {
    const f = [{ id: "k", nummer: "K-2026-11-001", monat: "2026-11", name: "Ma A", status: "offen" }];
    expect(freigabeVorabSperre({ monat: "2026-11", faelle: f, name: "Ma A" })).toMatch(/wartet auf Klärung/);
    expect(freigabeVorabSperre({ monat: "2026-11", faelle: f, name: "Ma B" })).toBe("");
  });
  it("Schicht sans Satz → refus ; ligne propre → rien", () => {
    expect(freigabeVorabSperre({ monat: "2026-11", name: "Ma A", ohneSatz: 2 })).toMatch(/ohne Stundensatz.*Ma A — 2× ohne Satz/);
    expect(freigabeVorabSperre({ monat: "2026-11", name: "Ma A" })).toBe("");
  });
  it("Rücknahme : mois clos seul", () => {
    expect(ruecknahmeVorabSperre({ monat: "2026-10", monatZu: true })).toMatch(/geschlossen/);
    expect(ruecknahmeVorabSperre({ monat: "2026-10", monatZu: false })).toBe("");
  });
  it("LohnBereich : la ligne reçoit ces refus et grise ses deux boutons", () => {
    expect(LB).toMatch(/vorab=\{lohnZeileVorab\(sd, A, \{ monat: mk, monatZu: !!\(abschlussSatz && abschlussSatz\.status === "geschlossen"\)/);   // M3.w11 : la ligne A (AUS = freigabeVorabSperre avec A.name, lohnGruppeZeile.js)
    expect(LB).toContain("const gesperrt = !!(dokSperre && dokSperre.length > 0) || !!vorab;");
    expect(LB).toContain("disabled={gesperrt || wartet}");
    expect(LB).toContain('onClick={onFreigabeZurueck} disabled={!!vorabZurueck} title={vorabZurueck || undefined}>');
  });
});

describe("VMA-Regel speichern : le droit de la porte (lohn.saetze_pflegen), avant le clic", () => {
  it("le bouton lit darfLohnsaetzePflegen et dit vmaRechtText", () => {
    expect(REPO).toContain("if (!darfLohnsaetzePflegen(drole)) throw new Error(vmaRechtText());");
    expect(LB).toContain('disabled={!vmaEntwurf || !darfLohnsaetzePflegen(drole)}');
    expect(LB).toContain('title={!darfLohnsaetzePflegen(drole) ? vmaRechtText() :');
  });
});

describe("KlaerungTab : anlegen / verwerfen / zurücknehmen lisent le mois clos, avant le clic", () => {
  const KT = readFileSync(new URL("../components/KlaerungTab.jsx", import.meta.url), "utf8");
  const KL = readFileSync(new URL("../klaerung.js", import.meta.url), "utf8");
  it("même phrase que klaerung.js#monatVerriegelt", () => {
    expect(KL).toContain('return zu ? monatSatz(`${tt("Der Monat")} ${monat} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`) : null;');
    expect(KT).toContain('const zuText = (m) => (m && zuStand[m] ? monatSatz(`${tt("Der Monat")} ${m} ${tt("ist geschlossen.")} ${tt("Monat wieder öffnen")}`) : "");');
  });
  it("les cinq boutons sont grisés par zuText", () => {
    expect(KT).toContain('data-anker="lohn-klaerung-anlegen" disabled={!!zuText(monat)}');
    expect(KT).toContain("!String(fGrund).trim() || !!zuText(monat)} title={zuText(monat) || undefined}");
    expect(KT).toContain('data-anker="lohn-klaerung-verwerfen" className="linkbtn" disabled={!!zuText(f.monat)}');
    expect(KT).toContain("disabled={laeuft || !!zuText(f.monat)} title={zuText(f.monat) || undefined}");
    expect(KT).toMatch(/disabled=\{!!zuText\(f\.monat\)\} title=\{zuText\(f\.monat\) \|\| undefined\} onClick=\{\(\) => \{ setZurueckFuer/);
  });
});

describe("Konditionen (Gültig ab) : Speichern / Zurücknehmen lisent le mois clos du gueltigAb, avant le clic", () => {
  const KG = readFileSync(new URL("../components/KonditionenGueltigAb.jsx", import.meta.url), "utf8");
  it("même mois que la porte (konditionMonat(gueltigAb) → monatZu), même phrase", () => {
    expect(REPO).toContain("await monatZu(konditionMonat(neu.gueltigAb));");
    expect(REPO).toContain("const zu = await monatZu(konditionMonat(alt.gueltigAb));");
    expect(KG).toContain("const zuText = (g) => { const m = konditionMonat(g); return m && zuStand[m] ? lohnMonatZuText(m) : \"\"; };");
    expect(KG).toContain("disabled={!darf || !!fehler || gefallen || laeuft || !!zuText(entwurf && entwurf.gueltigAb)} title={knopfGrund}");
    expect(KG).toContain("disabled={!darf || laeuft || !!zuText(v.gueltigAb)}");
  });
});
