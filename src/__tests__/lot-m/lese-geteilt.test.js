// ============================================================
//  LOT M (11.11.2026) — UNE LECTURE IDENTIQUE NE PART QU'UNE FOIS (data/leseGeteilt.js).
//  Les portes réelles (anforderungenRepository, gruppenServer, meineLohnabrechnungen) sur un Supabase de banc
//  qui COMPTE les appels :
//   ① Team : héros + « Für dich » dans la même vague = UNE requête team_fuer_dich_lesen ; une fois répondue,
//      l'appel suivant repart (rien n'est gardé : un point fermé ailleurs doit partir tout de suite, n°39) ;
//   ② Profil : revenir sur l'onglet ne relit ni les Lohnabrechnungen ni les Nachweise (30 s) ; passé 30 s, si ;
//   ③ confirmer une Unterweisung oublie les Nachweise — avant ET après l'écriture ;
//   ④ la cloche reçoit du neuf, ou le compte change : tout repart au serveur ;
//   ⑤ un refus n'est jamais gardé ; chaque appelant reçoit sa copie.
//  Rouge avant : ① 2 requêtes, ② 2 requêtes par retour.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient } from "@tanstack/react-query";

const RUFE = []; const ANTWORT = {}; let warte = null;
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (name, args) => {
  RUFE.push(name);
  const fertig = () => (ANTWORT[name] ? ANTWORT[name](args) : { data: null, error: null });
  const p = warte ? warte.then(fertig) : Promise.resolve().then(fertig);
  return p;
} } }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false, istGlobalDemo: () => false, istTeamModus: () => true }));

const { geteiltLesen, geteiltVergessen, geteiltAnGlocke, _geteiltFuerBank, LESE_FRISCH_MS } = await import("../../data/leseGeteilt.js");
const { cacheIdentitaet, cacheIdentitaetVergessen } = await import("../../data/queryClient.js");
const { anforderungenRepository } = await import("../../modules/anforderungen/anforderungen.js");
const { gruppenServer } = await import("../../modules/chat/gruppen.js");
const { meineLohnabrechnungen } = await import("../../modules/lohn/meineAbrechnungen.js");
const zahl = (n) => RUFE.filter((x) => x === n).length;

beforeEach(() => {
  RUFE.length = 0; warte = null; geteiltVergessen(); vi.useRealTimers();
  ANTWORT.team_fuer_dich_lesen = () => ({ data: { offen: [{ id: "a1" }], erledigt: [] }, error: null });
  ANTWORT.meine_lohnabrechnungen = () => ({ data: [{ id: "l1", monat: "2026-10", fname: "okt.pdf" }], error: null });
  ANTWORT.team_gruppen_meine_nachweise = () => ({ data: [{ nachricht_id: "n1", gruppe: "Gleis" }], error: null });
  ANTWORT.team_gruppe_bestaetigen = () => ({ data: { ok: true }, error: null });
});

