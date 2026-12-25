// ============================================================
//  Z1 · corrections après l'audit (13.12.2026) — les écrans de zwilling:leitstand_voll_1213 et zwilling:fristen_wirken_1213.
//   ① AUS : la Lage d'hier AU CARACTÈRE PRÈS (même HTML que sans les fichiers neufs : Kette der Stunde, Mein Regelkreis) ;
//      le Regler garde ses cinq onglets ; ablauf.js et la file gardent leurs délais
//   ② AN : le Leitstand (curseur, 4 tuiles, chaîne, exceptions par heures avec options et profils) pour GF et Admin seulement ;
//      « Mein Regelkreis » complet (seuils, poids, leviers) ; un Soll ne se règle que sur un maillon mesuré (bouton
//      désactivé avec sa raison)
//   ③ Fristen qui agissent : la valeur réglée remplace la valeur d'hier, dans la bonne unité seulement
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const LS = "zwilling:leitstand_voll_1213";
const FR = "zwilling:fristen_wirken_1213";
const SK = "zwilling:stundenkette_1213";
const RK = "zwilling:profil_regelkreis_1213";
const RG = "zwilling:regler_1213";
const JETZT = "2026-12-13T08:00:00.000Z";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
vi.setConfig({ testTimeout: 180000 });
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

async function lageHtml(karte, drole) {
  await lade(karte);
  const Lage = (await import("../../../smart/components/Lage.jsx")).default;
  const { lageFuer } = await import("../../../../lib/smart/lage.js");
  return r(h(Lage, { drole, jetzt: JETZT, name: "", lage: lageFuer(drole, { jetzt: JETZT }, { jetzt: JETZT, aufschuebe: [], erlaubt: ["lage"], quellen: {} }),
    radarLaden: async () => null, relaisLaden: async () => null }));
}

