// ============================================================
//  HF2 (Z1 13.12, 16:22) — UNE CONDITION, UN CHIFFRE : « Meine Ziele » (ProfilZieleVoll) et le Leitstand mesurent une condition
//  sur la MÊME source sous fix:stundenkette_wahrheit_1213 (HF1 347e8eb0f3 : les Schichten à venir, bedingungsEinsaetze).
//   ① clé éteinte : profilBedingungen = bedingungenMessen(…, kw.einsaetze) — l'appel d'hier, à l'identique
//   ② clé AN : profilBedingungen = bedingungenMessen(…, bedingungsEinsaetze(daten.weeks, heute, { lnState, stand })) — l'expression
//      du Leitstand de HF1 (vue d'hier et premium, période ≠ Vorwoche) ; une condition d'un jour à venir : heures, pas Fälle
//   ③ chaque condition du profil a le même chiffre que celle du même nom côté Leitstand (même source, mêmes faits)
//  DONNÉES INVENTÉES (monde de hotfix-kette-1213.welt).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));

const WAHR = "fix:stundenkette_wahrheit_1213";
const PERS_A0 = "Mitarbeiter A01 (erfunden)";
vi.setConfig({ testTimeout: 180000 });

async function lade(karte = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  const W = await import("./hotfix-kette-1213.welt.js");
  const woche = await import("../../../lib/woche.js");
  woche.setBestaetigungsTor(W.bestaetigungsTor()); woche.setDurchfuehrung({});
  const SK = await import("../stundenKette.js");
  const { ketteVoll } = await import("../leitstand/kette.js");
  const { profilBedingungen } = await import("../leitstand/ProfilZieleVoll.jsx");
  const daten = { weeks: [...W.wochen(), ...W.zukunft()], lnState: W.lnState(), stand: W.JETZT };
  // la semaine en cours, mesurée comme ProfilZieleVoll la mesure (kw : jours échus)
  const { dayDate, isoDay } = await import("../../../lib/dates.js");
  const { montagVon } = await import("../leitstand/ausnahmen.js");
  const mo = montagVon(W.HEUTE);
  const diese = daten.weeks.filter((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; return m && isoDay(m) === mo; });
  const kw = ketteVoll(diese, { lnState: daten.lnState, bis: W.HEUTE, stand: daten.stand });
  return { W, SK, daten, kw, profilBedingungen };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const faelle = (W) => [
  { regel: "unterkunft_fehlt", baustelle: W.BAUSTELLEN.A, tag: "2026-12-15", person: PERS_A0 },
  { regel: "einweisung_fehlt", sid: "KW51-zukunft-A-0" },
  { regel: "kraftstoff_offen", anzahl: 2 },
];

describe("une condition, un chiffre", () => {
  it("① clé éteinte : l'appel d'hier (la semaine en cours), à l'identique", async () => {
    const L = await lade({});
    const f = faelle(L.W);
    expect(L.profilBedingungen(f, L.daten, L.W.HEUTE, L.kw.einsaetze)).toEqual(L.SK.bedingungenMessen(f, L.kw.einsaetze));
    expect(L.profilBedingungen(f, L.daten, L.W.HEUTE, L.kw.einsaetze).find((b) => b.key === "unterkunft")).toMatchObject({ einheit: "Fälle" });
  });

  it("② clé AN : la source du Leitstand (Schichten à venir) ; une condition d'un jour à venir compte ses heures", async () => {
    const L = await lade({ [WAHR]: "an" });
    const f = faelle(L.W);
    const leitstand = L.SK.bedingungenMessen(f, L.SK.bedingungsEinsaetze(L.daten.weeks, L.W.HEUTE, { lnState: L.daten.lnState, stand: L.daten.stand || null }));
    const profil = L.profilBedingungen(f, L.daten, L.W.HEUTE, L.kw.einsaetze);
    expect(profil).toEqual(leitstand);
    const u = profil.find((b) => b.key === "unterkunft");
    expect(u.einheit).toBe("h");
    expect(u.stunden).toBeGreaterThan(0);
  });

  it("③ chaque condition : même chiffre au profil et au Leitstand ; le profil n'en voit que les siennes", async () => {
    const L = await lade({ [WAHR]: "an" });
    const f = faelle(L.W);
    const leitstand = L.SK.bedingungenMessen(f, L.SK.bedingungsEinsaetze(L.daten.weeks, L.W.HEUTE, { lnState: L.daten.lnState, stand: L.daten.stand || null }));
    for (const drole of ["unterkunft", "qm", "kraftstoff"]) {
      const eigene = L.profilBedingungen(f, L.daten, L.W.HEUTE, L.kw.einsaetze).filter((b) => b.profil === drole);
      expect(eigene.length, drole).toBeGreaterThan(0);
      for (const b of eigene) expect({ faelle: b.faelle, stunden: b.stunden, einheit: b.einheit }, `${drole} · ${b.key}`)
        .toEqual((({ faelle, stunden, einheit }) => ({ faelle, stunden, einheit }))(leitstand.find((x) => x.key === b.key)));
    }
  });
});
