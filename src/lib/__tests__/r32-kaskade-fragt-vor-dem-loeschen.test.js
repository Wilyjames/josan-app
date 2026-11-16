// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — LA CASCADE DEMANDE AVANT DE TOUCHER.
//
//  Le serveur juge le contenu de state:ln, state:rechnungzuordnung,
//  state:tankbelegzuordnung et state:fuelreq (chaque domaine ses données ; le
//  plan ne retire plus de LN — précision du Inhaber, 27.10.2026). Demande de
//  la coordination : AUCUN état à moitié. La cascade soumet donc d'abord ce
//  qu'elle écrira dans ces clés à `app_state_probe` ; une seule clé refusée et
//  RIEN ne part — ni Material, ni Finanzen, ni fichiers, ni intention — et
//  l'erreur dit à qui s'adresser. Réponse illisible (vieux serveur) : on ne
//  bloque pas, l'écriture reste jugée.
//  HOTFIX 06.11.2026 (audit prod, H1.2) : « on ne bloque pas » laissait partir
//  une cascade que personne n'avait pu juger — une réponse illisible ARRÊTE
//  désormais, avant l'intention (« Vorprüfung nicht möglich, nichts gelöscht »).
//  Et (H1.1) un rôle inconnu est un refus : la session du banc porte le sien.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../storage.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen, kaskadeVorpruefung, KASKADE_FREMDE_DATEN,
  KASKADE_VORPRUEFUNG_UNMOEGLICH } from "../baustelleCascade.js";
import { setVerlaufAkteur } from "../verlauf.js";

const BAU = "R32-BAU-01";
const TAG = "26.10-01.11.26";
const woche = () => ({
  tag: TAG, monday: "2026-10-26T00:00:00.000Z",
  blocks: [{ addr: "", rechnr: "", titles: [BAU, "", "", "", "", "", ""],
    days: Array(7).fill(null).map(() => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "" })),
    pers: [], mat: [] }],
});
const plan = () => baustellenLoeschplan([woche()], { baustelle: BAU });

globalThis.__r32 = { urteil: "ok", aufrufe: [] };
const thenable = (wert) => ({ then: (ok) => { ok(wert); return Promise.resolve(wert); } });
vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: (nom, args) => {
      globalThis.__r32.aufrufe.push({ nom, args });
      if (nom === "app_state_probe") return thenable({ data: globalThis.__r32.urteil, error: null });
      if (nom === "baustellen_loeschlauf_oeffnen") return thenable({ data: "11111111-2222-3333-4444-555555555555", error: null });
      if (nom === "baustelle_tabellen_loeschen") return thenable({ data: { zeilen: 0 }, error: null });
      // HOTFIX 06.11.2026 : le verrou des mois clos rend une LISTE, comme le vrai serveur —
      //  un `null` y est désormais une lecture tombée, qui arrête la cascade (incident staging, point 1).
      if (nom === "baustelle_lohnmonate_gesperrt") return thenable({ data: [], error: null });
      return thenable({ data: null, error: null });
    },
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const daten = () => {
  MEM["state:ln"] = { [`${TAG}|0|1`]: { st: "geprueft", fileId: "f-ln", fname: "ln.pdf", wer: "Anna" } };
  MEM["state:material"] = { bewegungen: [{ id: "m1", baustelle: BAU, menge: 4 }] };
  MEM["state:finanzen"] = { rechnungen: [{ id: "r1", baustelle: BAU, betrag: 900 }] };
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  globalThis.__r32 = { urteil: "ok", aufrufe: [] };
  setVerlaufAkteur({ name: "Banc", drole: "master" });   // HOTFIX 06.11.2026 (H1.1)
});

describe("R3.2 — tout ou rien devant les données d'un autre domaine", () => {
  it("le serveur refuserait la clé des LN : la cascade s'arrête AVANT tout geste, et le dit", async () => {
    daten();
    const vorher = JSON.parse(JSON.stringify(MEM));
    globalThis.__r32.urteil = "abgelehnt: Keine Berechtigung — diese Änderung an state:ln gehört nicht zum eigenen Schreibbereich";
    const e = await baustelleSidecarsLoeschen(plan(), { wer: "Einsatzleitung", grund: "r32" }).catch((x) => x);
    expect(e).toBeInstanceOf(Error);
    expect(e.verweigert).toBe(true);
    expect(e.message).toContain(KASKADE_FREMDE_DATEN);
    expect(e.message).toContain("Leistungsnachweis");
    expect(e.message).toContain("es wurde nichts gelöscht");
    expect(e.fremd.map((f) => f.key)).toEqual(["state:ln"]);
    // RIEN n'est parti : ni la clé des LN, ni Material, ni Finanzen…
    for (const k of ["state:ln", "state:material", "state:finanzen"]) expect(MEM[k], k).toEqual(vorher[k]);
    // …ni l'intention, ni la branche des tables
    const noms = globalThis.__r32.aufrufe.map((a) => a.nom);
    expect(noms).toEqual(["app_state_probe"]);
  });
  it("« projiziert » (le serveur ne garderait qu'une part) arrête aussi", async () => {
    daten();
    globalThis.__r32.urteil = "projiziert";
    await expect(baustelleSidecarsLoeschen(plan(), { wer: "x", grund: "r32" })).rejects.toMatchObject({ verweigert: true });
    expect(MEM["state:ln"]).toEqual({ [`${TAG}|0|1`]: expect.any(Object) });
  });
  it("le serveur accepte : la cascade fait son travail entier", async () => {
    daten();
    globalThis.__r32.urteil = "ok";
    await baustelleSidecarsLoeschen(plan(), { wer: "Administration", grund: "r32" });
    expect(MEM["state:ln"]).toEqual({});
    const sonde = globalThis.__r32.aufrufe.find((a) => a.nom === "app_state_probe");
    expect(sonde.args.p_key).toBe("state:ln");
    expect(JSON.parse(sonde.args.p_wert)).toEqual({});
  });
  it("une réponse illisible (serveur sans la sonde) ARRÊTE — hotfix 06.11.2026, H1.2", async () => {
    daten();
    globalThis.__r32.urteil = null;
    await expect(kaskadeVorpruefung(plan())).rejects.toThrow(KASKADE_VORPRUEFUNG_UNMOEGLICH);
  });
  it("rien à changer dans les clés gardées : pas de sonde", async () => {
    MEM["state:material"] = { bewegungen: [{ id: "m1", baustelle: BAU, menge: 4 }] };
    MEM["state:ln"] = { ["99.99-99.99.99|0|1"]: { st: "geprueft" } };
    expect(await kaskadeVorpruefung(plan())).toEqual([]);
    expect(globalThis.__r32.aufrufe.filter((a) => a.nom === "app_state_probe")).toEqual([]);
  });
  it("en démo : jamais de sonde", async () => {
    daten(); setDemo(true);
    expect(await kaskadeVorpruefung(plan())).toEqual([]);
    expect(globalThis.__r32.aufrufe).toEqual([]);
  });
});
