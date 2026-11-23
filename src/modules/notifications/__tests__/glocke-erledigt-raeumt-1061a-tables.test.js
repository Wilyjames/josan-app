// n°1061-a · le CHEMIN PROD (carte g8 : notifications = tables, notifications:kv = aus) — `ohneKvMeldung`.
// AUS : l'avis sans id reçoit `nx-<ts>-<rand>` (aujourd'hui). AN (`glocke:erledigt_raeumt_1123`) : `gx:<typ>:<an>:<ref>`
// quand son `ziel` nomme un élément — l'id que porte l'appel `glocke_senden`, donc retirable ; sans référence : `nx-` reste.
// Même montage que plan-kv-glocke-ohne-kv.test.js (backendFlag et supabase simulés).
// ROUGE sur 007d46ec30 (gx jamais émis), VERT avec le correctif.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], rpc: {}, an: false }));
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt,
    backendFuer: (d) => (d === "notifications" ? "tables" : "kv"),
    kvAus: (d) => d === "notifications",
    schalterAn: (k) => (k === "glocke:erledigt_raeumt_1123" ? faux.an : echt.schalterAn(k)) };
});
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-1061" } } } }) },
    rpc: async (nom, args) => { faux.aufrufe.push({ nom, args }); return { data: faux.rpc[nom] ?? null, error: null }; },
  },
}));

import { notificationsRepository, _gesendetVergessen } from "../repository.js";

let store;
beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.aufrufe = []; faux.rpc = { glocke_senden: { geschrieben: 1, empfaenger: 1, unveraendert: 0 } }; faux.an = false;
  _gesendetVergessen();
});
afterEach(() => { delete globalThis.localStorage; });

const gesendeteIds = () => faux.aufrufe.filter((x) => x.nom === "glocke_senden").flatMap((x) => (x.args.p_liste || []).map((n) => n.id));
const DOK = { an: "dispo:lnb", typ: "dokument_neu", titel: "Neues Dokument", ziel: { view: "ln", dokumentId: "dok-7" } };
const SCHICHT = { an: "ma:ma-1", typ: "schicht_entfernt", titel: "Schicht entfernt", ziel: { view: "plan", weekTag: "23.11-29.11.26", block: 2, tag: 1 } };
const OHNE = { an: "dispo:statistiker", typ: "statistik_zuordnungen_zurueck", titel: "Zuordnungen zurückgesetzt", ziel: { view: "statistik" } };

describe("n°1061-a · ohneKvMeldung sur le chemin prod", () => {
  it("AUS : l'id aléatoire d'aujourd'hui, pour les trois", async () => {
    for (const n of [DOK, SCHICHT, OHNE]) await notificationsRepository.sende({ ...n });
    const ids = gesendeteIds();
    expect(ids).toHaveLength(3);
    for (const id of ids) expect(id).toMatch(/^nx-\d+-[a-z0-9]+$/);
  });
  it("AN : l'élément nommé donne l'id stable ; sans référence, l'aléatoire reste", async () => {
    faux.an = true;
    const r = await notificationsRepository.sende({ ...DOK });
    await notificationsRepository.sende({ ...SCHICHT });
    await notificationsRepository.sende({ ...OHNE });
    expect(gesendeteIds()).toEqual(["gx:dokument_neu:dispo:lnb:dokumentId=dok-7", "gx:schicht_entfernt:ma:ma-1:weekTag=23.11-29.11.26|block=2|tag=1", expect.stringMatching(/^nx-/)]);
    expect(r.id).toBe("gx:dokument_neu:dispo:lnb:dokumentId=dok-7");   // l'émetteur reçoit l'id : il peut retirer
  });
  it("AN : un avis qui porte déjà son id le garde", async () => {
    faux.an = true;
    await notificationsRepository.sende({ ...DOK, id: "eigen-1" });
    expect(gesendeteIds()).toEqual(["eigen-1"]);
  });
  it("AN : le retrait par l'id stable part à la table (glocke_zurueckziehen)", async () => {
    faux.an = true; faux.rpc.glocke_zurueckziehen = 1;
    const r = await notificationsRepository.sende({ ...DOK });
    await notificationsRepository.zurueckziehen(r.id);
    const z = faux.aufrufe.find((x) => x.nom === "glocke_zurueckziehen");
    expect(z && JSON.stringify(z.args)).toContain("gx:dokument_neu:dispo:lnb:dokumentId=dok-7");
  });
});
