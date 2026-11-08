// ============================================================
//  07.11.2026 · LAUF 4 · fenêtre MA — héros Tank (maquette v22) et lien inerte.
//  ① compteurs : in Prüfung (eingereicht), Belege offen (belegFehlt), Konto ;
//  ② carte « Tankbeleg fehlt (n) » : la plus ancienne d'abord, étage 3/7/14 ;
//  ③ lecture seule : « Neue Anfrage » et « Senden » désarmés ;
//  ④ l'onglet Tank ne montre plus « Zurück zu den Anträgen » (inerte, nur=kraftstoff).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { tankUebersicht, mahnStufeZu, anfrageTitel, anfrageFrise } from "../tankHeld.js";
import AnfrageFrise from "../components/AnfrageFrise.jsx";
import KraftstoffHeld from "../components/KraftstoffHeld.jsx";

const JETZT = new Date("2026-11-09T10:00:00+01:00");
const tageVor = (n) => new Date(JETZT.getTime() - n * 86400000).toISOString();
const ausgezahlt = (id, tage, betrag = 50) => ({ id, status: "ausgezahlt", schichtInfo: { baustelle: "BS-" + id, datum: "02.11.26" },
  transaktion: { id: "t-" + id, betrag, gesendetAm: tageVor(tage) }, beleg: { status: "fehlt" } });

describe("Tank · héros et relances", () => {
  it("① compte in Prüfung et Belege offen, et lit le saldo", () => {
    const u = tankUebersicht({ anfragen: [{ id: "a", status: "eingereicht" }, ausgezahlt("b", 2), ausgezahlt("c", 15),
      { id: "d", status: "abgeschlossen", transaktion: { betrag: 10 }, beleg: { status: "ok" } }], saldo: -3.2, jetzt: JETZT });
    expect(u.inPruefung).toBe(1);
    expect(u.fehlt.map((f) => f.anfrage.id)).toEqual(["c", "b"]);
    expect(u.saldo).toBe(-3.2);
  });
  it("② étages de relance de logic.js (3 / 7 / 14 jours)", () => {
    expect(mahnStufeZu(0).titel).toBe("Tankbeleg fehlt");
    expect(mahnStufeZu(3).titel).toBe("Tankbeleg fehlt noch");
    expect(mahnStufeZu(8).titel).toBe("Tankbeleg seit einer Woche offen");
    expect(mahnStufeZu(20)).toMatchObject({ tage: 14, dringend: true });
    // le seuil « dringend » (relecture C.rel-k4) : 7 jours pile, pas un de moins
    expect(mahnStufeZu(6).dringend).toBe(false);
    expect(mahnStufeZu(7).dringend).toBe(true);
    expect(anfrageTitel({ besonderheit: true, besonderheitGrund: "Werkstatt" })).toBe("Besonderheit · Werkstatt");
  });
  it("② la carte groupée liste chaque Beleg manquant", () => {
    const html = renderToStaticMarkup(<KraftstoffHeld anfragen={[ausgezahlt("b", 2), ausgezahlt("c", 8)]} saldo={0} jetzt={JETZT} />);
    expect(html).toContain("Erst anfragen, dann tanken.");
    expect(html).toContain("Tankbeleg fehlt (2)");
    expect(html).toContain("Tankbeleg seit einer Woche offen");
    expect((html.match(/kraftstoff\.beleg-fehlt\.zeile/g) || []).length).toBe(2);
  });
  it("② sans Beleg manquant, pas de carte", () => {
    const html = renderToStaticMarkup(<KraftstoffHeld anfragen={[]} saldo={0} jetzt={JETZT} />);
    expect(html).not.toContain("kraftstoff.beleg-fehlt");
    expect(html).toContain("in Prüfung");
  });
  it("③ lecture seule : Neue Anfrage et Senden désarmés", () => {
    const html = renderToStaticMarkup(<KraftstoffHeld anfragen={[ausgezahlt("b", 4)]} nurLesen jetzt={JETZT} />);
    expect(html).toMatch(/data-anker="kraftstoff\.held\.neu" disabled/);
    expect(html).toMatch(/class="mc-mini" disabled/);
  });
  it("④ l'onglet Tank ne promet plus un retour inerte", () => {
    const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    // DÉCISION B3 (08.11.2026, jeton de A sur L21494) : le montage de l'onglet Tank n'est plus <KraftstoffBereich> en direct mais <KraftstoffEinstieg>, qui rend TankMa (repli KraftstoffBereich) ; ohneZurueck={!!nur} reste le garde. ROUGE sur l'ancien montage, ROUGE si le montage est cassé (autre nom, ohneZurueck perdu), VERT sur le nouveau.
    // Rendu du montage + mutant « ← Zurück » : voir src/modules/maB3/__tests__/tank-ma.test.jsx ④ (C.rel-cets).
    // B3 : l'onglet Tank passe par KraftstoffEinstieg (TankMa, repli KraftstoffBereich) — mêmes props, même ohneZurueck.
    expect(app).toMatch(/<KraftstoffEinstieg Alt=\{KraftstoffBereich\} onTeam=\{onTeam\} ohneZurueck=\{!!nur\}/);
    const einstieg = readFileSync(new URL("../../maB3/KraftstoffEinstieg.jsx", import.meta.url), "utf8");
    expect(einstieg).toContain("if (!props.ohneZurueck) return alter;");
    expect(einstieg).toContain("<TankMa ");
    expect(einstieg).toContain("<Rueckfall fallback={alter}>");
    const b = readFileSync(new URL("../components/KraftstoffBereich.jsx", import.meta.url), "utf8");
    expect(b).toContain("onZurueck && !ohneZurueck &&");
  });
  it("⑤ la frise du détail (maquette v22) : eingereicht → angenommen → Beleg erhalten → abgeschlossen ; abgelehnt à part", () => {
    expect(anfrageFrise("eingereicht").aktiv).toBe(0);
    expect(anfrageFrise("ausgezahlt").aktiv).toBe(1);
    expect(anfrageFrise("beleg_erhalten").aktiv).toBe(2);
    expect(anfrageFrise("abgeschlossen").aktiv).toBe(3);
    expect(anfrageFrise("abgelehnt")).toEqual({ abgelehnt: true, schritte: ["eingereicht", "abgelehnt"], aktiv: 1 });
    const html = renderToStaticMarkup(<AnfrageFrise status="ausgezahlt" />);
    expect((html.match(/<li class="on"/g) || []).length).toBe(2);
    expect(html).toContain("Beleg erhalten");
    expect(readFileSync(new URL("../components/MeineAnfragen.jsx", import.meta.url), "utf8")).toContain("<AnfrageFrise status={a.status} />");
  });
});
