// ============================================================
//  Z1 · Q6 16.3 (13.12.2026) — la carte « Ausfall · drei Optionen bereit » du Leitstand premium, clé zwilling:q6_konzept_1213.
//   ① AN : chaque Ausfall ouvert, ses trois remplaçants calculés par le serveur, leur effet, les exclusions comptées
//      (jamais un motif), UN bouton vers le Wochenplan ; personne de libre : dit ; aucun <select>, aucune date
//   ② AUS (absente, « aus », « AN ») : l'écran d'hier à l'octet ; la lecture n'appelle pas le serveur et ne pose pas la clé
//  DONNÉES INVENTÉES (hotfix-regler-1213.welt.js ; Mitarbeiter désignés par leur rôle de banc).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const HEUTE = "2026-12-10";
const LS = "zwilling:leitstand_voll_1213";
const PREM = "zwilling:leitstand_premium_1213";
const Q6 = "zwilling:q6_konzept_1213";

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

const opt = (rang, name) => ({ rang, name, ma_id: `m${rang}`, funktion_passt: true, schichten_beruehrt: 0,
  woche_einsaetze_vorher: 0, woche_einsaetze_danach: 1, woche_stunden_vorher: 0, woche_stunden_danach: 9,
  text: "Übernimmt die Schicht (9 Std.) · keine andere Schicht wird verschoben · Woche danach 9 Std. in 1 Einsätzen" });
const ERSATZ = [
  { fakt: "ereignis:ausfall:schicht:aaaa", frist: "2026-12-15", ergebnis: {
    grund: null, schicht: { tag: "kw51", block: 0, tagnr: 1, pi: 0, datum: "2026-12-15", baustelle: "Baustelle Nord (erfunden)", funktion: "SiPo", uhrzeit: "07:00-16:00", stunden: 9 },
    optionen: [opt(1, "MA Frei 2"), opt(2, "MA Frei 3"), opt(3, "MA Frei 4")], weitere: 1,
    ausgeschlossen: { funktion: 1, eingeplant: 1, abwesend: 1, abgelehnt: 1, wartend: 1 } } },
  { fakt: "ereignis:ausfall:schicht:bbbb", frist: "2026-12-16", ergebnis: {
    grund: "niemand_frei", schicht: { tag: "kw51", block: 1, tagnr: 2, pi: 0, datum: "2026-12-16", baustelle: "Baustelle Süd (erfunden)", funktion: "SiPo", uhrzeit: null, stunden: null },
    optionen: [], weitere: 0, ausgeschlossen: { funktion: 0, eingeplant: 4, abwesend: 0, abgelehnt: 0, wartend: 0 } } },
];

const html = async (karte, ersatz) => {
  await lade(karte);
  const W = await import("./hotfix-regler-1213.welt.js");
  const { LeitstandPremiumAnsicht } = await import("../leitstandPremium/LeitstandPremium.jsx");
  const daten = { ...W.leitstand(HEUTE), ...(ersatz === undefined ? {} : { ersatz }) };
  return r(h(LeitstandPremiumAnsicht, { daten, faelle: [], heute: HEUTE, darf: true, onGehZu: () => {}, porten: { sollSetzen: async () => ({}), autonomieMelden: async () => ({}) } }));
};

describe("① AN : trois options prêtes", () => {
  it("les remplaçants du serveur, leur effet, les exclusions comptées, un bouton par Ausfall", async () => {
    const x = await html({ [LS]: "an", [PREM]: "an", [Q6]: "an" }, ERSATZ);
    expect(x).toContain('data-anker="zwilling.leitstand.ersatz"');
    expect(x).toContain("Ausfall · drei Optionen bereit");
    expect(x).toContain("Baustelle Nord (erfunden) · Di 15.12. · SiPo · 07:00-16:00");
    for (const n of ["MA Frei 2", "MA Frei 3", "MA Frei 4"]) expect(x).toContain(n);
    expect(x).toContain("keine andere Schicht würde verschoben");
    expect(x).toContain("1 weitere frei · 1 schon eingeplant · 1 abwesend · 1 haben abgelehnt · 1 warten auf Bestätigung · 1 andere Funktion");
    expect(x).toContain("Niemand ist frei, ohne eine andere Schicht zu verschieben.");
    expect(x.match(/data-geste="ersatz-im-plan"/g)).toHaveLength(2);
    expect(x).not.toMatch(/<select|type="date"|Urlaub|krank/i);
  });
  it("aucun Ausfall ouvert, ou lecture refusée : pas de carte", async () => {
    for (const e of [[], null, undefined]) expect(await html({ [LS]: "an", [PREM]: "an", [Q6]: "an" }, e)).not.toContain("zwilling.leitstand.ersatz");
  });
});

describe("② AUS : à l'octet", () => {
  it("l'écran d'hier, même si des données traînent", async () => {
    const ohne = await html({ [LS]: "an", [PREM]: "an" }, undefined);
    expect(ohne).not.toContain("zwilling.leitstand.ersatz");
    for (const v of ["aus", "AN"]) expect(await html({ [LS]: "an", [PREM]: "an", [Q6]: v }, ERSATZ)).toBe(ohne);
    expect(await html({ [LS]: "an", [PREM]: "an" }, ERSATZ)).toBe(ohne);
  });
  it("la lecture : AUS n'appelle pas le serveur et ne pose pas la clé ; AN la pose", async () => {
    const lesen = async (karte) => {
      await lade(karte);
      vi.doMock("../../../lib/storage.js", () => ({ sGet: async () => null }));
      const L = await import("../leitstand/laden.js");
      const ruf = vi.fn(async () => ERSATZ);
      const nichts = async () => ({ fehler: true, code: "" });
      const porten = { historieLesen: nichts, historieSpanne: nichts, fristenWirksam: nichts, ersatzOffen: ruf };
      const d = await L.leitstandLesen(HEUTE, { porten, profil: "einsatzleiter" });
      vi.doUnmock("../../../lib/storage.js");
      return { d, ruf };
    };
    const aus = await lesen({ [LS]: "an" });
    expect(aus.ruf).not.toHaveBeenCalled();
    expect("ersatz" in aus.d).toBe(false);
    const an = await lesen({ [LS]: "an", [Q6]: "an" });
    expect(an.ruf).toHaveBeenCalledTimes(1);
    expect(an.d.ersatz).toEqual(ERSATZ);
  });
});
