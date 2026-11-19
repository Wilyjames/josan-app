// 18.11.2026 · LENTEUR (M3.lent) — la réponse ENTIÈRE des têtes (serveur sans zug) survit à un rechargement
// (lib/dokument/kopfStand.js ganzVomGeraet + lib/dokument/kopfBasisGeraet.js kopfGanz*).
// AVANT : chaque démarrage à froid rappelait la porte (liste entière : 2,2 Mo en prod, 8 Mo au banc).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const S = vi.hoisted(() => ({ konto: "konto-a", kopf: { da: true, v: 7, am: "2026-11-18T07:00:00.000Z" }, koepfe: 0, an: true }));
vi.mock("../../lib/imLeerlauf.js", async (orig) => ({ ...(await orig()), perfSchalterAn: (k) => S.an && k === "perf:koepfe_ganz_geraet" }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), kontoAktuell: () => S.konto, sKopf: async () => { S.koepfe++; return S.kopf; },
  aufSchreiben: () => () => {}, aufFicheGeschrieben: () => () => {} }));
import { kopfStandLesen, _kopfStandVergessen, KOPF_SEIT_RPC, KOPF_STAND_RPC } from "../../lib/dokument/kopfStand.js";
import { _kopfBasisBackend, kopfBasisVergessen, KOPF_BASIS_MAX_ALTER_MS } from "../../lib/dokument/kopfBasisGeraet.js";

const LISTE = Array.from({ length: 50 }, (_, i) => ({ id: "d-" + i, vorlage: "ln", version: 1 }));
function welt() {
  const lager = { basis: undefined, ganz: undefined }; const rufe = [];
  const backend = { lesen: async () => lager.basis, schreiben: async (w) => { lager.basis = w; }, leeren: async () => { lager.basis = undefined; lager.ganz = undefined; },
    lesenGanz: async () => lager.ganz, schreibenGanz: async (w) => { lager.ganz = JSON.parse(JSON.stringify(w)); } };
  const antwort = () => ({ liste: LISTE, n: 3, version: S.kopf.v, am: S.kopf.am });
  // le serveur dont le Stand n'est pas frais par fiche : liste entière, SANS zug
  const rpc = async (name) => { rufe.push(name); return name === KOPF_SEIT_RPC ? { data: { ...antwort(), ganz: true, zug: null }, error: null } : { data: antwort(), error: null }; };
  return { lager, rufe, backend, rpc, nimm: () => rufe.splice(0) };
}
/** Un rechargement de la page : la mémoire du module repart de zéro, l'appareil garde ce qu'il a. */
const neuLaden = () => _kopfStandVergessen();

