// ============================================================
//  HOTFIX 13.11.2026 (propriétaire, prod, téléphone, app MA, Plan KW46) —
//  « QUELLE FEHLT — Dokumente — die Daten konnten nicht gelesen werden ».
//  LE FAIT : pour une session Mitarbeiter, la ligne ENTIÈRE de state:dokumente
//  est fermée par droit (app_state_ma_lese_urteil : app_state_ma_verborgen /
//  e16_01, voulu, Datenschutz) ; ses documents viennent des portes
//  (dokumente_ma_koepfe_lesen, dokumente_ketten_der_ids) avec leur propre repli.
//  Une lecture tombée de cette ligne (réseau, frist, abandon) partait en
//  « lesefehler » : kvLeseRecht ne connaissait pas la clé. Ce n'est pas une
//  source perdue pour lui : c'est son droit.
//  LA RÈGLE (choix B de M4, 13.11 18:25Z) : session Mitarbeiter + state:dokumente →
//  aucune bande (ni « Quelle fehlt » ni « Eingeschränkte Sicht »).
//  Une vraie panne reste dite : tout autre profil, toute autre clé du MA.
//  Banc client (supabase.js + storage.js réels sur PGlite) qui montre la chute :
//  chaine-client-pglite.test.js (même dossier).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));

const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { leseFehlerMelden, _leseFehlerVergessen } = await import("../../lib/leseFehler.js");
const { quelleFehltGeteilt, akteurRollen } = await import("../../lib/kvLeseRecht.js");
const OfflineLeiste = (await import("../../components/OfflineLeiste.jsx")).default;

const fall = () => Object.assign(new Error("Failed to fetch"), { status: 0 });
const band = () => renderToStaticMarkup(createElement(OfflineLeiste));
const MA = { name: "Anna Muster", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "m-1" };
const DISPO = { name: "Bank Dispo", rolle: "master", drole: "master" };

beforeEach(() => {
  _leseFehlerVergessen();
  globalThis.window = globalThis.window || {};
  globalThis.window.storage = globalThis.window.storage || { get: async () => null };
});
afterAll(() => { _leseFehlerVergessen(); setVerlaufAkteur(null); });

describe("hotfix 13.11 · Quelle fehlt — Dokumente sur l'app MA", () => {
  it("① MA : une lecture tombée de state:dokumente n'affiche AUCUNE bande", () => {
    setVerlaufAkteur(MA);
    leseFehlerMelden("state:dokumente", fall());
    const b = band();
    expect(b).not.toMatch(/Quelle fehlt/);
    expect(b).not.toMatch(/Eingeschränkte Sicht/);
    expect(b).not.toMatch(/Dokumente/);
    expect(quelleFehltGeteilt(["state:dokumente"], akteurRollen(MA))).toEqual({ lesefehler: [], eingeschraenkt: [] });
  });
  it("② MA : une AUTRE clé tombée reste un Lesefehler (rien n'est caché)", () => {
    setVerlaufAkteur(MA);
    leseFehlerMelden("app:stammdaten", fall());
    expect(band()).toMatch(/Nicht alles geladen/);   // MA-3 23.12 : dieselbe Meldung, in einfachen Worten
    expect(quelleFehltGeteilt(["app:stammdaten"], akteurRollen(MA)).lesefehler).toEqual(["app:stammdaten"]);
  });
  it("③ Dispo : state:dokumente tombée reste « Quelle fehlt — Dokumente » (vraie panne)", () => {
    setVerlaufAkteur(DISPO);
    leseFehlerMelden("state:dokumente", fall());
    const b = band();
    expect(b).toMatch(/Quelle fehlt/);
    expect(b).toMatch(/Dokumente/);
    expect(quelleFehltGeteilt(["state:dokumente"], akteurRollen(DISPO)).lesefehler).toEqual(["state:dokumente"]);
  });
  it("⑤ double rôle Dispo + MA en session Dispo : la vraie panne reste dite (relecture s-lib37, OUI M4 18:30Z)", () => {
    const DOPPEL = { name: "Bank Doppel", rolle: "master", drole: "master", droles: ["master", "mitarbeiter"] };
    setVerlaufAkteur(DOPPEL);
    leseFehlerMelden("state:dokumente", fall());
    const b = band();
    expect(b).toMatch(/Quelle fehlt/);
    expect(b).toMatch(/Dokumente/);
    expect(quelleFehltGeteilt(["state:dokumente"], akteurRollen(DOPPEL)).lesefehler).toEqual(["state:dokumente"]);
  });
  it("④ sans acteur (bancs, outils) : comme avant, Lesefehler", () => {
    expect(quelleFehltGeteilt(["state:dokumente"], []).lesefehler).toEqual(["state:dokumente"]);
  });
});