describe("LOT M · lectures partagées", () => {
  it("① Für dich : deux appels de la même vague = une requête ; ensuite rien n'est gardé", async () => {
    const [a, b] = await Promise.all([anforderungenRepository.fuerDich(), anforderungenRepository.fuerDich()]);
    expect(zahl("team_fuer_dich_lesen")).toBe(1);
    expect(a).toEqual(b); expect(a).not.toBe(b);   // chacun sa copie
    a.offen.push("x"); expect(b.offen.length).toBe(1);
    ANTWORT.team_fuer_dich_lesen = () => ({ data: { offen: [], erledigt: [{ id: "a1" }] }, error: null });   // le point s'est fermé par un autre chemin
    const c = await anforderungenRepository.fuerDich();
    expect(zahl("team_fuer_dich_lesen")).toBe(2);
    expect(c.offen).toEqual([]);
    expect(_geteiltFuerBank().n).toBe(0);
  });
  it("② Profil : le retour ne relit ni Lohnabrechnungen ni Nachweise pendant 30 s", async () => {
    vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
    const l1 = await meineLohnabrechnungen(); const n1 = await gruppenServer.nachweise();
    const l2 = await meineLohnabrechnungen(); const n2 = await gruppenServer.nachweise();   // retour sur l'onglet
    expect([zahl("meine_lohnabrechnungen"), zahl("team_gruppen_meine_nachweise")]).toEqual([1, 1]);
    expect(l2).toEqual(l1); expect(l1[0].fname).toBe("okt.pdf"); expect(n2).toEqual(n1);
    vi.setSystemTime(new Date(Date.now() + LESE_FRISCH_MS + 1));
    await meineLohnabrechnungen(); await gruppenServer.nachweise();
    expect([zahl("meine_lohnabrechnungen"), zahl("team_gruppen_meine_nachweise")]).toEqual([2, 2]);
  });
  it("③ confirmer une Unterweisung : les Nachweise repartent au serveur, même lus PENDANT l'écriture", async () => {
    await gruppenServer.nachweise();
    let los; warte = new Promise((r) => { los = r; });
    const schreibt = gruppenServer.bestaetigen("n2");
    await new Promise((r) => setTimeout(r, 0));   // l'écriture est partie, le serveur n'a pas encore répondu
    expect(zahl("team_gruppe_bestaetigen")).toBe(1);
    const waehrend = gruppenServer.nachweise();   // lecture partie pendant l'écriture : l'état d'avant, peut-être
    los(); warte = null; await schreibt; await waehrend;
    ANTWORT.team_gruppen_meine_nachweise = () => ({ data: [{ nachricht_id: "n1" }, { nachricht_id: "n2" }], error: null });
    const nach = await gruppenServer.nachweise();
    expect(nach.map((x) => x.nachricht_id)).toEqual(["n1", "n2"]);
    expect(zahl("team_gruppen_meine_nachweise")).toBe(3);
  });
  it("④ la cloche reçoit du neuf, ou le compte change : tout repart", async () => {
    const qc = new QueryClient(); const ab = geteiltAnGlocke(qc);
    qc.setQueryData(["notifications", "ma-13"], [{ id: 1 }]);   // première lecture de la cloche : rien de neuf à en conclure
    await meineLohnabrechnungen();
    qc.setQueryData(["notifications", "ma-13"], (alt) => alt);   // relue, même contenu : gardé
    await meineLohnabrechnungen();
    expect(zahl("meine_lohnabrechnungen")).toBe(1);
    qc.setQueryData(["notifications", "ma-13"], [{ id: 1 }, { id: 2 }]);   // une cloche de plus
    await meineLohnabrechnungen();
    expect(zahl("meine_lohnabrechnungen")).toBe(2);
    await qc.invalidateQueries({ queryKey: ["notifications"] });   // temps réel / push : la cloche est invalidée
    await meineLohnabrechnungen();
    expect(zahl("meine_lohnabrechnungen")).toBe(3);
    ab();
    cacheIdentitaetVergessen(); cacheIdentitaet("konto-a"); await meineLohnabrechnungen();
    const vor = zahl("meine_lohnabrechnungen");
    cacheIdentitaet("konto-a"); await meineLohnabrechnungen();   // renouvellement du jeton, même compte : gardé
    expect(zahl("meine_lohnabrechnungen")).toBe(vor);
    cacheIdentitaet("konto-b"); await meineLohnabrechnungen();   // un autre compte ne reçoit jamais la réponse du premier
    expect(zahl("meine_lohnabrechnungen")).toBe(vor + 1);
  });
  it("⑤ un refus n'est jamais gardé, et il se dit comme avant", async () => {
    ANTWORT.meine_lohnabrechnungen = () => ({ data: null, error: { code: "42883", message: "function does not exist" } });
    expect(await meineLohnabrechnungen()).toBeNull();
    ANTWORT.meine_lohnabrechnungen = () => ({ data: [], error: null });
    expect(await meineLohnabrechnungen()).toEqual([]);
    expect(zahl("meine_lohnabrechnungen")).toBe(2);
    ANTWORT.team_fuer_dich_lesen = () => ({ data: null, error: { message: "Kein Zugriff" } });
    await expect(anforderungenRepository.fuerDich()).rejects.toThrow("Kein Zugriff");
    let n = 0; const lies = () => { n++; return Promise.reject(new Error("réseau")); };
    await expect(geteiltLesen(["x"], lies, { frischMs: 30000 })).rejects.toThrow("réseau");
    await expect(geteiltLesen(["x"], lies, { frischMs: 30000 })).rejects.toThrow("réseau");
    expect(n).toBe(2);
  });
});
