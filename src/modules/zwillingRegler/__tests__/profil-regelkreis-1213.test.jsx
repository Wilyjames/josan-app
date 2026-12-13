// ============================================================
//  Z1 · ÉTAPE 4 (13.12.2026) — BANC « LES 15 PROFILS BRANCHÉS » (clé zwilling:profil_regelkreis_1213). Données inventées.
//   ① les 15 profils ont leur boucle ; chaque règle citée existe dans la file ; chaque profil tient un maillon ou une condition
//   ② l'Ist vient de la file : un fait → « Abweichung » en heures (geschätzt) ou en Fälle ; une source muette → « nicht
//      gemessen » ; un objectif sans règle → « noch nicht messbar », jamais « erreicht »
//   ③ les heures du profil : chaque fait UNE fois (pas de double compte entre objectifs)
//   ④ trois actions au plus, triées par heures débloquées
//   ⑤ « Alles erledigt » seulement si la file est lue, vide, sans source muette
//   ⑥ la Lage : AUS = rien de rendu (l'écran d'hier) ; AN = le bloc en tête ; aucun <select> ni champ date
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { PROFIL_REGELKREISE, profilRegelkreis, STUNDEN_JE_FALL, gliedText } from "../etape4/profilRegelkreis.js";
import { ENTSCHEIDUNG_REGELN, C2_REGELN, SCHALTER_REGELN } from "../../../lib/entscheidungen.js";
import { BUERO_PROFILE } from "../stand.js";

const REGELN = new Set([...ENTSCHEIDUNG_REGELN, ...C2_REGELN, ...SCHALTER_REGELN].map((x) => x.regel));
const A = (regel, extra = {}) => ({ id: `${regel}:${extra.n || 1}`, regel, text: `Fakt ${regel}`, rang: 1, aktion: { view: "plan", anker: null }, ...extra });

describe("① les 15 boucles", () => {
  it("chaque profil a sa boucle, chaque règle existe, chaque profil tient un maillon, une condition ou l'organisation", () => {
    expect(Object.keys(PROFIL_REGELKREISE).sort()).toEqual([...BUERO_PROFILE].sort());
    for (const [p, d] of Object.entries(PROFIL_REGELKREISE)) {
      expect(d.ziele.length, p).toBeGreaterThan(0);
      for (const z of d.ziele) for (const rg of z.regeln) expect(REGELN.has(rg), `${p} ${rg}`).toBe(true);
      expect(gliedText(profilRegelkreis(p, { gelesen: true, aufgaben: [], stumm: [] }))).not.toBe("");
    }
    for (const rg of Object.keys(STUNDEN_JE_FALL)) expect(REGELN.has(rg), rg).toBe(true);
  });
  it("la chaîne : Projektmanager 1 et 7, Einsatzleitung 2–4, LN 5, Lohn 6", () => {
    const g = (p) => gliedText(profilRegelkreis(p, null));
    expect(g("projektmanager")).toBe("1. Bestellt · 7. Bilanz");
    expect(g("einsatzleiter")).toBe("2. Geplant · 3. Bestätigt · 4. Durchgeführt");
    expect(g("lnb")).toBe("5. Nachgewiesen");
    expect(g("lohn")).toBe("6. Freigegeben");
    expect(g("fuhrpark")).toBe("Bedingung: Fahrzeug und Fahrer");
  });
});

