// ============================================================
//  BUGS-947 · L09 · R1-9 — LA DÉCISION DU LN-MANAGEMENT N'ARRIVAIT PAS AU
//  MIROIR, ET LA LECTURE « tables » SERVAIT L'ÉTAT D'AVANT.
//
//  `managementRepository.setRec` est le point de passage de TOUTES les portes
//  du LN-Management (akzeptieren, ablehnen, erhalten, zuordnen …). Il
//  n'écrivait que le KV. Or `ln/repository.js` appelle `spiegleLnRec` après
//  chacune de SES écritures (dépôt, retrait), précisément parce que le
//  lecteur du backend « tables », `listeAusTabellen`, sert le sidecar `v2kv`
//  de la ligne : laissé périmé, il rend l'état d'AVANT la décision.
//
//  MESURE — on écrit, puis on relit par le vrai lecteur :
//    · un LN en table, `v2kv = { st: "hochgeladen" }`, statut « eingereicht » ;
//    · le LN-Management l'ACCEPTE ;
//    · `listeAusTabellen()` est relu.
//  Avant : `st: "hochgeladen"`, statut « eingereicht » — l'acceptation avait
//  disparu de la lecture. Après : `st: "geprueft"`, statut « akzeptiert ».
//
//  R1-8 est mesuré au même endroit : personne n'écrit `rec.lnId`, donc
//  `rpcPruefen` recevait toujours `undefined` et sautait `ln_pruefen`.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const TAG = "01.09-07.09.26";
const KEY = `${TAG}|2|3`;
const LN_UUID = "11111111-2222-3333-4444-555555555555";
const SCHICHT_UUID = "aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee";

// ---- La table, en mémoire : deux relations et les trois gestes que le code
//      emploie réellement (select / eq / maybeSingle / update).
const TABELLE = { ln: [], schichten: [] };

function fausseSupabase() {
  const bauer = (name) => {
    const filtres = [];
    const api = {
      select() { return api; },
      order() { return api; }, range() { return api; }, // S-INDEX-23 : la lecture est paginée
      eq(feld, wert) { filtres.push([feld, wert]); return api; },
      async maybeSingle() {
        const zeilen = TABELLE[name === "leistungsnachweise" ? "ln" : "schichten"];
        const t = zeilen.find((z) => filtres.every(([f, v]) => z[f] === v));
        return { data: t || null, error: null };
      },
      async update(werte) {
        const zeilen = TABELLE.ln;
        for (const z of zeilen) if (filtres.every(([f, v]) => z[f] === v)) Object.assign(z, werte);
        return { data: null, error: null };
      },
      then(res) { // `await supabase.from(x).select(y)` sans filtre : la liste
        const zeilen = TABELLE.ln.map((z) => ({ ...z, schichten: { source_key: z.__schichtSourceKey } }));
        return Promise.resolve({ data: zeilen, error: null }).then(res);
      },
    };
    // `update(...).eq(...)` : l'ordre inverse de `select().eq()`.
    const mitEq = (o) => o;
    return mitEq(api);
  };
  return { from: (name) => bauer(name), rpc: async () => ({ data: null, error: null }) };
}

vi.mock("../../../supabase.js", () => ({ supabase: fausseSupabase() }));
vi.mock("../../../lib/storage.js", async (orig) => {
  const actual = await orig();
  // Le double écriture est le monde dans lequel ce défaut vit (backend
  // « tables »). Tout le reste du magasin est celui de la production.
  return { ...actual, dualSchreiben: () => true };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { listeAusTabellen, LN_KEY, lnIdFinden } = await import("../../../modules/ln/repository.js");
const { lnManagementRepository, lnIdFuer } = await import("../../../modules/ln/managementRepository.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(null);
  TABELLE.schichten = [{ id: SCHICHT_UUID, source_key: `plan:${TAG}:b2:t3` }];
  TABELLE.ln = [{ id: LN_UUID, schicht_id: SCHICHT_UUID, source_key: null,
    status: "eingereicht", eingereicht_am: "2026-09-04T06:00:00.000Z",
    v2kv: { st: "hochgeladen", quelle: "sakra", fileId: "f1", fname: "ln.pdf", wer: "Sakra" },
    __schichtSourceKey: `plan:${TAG}:b2:t3` }];
  MEM[LN_KEY] = { [KEY]: { st: "hochgeladen", quelle: "sakra", fileId: "f1", fname: "ln.pdf", wer: "Sakra" } };
});

describe("R1-9 · écrire puis relire : l'acceptation reste visible", () => {
  it("SAIN · avant la décision, la lecture tables rend l'état déposé", async () => {
    const liste = await listeAusTabellen();
    expect(liste[KEY].st).toBe("hochgeladen");
  });

  it("DÉFAUT · après akzeptieren, la lecture tables rend « geprueft »", async () => {
    await lnManagementRepository.akzeptieren({ key: KEY, rec: MEM[LN_KEY][KEY],
      akteur: "le propriétaire", baustelle: "Kaiserslautern Hbf", wer: "Sakra" });
    const liste = await listeAusTabellen();
    expect(liste[KEY].st).toBe("geprueft");
    expect(TABELLE.ln[0].status).toBe("akzeptiert");
  });

  it("DÉFAUT · après ablehnen, la lecture tables rend « abgelehnt » et son motif", async () => {
    await lnManagementRepository.ablehnen({ key: KEY, rec: MEM[LN_KEY][KEY],
      grundId: "unleserlich", note: "Seite 2 fehlt", akteur: "le propriétaire",
      baustelle: "Kaiserslautern Hbf", wer: "Sakra", maId: null, sprache: "de" });
    const liste = await listeAusTabellen();
    expect(liste[KEY].st).toBe("abgelehnt");
    expect(liste[KEY].note).toBe("Seite 2 fehlt");
    expect(TABELLE.ln[0].status).toBe("abgelehnt");
  });

  it("SAIN · le KV reste la vérité qu'il était", async () => {
    await lnManagementRepository.akzeptieren({ key: KEY, rec: MEM[LN_KEY][KEY],
      akteur: "le propriétaire", baustelle: "Kaiserslautern Hbf", wer: "Sakra" });
    expect(MEM[LN_KEY][KEY].st).toBe("geprueft");
  });
});

describe("R1-8 · l'uuid du LN se résout, il ne s'espère pas", () => {
  it("SAIN · aucun rec de la maison ne porte `lnId`", () => {
    expect(MEM[LN_KEY][KEY].lnId).toBeUndefined();
  });

  it("DÉFAUT · l'id se trouve depuis la clé v1, par le chemin du Schicht", async () => {
    expect(await lnIdFinden(KEY)).toBe(LN_UUID);
    expect(await lnIdFuer(KEY, MEM[LN_KEY][KEY])).toBe(LN_UUID);
  });

  it("SAIN · un `lnId` porté par le rec garde la priorité", async () => {
    expect(await lnIdFuer(KEY, { lnId: "deja-connu" })).toBe("deja-connu");
  });

  it("SAIN · une clé qui n'est pas en table rend null, la RPC se saute", async () => {
    expect(await lnIdFuer("08.09-14.09.26|0|0", {})).toBeNull();
  });
});