describe("lenteur-1118 · la réponse entière des têtes gardée sur l'appareil", () => {
  let w;
  beforeEach(() => { vi.useFakeTimers(); S.konto = "konto-a"; S.kopf = { da: true, v: 7, am: "2026-11-18T07:00:00.000Z" }; S.koepfe = 0; S.an = true; w = welt(); _kopfBasisBackend(w.backend); _kopfStandVergessen(); });
  afterEach(() => { _kopfBasisBackend(undefined); vi.useRealTimers(); });
  const lesen = () => kopfStandLesen({ rpc: w.rpc });
  const ersterStart = async () => { const a = await lesen(); await vi.advanceTimersByTimeAsync(3000); return a; };

  it("① premier démarrage : la porte répond (entière, sans zug) et la réponse est gardée sur l'appareil, par compte", async () => {
    const a = await ersterStart();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]);
    expect(a.liste.length).toBe(50);
    expect(w.lager.ganz.konto).toBe("konto-a"); expect(w.lager.ganz.version).toBe(7); expect(w.lager.ganz.data.n).toBe(3);
  });
  it("② rechargement, ligne inchangée : AUCUN appel de la porte, la même réponse — une tête de quelques octets à la place", async () => {
    const a = await ersterStart(); w.nimm(); S.koepfe = 0;
    neuLaden();
    const b = await lesen();
    expect(w.nimm()).toEqual([]);
    expect(S.koepfe).toBe(1);
    expect(b).toEqual({ liste: a.liste, n: a.n, version: a.version, am: a.am });
  });
  it("③ rechargement, version neuve (quelqu'un a écrit) : la porte, comme avant", async () => {
    await ersterStart(); w.nimm(); neuLaden();
    S.kopf = { da: true, v: 8, am: "2026-11-18T07:05:00.000Z" };
    const b = await lesen();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]); expect(b.version).toBe(8);
  });
  it("④ rechargement, même version mais heure changée : la porte", async () => {
    await ersterStart(); w.nimm(); neuLaden();
    S.kopf = { da: true, v: 7, am: "2026-11-18T07:00:01.000Z" };
    await lesen();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]);
  });
  it("⑤ rechargement, la tête n'est plus lisible (droit retiré, ligne partie) : jamais la copie", async () => {
    await ersterStart(); w.nimm(); neuLaden();
    S.kopf = { da: false, v: null, am: null };
    await lesen();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]);
  });
  it("⑥ un autre compte sur le même appareil ne reçoit pas la copie", async () => {
    await ersterStart(); w.nimm(); neuLaden();
    S.konto = "konto-b";
    await lesen();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]);
  });
  it("⑦ la sortie (kopfBasisVergessen) vide l'appareil : le démarrage suivant rappelle la porte", async () => {
    await ersterStart(); w.nimm();
    await kopfBasisVergessen(); expect(w.lager.ganz).toBeUndefined();
    neuLaden(); await lesen();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]);
  });
  it("⑧ une copie de plus de trois jours ne sert pas", async () => {
    await ersterStart(); w.nimm(); neuLaden();
    vi.setSystemTime(Date.now() + KOPF_BASIS_MAX_ALTER_MS + 1000);
    await lesen();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]);
  });
  it("⑨ serveur d'avant (porte delta absente) : la porte EXT-17 répond et sa réponse est gardée de la même façon", async () => {
    const fehlt = { data: null, error: { code: "PGRST202" }, status: 404 };
    const rpc = async (name) => { w.rufe.push(name); return name === KOPF_SEIT_RPC ? fehlt : { data: { liste: LISTE, n: 3, version: 7, am: S.kopf.am }, error: null }; };
    await kopfStandLesen({ rpc }); await vi.advanceTimersByTimeAsync(3000);
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC, KOPF_STAND_RPC]);
    neuLaden();
    const b = await kopfStandLesen({ rpc });
    expect(w.nimm()).toEqual([]); expect(b.n).toBe(3);
  });
  it("⑪ clé éteinte (le Standard, l'état de prod) : la copie ne sert jamais, la porte comme avant, aucune tête lue pour elle", async () => {
    await ersterStart(); w.nimm(); neuLaden(); S.an = false; S.koepfe = 0;
    await lesen();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]); expect(S.koepfe).toBe(0);
  });
  it("⑫ clé éteinte DÈS le premier démarrage (hf-lenteur-2-7, remarque CTRL 0epc) : AUCUNE copie entière écrite sur l'appareil", async () => {
    S.an = false;
    const a = await ersterStart();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]); expect(a.liste.length).toBe(50);
    expect(w.lager.ganz).toBeUndefined();
  });
  it("⑬ clé éteinte, serveur d'avant (porte EXT-17) : AUCUNE copie entière écrite non plus", async () => {
    S.an = false;
    w.rpc = async (name) => { w.rufe.push(name); return name === KOPF_SEIT_RPC ? { data: null, error: { code: "PGRST202" }, status: 404 } : { data: { liste: LISTE, n: 3, version: S.kopf.v, am: S.kopf.am }, error: null }; };
    const a = await ersterStart();
    expect(a.liste.length).toBe(50);
    expect(w.lager.ganz).toBeUndefined();
  });
  it("⑩ sans magasin sur l'appareil (navigation privée) : rien ne tombe, la porte comme avant", async () => {
    _kopfBasisBackend(null);
    await ersterStart(); neuLaden(); w.nimm();
    await lesen();
    expect(w.nimm()).toEqual([KOPF_SEIT_RPC]);
  });
});
