// ============================================================
//  M1.ba-10 (11.11.2026) — BLOQUANT TERRAIN : « Ganze Woche bestätigen »
//  écrivait au serveur, mais l'écran du Mitarbeiter restait « 2 Schichten
//  warten auf deine Antwort » / « offen » jusqu'au rechargement, en ligne
//  comme hors ligne (vu au navigateur, banc local, MA 390 px). Le geste
//  unitaire, lui, se voyait aussitôt (affichage optimiste R34 · B4).
//  Ordre de Proprietaire (11.11) : « ce n'est pas possible de confirmer son
//  planning » est exactement le défaut à trouver.
//
//  Le banc appelle le VRAI hook : au moment où le magasin est appelé, la vue
//  dit déjà « bestaetigt » ; un refus remet la vue exactement comme avant ;
//  hors ligne (rien en cache), la vue naît quand même confirmée.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
// K-ROUGES-77 (21.12) : lib/woche.js est de la PAIE ; sous vitest le code non-paie que ce banc vise en reçoit un bouchon neutre
// depuis be5b6b196f1 / 9683a976dbf (garde de paie, scripts/paie-garde.vite.mjs) : le banc mesurait le bouchon. Il est nourri de la
// semaine modèle INVENTÉE (src/__tests__/_erfunden/wocheModellErfunden.js, même modèle que cbea83d3eb). Aucun fichier de paie lu ;
// seuils et assertions inchangés.
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));

vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, default: R, useRef: (v) => ({ current: v }), useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useEffect: () => {}, useMemo: (fn) => fn() };
});
const zustand = { daten: undefined };
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: zustand.daten, isLoading: false }) }));
const schreiben = { beimAufruf: null, fehler: null };
vi.mock("../wochenplanBestaetigen.js", () => ({
  wochenplanListe: () => ({ faellige: [EINSATZ], aktualisiert: [] }),
  wochenplanBestaetigen: async () => {
    schreiben.beimAufruf = structuredClone(queryClient.getQueryData(QK) ?? null);
    if (schreiben.fehler) throw schreiben.fehler;
    return 1;
  },
}));
vi.mock("../befehle.js", () => ({ schichtBestaetigen: async () => ({}), wocheBestaetigen: async () => ({}), projektionAus: () => null }));

import { queryClient } from "../../../data/queryClient.js";
import { useBestaetigung } from "../hooks.js";
import { wKey, sKey } from "../logic.js";

const WEEK = { tag: "16.11-22.11.26", monday: "2026-11-16", blocks: [] };
const NAME = "Erika Muster";
const EINSATZ = { id: "b0:t0:p0", block: 0, tag: 0, pi: 0, name: NAME, baustelle: "Musterbahnhof", von: "07:00", bis: "15:00" };
const QK = ["bestaetigung", WEEK.tag];
const st = (d) => d && d.conf2 && d.conf2[wKey(WEEK.tag, NAME)] && d.conf2[wKey(WEEK.tag, NAME)].schichten[sKey(EINSATZ)]?.st;

beforeEach(() => { queryClient.clear(); schreiben.beimAufruf = null; schreiben.fehler = null; zustand.daten = undefined; vi.spyOn(queryClient, "invalidateQueries").mockImplementation(() => Promise.resolve()); });

describe("ba-10 · « Ganze Woche bestätigen » se voit aussitôt", () => {
  it("en ligne : la vue dit « bestaetigt » AVANT la réponse du magasin", async () => {
    zustand.daten = { conf: {}, conf2: {} };
    queryClient.setQueryData(QK, zustand.daten);
    const n = await useBestaetigung(WEEK, NAME).wocheBestaetigen();
    expect(n).toBe(1);
    expect(st(schreiben.beimAufruf)).toBe("bestaetigt");
  });
  it("hors ligne, rien en cache : la vue naît confirmée", async () => {
    await useBestaetigung(WEEK, NAME).wocheBestaetigen();
    expect(st(schreiben.beimAufruf)).toBe("bestaetigt");
  });
  it("un refus du magasin remet la vue exactement comme avant", async () => {
    const vorher = { conf: {}, conf2: {} };
    zustand.daten = vorher; queryClient.setQueryData(QK, vorher);
    schreiben.fehler = new Error("Keine Berechtigung");
    await expect(useBestaetigung(WEEK, NAME).wocheBestaetigen()).rejects.toThrow("Keine Berechtigung");
    expect(queryClient.getQueryData(QK)).toEqual(vorher);
  });
  it("un refus sans cache ne laisse pas de fausse confirmation", async () => {
    schreiben.fehler = new Error("Keine Berechtigung");
    await expect(useBestaetigung(WEEK, NAME).wocheBestaetigen()).rejects.toThrow();
    expect(queryClient.getQueryData(QK)).toBeUndefined();
  });
});
