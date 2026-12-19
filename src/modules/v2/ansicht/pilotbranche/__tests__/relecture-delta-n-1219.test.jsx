// ============================================================
//  C2-RELECTURE-DELTA-N (lot interne I64, compte 2, 19.12.2026) — D-1 (majeur) : la carte « Pilot · Stand aus den Daten »
//  appelle `vergleichEcht(stand, { heute })` (signature d'AVANT, PilotBranche.jsx:94), alors que C2-ROUGES-BASE (g)
//  ab13ac3856 a changé la signature en `vergleichEcht(l, v2)` (l = lauf(stand), v2 = echteVerdikte(stand)).
//  Résultat, clés AN : `v2` = { heute } (pas un tableau) → TOUJOURS « nicht gemessen · V2-Verdikte nicht gelesen » :
//  P1 / P2 jamais mesurés, P4 reste « lesepilot », quel que soit le plan chargé. Le banc B-P1 (relecture-pilot-branche)
//  ne le voit pas : il remplace vergleichEcht par un témoin. Ici : la VRAIE fonction, enveloppée pour lire l'appel.
//  `it.fails` = le bug est là. AUCUN code corrigé. Données INVENTÉES (anschluss/__tests__/_echtWelt.js).
//  À lancer seul, --maxWorkers=1, en TZ=UTC puis TZ=Europe/Berlin.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const aufrufe = [];
vi.mock("../../../vergleich/echt.js", async (importOriginal) => {
  const o = await importOriginal();
  return { ...o, vergleichEcht: (...args) => { const r = o.vergleichEcht(...args); aufrufe.push({ args, r }); return r; } };
});
vi.mock("../../../anschluss/leserHook.js", () => ({ useLeser: () => ({ profil: "chefin", gelesen: true, darf: { plan: true } }) }));

const { schalterLeserSetzen } = await import("../../../../../lib/schalterKarte.js");
const { PilotBrancheTor } = await import("../PilotBranche.jsx");
const { appStandMelden, _appStandLeeren } = await import("../../../anschluss/appStand.js");
const { echtStand } = await import("../../../anschluss/__tests__/_echtWelt.js");
const { lauf, echteVerdikte, _laufLeeren } = await import("../../../anschluss/echt.js");
const { v2WerkzeugeSetzen, _werkzeugeLeeren } = await import("../../../anschluss/werkzeugTor.js");
const { wochePruefen } = await import("../../../../einsatzsteuerung/wochePruefen.js");
const { vergleichEcht: echtesVergleichEcht } = await vi.importActual("../../../vergleich/echt.js");

const H = "2026-12-16";
const AN = { "concept:v2_pilot_1218": "an", "concept:v2_echte_daten_1217": "an", "concept:v2_vergleich_1219": "an", "hotfix:machbarkeit_paar_1215": "an" };
const vorbereiten = () => { _laufLeeren(); _werkzeugeLeeren(); schalterLeserSetzen(() => AN); v2WerkzeugeSetzen({ wochePruefen }); const S = echtStand(); appStandMelden(S); return S; };
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _laufLeeren(); _werkzeugeLeeren(); aufrufe.length = 0; });

describe("D-1 · concept 17.3 · la carte Pilot compare V1 et V2 sur la semaine chargée", () => {
  it("témoin : l'appel attendu (lauf + echteVerdikte, comme vergleich-r11-1219) est « gemessen » sur cette semaine", () => {
    const S = vorbereiten();
    expect(echtesVergleichEcht(lauf(S, { heute: H }), echteVerdikte(S, { heute: H })).stand).toBe("gemessen");
  });
  it("constat (vert aujourd'hui) : la carte appelle vergleichEcht(stand, { heute }) et reçoit « V2-Verdikte nicht gelesen »", () => {
    vorbereiten();
    renderToStaticMarkup(h(PilotBrancheTor, { karte: {}, heute: H, ich: { drole: "chefin" } }));
    expect(aufrufe.length).toBe(1);
    expect(Array.isArray(aufrufe[0].args[0].weeks), "1er argument = l'état de l'app (appStand), pas un résultat de lauf").toBe(true);
    expect(aufrufe[0].args[0].a).toBeUndefined();
    expect(aufrufe[0].args[1]).toEqual({ heute: H });
    expect(aufrufe[0].r).toMatchObject({ grund: "V2-Verdikte nicht gelesen" });
  });
  it.fails("la carte reçoit la comparaison MESURÉE (stand « gemessen »), pas un « nicht gemessen » dû à l'appel", () => {
    vorbereiten();
    renderToStaticMarkup(h(PilotBrancheTor, { karte: {}, heute: H, ich: { drole: "chefin" } }));
    expect(aufrufe.length).toBe(1);
    expect(aufrufe[0].r.stand).toBe("gemessen");
  });
});