describe("② ③ ④ ⑤ la mesure", () => {
  it("un fait → Abweichung en heures (geschätzt) ; un sans heures → Fälle ; sans règle → noch nicht messbar", () => {
    const k = { gelesen: true, aufgaben: [A("schicht_problem", { anzahl: 2 })], stumm: [] };
    const b = profilRegelkreis("einsatzleiter", k);
    expect(b.ziele.find((z) => z.id === "unbesetzt")).toMatchObject({ stand: "abweichung", faelle: 2, stunden: 16, geschaetzt: true });
    expect(b.ziele.find((z) => z.id === "plan_bestaetigt").stand).toBe("erreicht");
    const kr = profilRegelkreis("kraftstoff", { gelesen: true, aufgaben: [A("kraftstoff_offen", { anzahl: 3 })], stumm: [] });
    expect(kr).toMatchObject({ stunden: null, faelle: 3 });
    expect(profilRegelkreis("statistiker", { gelesen: true, aufgaben: [], stumm: [] }).ziele.every((z) => z.stand === "nicht_messbar")).toBe(true);
  });
  it("source muette ou file non lue → nicht gemessen ; jamais « Alles erledigt »", () => {
    const m = profilRegelkreis("lnb", { gelesen: true, aufgaben: [], stumm: [{ regel: "ln_fehlt" }] });
    expect(m.ziele.find((z) => z.id === "ln_3t").stand).toBe("nicht_gemessen");
    expect(m.alleWahr).toBe(false);
    expect(profilRegelkreis("lnb", { gelesen: false }).alleWahr).toBe(false);
    expect(profilRegelkreis("lnb", { gelesen: true, aufgaben: [], stumm: [] }).alleWahr).toBe(true);
  });
  it("un fait qui mesure deux objectifs n'est compté qu'une fois dans les heures du profil", () => {
    const b = profilRegelkreis("verwaltung", { gelesen: true, aufgaben: [A("pflicht_vor_einsatz")], stumm: [] });
    expect(b.ziele.filter((z) => z.stand === "abweichung")).toHaveLength(1);
    expect(b.stunden).toBe(8);
    const q = profilRegelkreis("qm", { gelesen: true, aufgaben: [A("einweisung_fehlt"), A("nk_bewertung_offen")], stumm: [] });
    expect(q.stunden).toBe(8);
    expect(q.faelle).toBe(2);
  });
  it("trois actions au plus, la plus lourde en heures d'abord", () => {
    const k = { gelesen: true, stumm: [], aufgaben: [A("kraftstoff_offen", { rang: 9 }), A("einweisung_fehlt", { n: 2 }), A("schicht_problem", { anzahl: 3 }), A("ma_nicht_planbar"), A("beleg_fehlt")] };
    const b = profilRegelkreis("einsatzleiter", k);
    expect(b.aktionen.map((a) => a.regel)).toEqual(["schicht_problem", "einweisung_fehlt", "ma_nicht_planbar"]);
    expect(b.aktionen[0].stunden).toBe(24);
  });
  it("profil inconnu : null", () => { expect(profilRegelkreis("mitarbeiter", null)).toBe(null); });
});

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const JETZT = "2026-12-13T08:00:00.000Z";
async function lageHtml(karte, aufgaben) {
  await lade(karte);
  const Lage = (await import("../../smart/components/Lage.jsx")).default;
  const { lageFuer } = await import("../../../lib/smart/lage.js");
  const basis = lageFuer("einsatzleiter", { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} });
  const lage = { ...basis, kompass: { ...(basis.kompass || {}), gelesen: true, aufgaben, stumm: [] } };
  return r(h(Lage, { drole: "einsatzleiter", jetzt: JETZT, name: "", lage, radarLaden: async () => null, relaisLaden: async () => null }));
}

describe("⑥ la Lage", () => {
  it("AUS : aucun bloc ; AN : le bloc en tête, sans <select> ni champ date", async () => {
    const auf = [A("schicht_problem")];
    const aus = await lageHtml({}, auf);
    expect(aus).not.toContain("zwilling.regelkreis");
    const an = await lageHtml({ "zwilling:profil_regelkreis_1213": "an" }, auf);
    expect(an).toContain('data-anker="zwilling.regelkreis"');
    expect(an).toContain("2. Geplant");
    expect(an).toContain("≈ 8 Std.");
    expect(an).not.toMatch(/<select|type="date"/);
    // AUS : la Lage d'hier, au caractère près une fois le bloc retiré
    const P = (await import("../etape4/ProfilRegelkreis.jsx")).default;
    const block = r(h(P, { drole: "einsatzleiter", kompass: { gelesen: true, aufgaben: auf, stumm: [] }, onGehZu: null }));
    expect(an.includes(block)).toBe(true);
    expect(an.replace(block, "")).toBe(aus);
  });
  it("AN, tout vrai : « Alles erledigt — dein Glied hält. »", async () => {
    await lade({ "zwilling:profil_regelkreis_1213": "an" });
    const P = (await import("../etape4/ProfilRegelkreis.jsx")).default;
    expect(r(h(P, { drole: "lnb", kompass: { gelesen: true, aufgaben: [], stumm: [] } }))).toContain("Alles erledigt");
    expect(r(h(P, { drole: "lnb", kompass: { gelesen: false } }))).not.toContain("Alles erledigt");
  });
});
