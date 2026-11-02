// ============================================================
//  R3.4 · PERF P2 (27.10.2026) — L'OUVERTURE NE SONNE PAS (côté client).
//  Production 3.3 : 422 glocke_senden au seul ouverture des vues — la
//  mémoire « déjà envoyé » naît vide à chaque démarrage. Avant d'envoyer, le
//  client demande glocke_unveraendert_lesen (glocke_senden à blanc,
//  éprouvé sous PGlite : r34-glocke-unveraendert-lesen-pglite).
//   ① tout déjà là : AUCUN glocke_senden, aucune copie, aucune invalidation
//     (ROUGE SANS LE CORRECTIF) ; le tour suivant ne relit même pas ;
//   ② une partie déjà là : seul le reste part, l'ordre du lot est gardé ;
//   ③ sans destinataire : ne part pas, table seule (kvAus) ou avec la copie
//     au magasin (R3.4 · 28.10.2026 : la copie non plus n'a pas de lecteur) ;
//   ④ lecture refusée : on envoie comme avant ; porte absente (PGRST202) : on
//     envoie, et on ne la redemande plus ;
//   ⑤ un avis sans clef ne se demande pas : il part.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const faux = vi.hoisted(() => ({ aufrufe: [], rpc: {}, fehler: {}, aus: false }));

vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, backendFuer: (d) => (d === "notifications" ? "tables" : "kv"), kvAus: (d) => d === "notifications" && faux.aus };
});
vi.mock("../../../supabase.js", () => ({
  supabase: {
    auth: { getSession: async () => ({ data: { session: { user: { id: "u-r34" } } } }) },
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args });
      if (faux.fehler[nom]) return { data: null, error: faux.fehler[nom] };
      const a = faux.rpc[nom];
      return { data: typeof a === "function" ? a(args) : a ?? null, error: null };
    },
  },
}));

import { notificationsRepository, _gesendetVergessen } from "../repository.js";
import { queryClient } from "../../../data/queryClient.js";

let store;
const namen = () => faux.aufrufe.map((x) => x.nom);
const gesendet = () => faux.aufrufe.filter((x) => x.nom === "glocke_senden").flatMap((x) => x.args.p_liste.map((n) => n.id));
const AVIS = (id, text = "fällig") => ({ id, an: "dispo:fuhrpark", typ: "tuev", prioritaet: "wichtig", titel: "TÜV", text });

beforeEach(() => {
  store = {};
  globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } };
  faux.aufrufe = []; faux.rpc = {}; faux.fehler = {}; faux.aus = false;
  _gesendetVergessen();
});
afterEach(() => { delete globalThis.localStorage; vi.restoreAllMocks(); });

describe("R3.4 P2 · le client demande avant de sonner", () => {
  it("① tout déjà là : aucun envoi, aucune copie, aucune invalidation ; le tour suivant ne relit pas", async () => {
    const inv = vi.spyOn(queryClient, "invalidateQueries");
    faux.rpc.glocke_unveraendert_lesen = (a) => ({ unveraendert: a.p_liste.map((n) => n.id), ohne_empfaenger: [] });
    const r = await notificationsRepository.sendeAlle([AVIS("k1"), AVIS("k2")]);
    expect(namen()).toEqual(["glocke_unveraendert_lesen"]);
    expect(r.map((n) => n.id)).toEqual(["k1", "k2"]);
    expect(store["state:notifv2"]).toBeUndefined();
    expect(inv).not.toHaveBeenCalled();
    await notificationsRepository.sendeAlle([AVIS("k1"), AVIS("k2")]);
    await notificationsRepository.sende(AVIS("k1"));
    expect(namen()).toEqual(["glocke_unveraendert_lesen"]);
  });

  it("② une partie déjà là : seul le reste part, dans l'ordre", async () => {
    faux.rpc.glocke_unveraendert_lesen = { unveraendert: ["k1", "k3"], ohne_empfaenger: [] };
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 1, unveraendert: 0 };
    const r = await notificationsRepository.sendeAlle([AVIS("k1"), AVIS("k2"), AVIS("k3")]);
    expect(namen()).toEqual(["glocke_unveraendert_lesen", "glocke_senden"]);
    expect(gesendet()).toEqual(["k2"]);
    expect(r.map((n) => n.id)).toEqual(["k1", "k2", "k3"]);
    expect(faux.aufrufe[0].args.p_liste.map((n) => n.id)).toEqual(["k1", "k2", "k3"]);
  });

  it("③ sans destinataire : retenu, table seule ou avec la copie au magasin", async () => {
    faux.rpc.glocke_unveraendert_lesen = { unveraendert: [], ohne_empfaenger: ["k1"] };
    faux.rpc.glocke_senden = { geschrieben: 0, empfaenger: 0, unveraendert: 0, ohne_empfaenger: ["k1"] };
    faux.aus = true;
    await notificationsRepository.sende(AVIS("k1"));
    expect(gesendet()).toEqual([]);
    _gesendetVergessen(); faux.aufrufe = []; faux.aus = false;
    await notificationsRepository.sende(AVIS("k1"));
    expect(gesendet()).toEqual([]);
    expect(store["state:notifv2"]).toBeUndefined();
  });

  it("④ lecture refusée : envoyé ; porte absente : envoyé, plus jamais redemandée", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    faux.fehler.glocke_unveraendert_lesen = { code: "XX000", message: "kaputt" };
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 1, unveraendert: 0 };
    await notificationsRepository.sende(AVIS("k1"));
    expect(gesendet()).toEqual(["k1"]);
    faux.aufrufe = [];
    faux.fehler.glocke_unveraendert_lesen = { code: "PGRST202", message: "not found" };
    await notificationsRepository.sende(AVIS("k2"));
    await notificationsRepository.sende(AVIS("k3"));
    expect(namen()).toEqual(["glocke_unveraendert_lesen", "glocke_senden", "glocke_senden"]);
  });

  it("⑤ un avis sans clef ne se demande pas", async () => {
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 1, unveraendert: 0 };
    await notificationsRepository.sende({ an: "dispo:fuhrpark", typ: "nachricht", titel: "Ohne Schlüssel" });
    expect(namen()).toEqual(["glocke_senden"]);
  });

  it("⑥ R3.4 · 28.10 : un envoi refusé ne se rejoue pas à chaque ouverture", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    faux.rpc.glocke_unveraendert_lesen = { unveraendert: [], ohne_empfaenger: [] };
    faux.fehler.glocke_senden = { code: "42501", message: "blockiert" };
    const oeffnen = () => notificationsRepository.sendeAlle([AVIS("u1"), AVIS("u2")]).catch((e) => e);
    await oeffnen();                    // 1er échec
    await oeffnen();                    // rejeu immédiat (S137-3), 2e échec
    const e = await oeffnen();          // pause : refusé sans appel
    for (let i = 0; i < 5; i++) await oeffnen();
    expect(gesendet()).toEqual(["u1", "u2", "u1", "u2"]);
    expect(e && e.pausiert).toBe(true);
    // un contenu CHANGÉ repart aussitôt
    await notificationsRepository.sendeAlle([AVIS("u1", "neu")]).catch(() => {});
    expect(gesendet().slice(4)).toEqual(["u1"]);
    // la pause passée, l'avis repart ; réussi, la pause s'efface
    const jetzt = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(jetzt + 31_000);
    delete faux.fehler.glocke_senden;
    faux.rpc.glocke_senden = { geschrieben: 1, empfaenger: 1, unveraendert: 0 };
    await notificationsRepository.sende(AVIS("u2"));
    expect(gesendet().slice(5)).toEqual(["u2"]);
  });
});