const WOCHE = (() => {
  const tag = (i) => ({ uhrzeit: i < 2 ? "06:00-14:00" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `sid-${i}` });
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => tag(i)), pers }] };
})();
const DATEN = { weeks: [WOCHE], lnState: {}, istState: {}, projekte: [], soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: JETZT };
const FAELLE = [
  { id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", sid: "sid-0", aktion: { view: "durchfuehrung" } },
  { id: "f2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", aktion: { view: "fuel" }, anzahl: 4 },
  { id: "f3", regel: "ohne_tuer", text: "Ohne Handlung" },
];

describe("① AUS : l'app d'hier", () => {
  it("la Lage est identique au caractère près, clé neuve absente ou éteinte", async () => {
    for (const drole of ["chefin", "einsatzleiter"]) {
      const basis = { [SK]: "an", [RK]: "an" };
      const ohne = await lageHtml(basis, drole);
      const aus = await lageHtml({ ...basis, [LS]: "aus", [FR]: "aus" }, drole);
      expect(aus).toBe(ohne);
      expect(ohne).not.toContain("zwilling.leitstand");
      if (drole === "chefin") expect(ohne).toContain("zwilling.stundenkette");
    }
  });
  it("les délais d'hier restent : Abläufe et file", async () => {
    await lade({});
    const { entscheidungRang } = await import("../../../../lib/entscheidungen.js");
    const { fristenSetzen } = await import("../fristenWirken.js");
    fristenSetzen([{ art: "vorwarnung", element: "abfahrt", portee: "firma", wert: 200, einheit: "stunden" }]);
    const jetzt = "2026-12-13T08:00:00Z";
    const e = { beginn: "2026-12-17T06:00:00Z", impakt: "termin" };   // dans ~94 h : hors de la fenêtre de 72 h
    const rang = entscheidungRang(e, jetzt);
    await lade({ [FR]: "an" });
    const E2 = await import("../../../../lib/entscheidungen.js");
    const W2 = await import("../fristenWirken.js");
    W2.fristenSetzen([{ art: "vorwarnung", element: "abfahrt", portee: "firma", wert: 200, einheit: "stunden" }]);
    expect(E2.entscheidungRang(e, jetzt)).toBeGreaterThan(rang);   // AN : la fenêtre réglée (200 h) agit
    W2.fristenSetzen([{ art: "vorwarnung", element: "abfahrt", portee: "firma", wert: 200, einheit: "tage" }]);
    expect(E2.entscheidungRang(e, jetzt)).toBe(rang);              // mauvaise unité : la valeur d'hier
  });
});

describe("② AN : le Leitstand et Mein Regelkreis", () => {
  it("monté pour GF et Admin, à la place de Kette der Stunde ; jamais pour un autre profil", async () => {
    const k = { [SK]: "an", [RK]: "an", [LS]: "an" };
    expect(await lageHtml(k, "chefin")).toContain("zwilling.leitstand");
    expect(await lageHtml(k, "chefin")).not.toContain('data-anker="zwilling.stundenkette"');
    expect(await lageHtml(k, "master")).toContain("zwilling.leitstand");
    expect(await lageHtml(k, "einsatzleiter")).not.toContain('data-anker="zwilling.leitstand"');
  });
  it("curseur, 4 tuiles, 7 maillons, exceptions par heures avec options et profils ; sans action : écartée", async () => {
    await lade({ [LS]: "an" });
    const { LeitstandAnsicht } = await import("../Leitstand.jsx");
    const html = r(h(LeitstandAnsicht, { daten: DATEN, faelle: FAELLE, heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, onGehZu: () => {}, porten: { autonomieMelden: async () => ({}) } }));
    expect(html.match(/<button type="button" aria-pressed="(true|false)" data-zeitraum="/g)).toHaveLength(3);
    expect(html.match(/data-kachel="/g)).toHaveLength(4);
    expect(html.match(/data-glied="/g)).toHaveLength(7);
    const reihenfolge = [...html.matchAll(/data-regel="([a-z_]+)"/g)].map((m) => m[1]);
    expect(reihenfolge).toEqual(["einweisung_fehlt", "kraftstoff_offen"]);   // heures d'abord ; « ohne_tuer » écartée
    expect(html).toContain("Jetzt lösen");
    expect(html).toContain("Qualitätsmanagement");
    expect(html).not.toMatch(/<select|type="date"/);
  });
  it("Soll : un maillon non mesuré a son bouton désactivé avec sa raison", async () => {
    await lade({ [LS]: "an" });
    const { LeitstandAnsicht } = await import("../Leitstand.jsx");
    const html = r(h(LeitstandAnsicht, { daten: DATEN, faelle: [], heute: "2026-12-10", jetzt: new Date(JETZT), darf: true, offenStart: 7, porten: {} }));
    expect(html).toContain('data-anker="zwilling.leitstand.detail"');
    const knopf = (html.match(/<button[^>]*data-geste="soll-bestaetigen"[^>]*>/) || [""])[0];
    expect(knopf, html.slice(html.indexOf("zwilling.leitstand.detail"), html.indexOf("zwilling.leitstand.detail") + 1500)).toContain('disabled=""');
    expect(knopf).toContain('title="Dieses Glied wird noch nicht gemessen."');
  });
  it("Mein Regelkreis complet : seuils, im Takt, raison d'un objectif sans source, leviers", async () => {
    await lade({ [LS]: "an" });
    const { ProfilZieleVollAnsicht } = await import("../ProfilZieleVoll.jsx");
    const { profilZieleVoll } = await import("../ziele.js");
    const rr = profilZieleVoll("lohn", { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-14", quellen: { vorschuss: [{ id: "v", typ: "vorschuss", status: "offen", createdAt: "2026-12-14T07:00:00Z" }] }, gewicht: { gewicht: 0.25, soll_h: 40 } });
    const html = r(h(ProfilZieleVollAnsicht, { drole: "lohn", r: rr }));
    expect(html).toContain("Gewicht im Gesamtziel");
    expect(html).toContain("im Takt");
    expect(html).toContain("Gesundheitsdaten werden vom Zwilling nicht gelesen.");
    expect(html).toContain('data-katalog="33e0ec36bd"');
    expect(html).not.toContain("Alles erledigt");
  });
});

describe("③ le Regler", () => {
  it("AUS : cinq onglets ; AN : Glieder, Fristen, Vergleich en plus", async () => {
    const start = { ziele: [], matrix: [], fristen: [], szenarien: [], verlauf: [], darf_regeln: true, darf_autonomie: true };
    await lade({ [RG]: "an" });
    const A = await import("../../etape7/ReglerSeite.jsx");
    const aus = r(h(A.ReglerPanel, { start, seite: true, porten: { lesen: async () => start } }));
    expect(aus.match(/role="tab"/g)).toHaveLength(6);   // REGLER-100 n° 4 (Chef, 25.12.2026) : « Einstellungen » en plus, sur la page
    await lade({ [RG]: "an", [LS]: "an", [FR]: "an" });
    const B = await import("../../etape7/ReglerSeite.jsx");
    const an = r(h(B.ReglerPanel, { start, seite: true, porten: { lesen: async () => start } }));
    expect(an.match(/role="tab"/g)).toHaveLength(9);
    for (const t of ["glieder", "fristen", "vergleich"]) expect(an).toContain(`data-tab="${t}"`);
    const f = r(h(B.ReglerPanel, { start, seite: true, tabStart: "fristen", porten: { lesen: async () => start } }));
    expect(f).toContain('data-anker="zwilling.regler.fristen"');
    expect(f).toMatch(/data-geste="frist-speichern"[^>]*disabled=""[^>]*title="/);
  });
});
