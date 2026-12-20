// ============================================================
//  23.11.2026 · Lot 1061-b (M8.g2) — LA CLOCHE ET LES LISTES SE RAFRAÎCHISSENT
//  SANS RECHARGEMENT. Ordre n°1061 : « quand quelque chose est erledigt la
//  cloche ne s update pas … elle ne sort pas de la liste initial pour etre rangé
//  ds la liste des erledigt ».
//  Clé NEUVE `glocke:frisch_1123` (Standard AUS). Rouge sur 007d46ec30, vert ici.
//  Le dépôt n'a ni jsdom ni testing-library : les écrans sont RENDUS
//  (`renderToStaticMarkup`), le comportement des requêtes passe par un vrai
//  `QueryObserver`. MONDE INVENTÉ ; aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryObserver, focusManager } from "@tanstack/react-query";

const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { queryClient } = await import("../../data/queryClient.js");
const { MEM, setDemo, setGlobalDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const F = await import("../../lib/glockeFrisch.js");
const { glockeNetzIntervall, GLOCKE_NETZ_MS } = await import("../../modules/notifications/hooks.js");
const { koordinationRepository: K } = await import("../../modules/koordination/repository.js");
const { default: DispoAnforderungen } = await import("../../modules/anforderungen/components/DispoAnforderungen.jsx");
const { default: MaFuerDich } = await import("../../modules/anforderungen/components/MaFuerDich.jsx");
const { default: MaTodoKarten } = await import("../../modules/chat/maKanaele/MaTodoKarten.jsx");

const KLE = "glocke:frisch_1123";
const an = () => _readFromFuerBank({ [KLE]: "an" });
const aus = () => _readFromFuerBank(null);
const warten = () => new Promise((r) => { setTimeout(r, 0); });
const nieLesen = { lesen: () => new Promise(() => {}), fuerDich: () => new Promise(() => {}) };

beforeEach(() => { queryClient.clear(); });
afterEach(() => { aus(); vi.restoreAllMocks(); queryClient.clear(); });

describe("① la cloche se relit pendant que l'onglet est visible", () => {
  it("AN : relue même avec app_state_rt SUBSCRIBED (60 s depuis la mesure de charge, 20 s canal mort) ; caché : rien", () => {
    an();
    expect(glockeNetzIntervall({ kanal: { status: "SUBSCRIBED" }, versteckt: false })).toBe(F.GLOCKE_FRISCH_RUHIG_MS);
    expect(glockeNetzIntervall({ kanal: null, versteckt: false })).toBe(GLOCKE_NETZ_MS);
    expect(glockeNetzIntervall({ kanal: { status: "SUBSCRIBED" }, versteckt: true })).toBe(false);
  });
  it("AUS (absente, \"aus\", \"AN\", true) : aujourd'hui — canal vivant = rien, canal mort = 20 s", () => {
    for (const w of [null, { [KLE]: "aus" }, { [KLE]: "AN" }, { [KLE]: true }]) {
      _readFromFuerBank(w);
      expect(glockeNetzIntervall({ kanal: { status: "SUBSCRIBED" }, versteckt: false })).toBe(false);
      expect(glockeNetzIntervall({ kanal: { status: "CHANNEL_ERROR" }, versteckt: false })).toBe(GLOCKE_NETZ_MS);
    }
  });
  it("une clé qui jette se lit éteinte", () => {
    expect(glockeNetzIntervall({ kanal: { status: "SUBSCRIBED" }, versteckt: false, frisch: () => { throw new Error("x"); } })).toBe(false);
  });
});

describe("② le tour court des tables", () => {
  it("AUS : aucun intervalle posé", () => {
    const setI = vi.fn();
    expect(F.tabellenFrischTakt({ invalidieren: () => {}, setI })).toBe(null);
    expect(setI).not.toHaveBeenCalled();
  });
  it("AN : 60 s, les racines des tables (hors notifications) si visible, rien si caché ; l'arrêt efface l'intervalle", () => {
    an();
    let tick = null; let ms = 0; const clearI = vi.fn();
    let versteckt = false; const inv = [];
    const stop = F.tabellenFrischTakt({ invalidieren: (r) => inv.push(r), wurzeln: ["notifications", "chat"], versteckt: () => versteckt,
      setI: (f, m) => { tick = f; ms = m; return 7; }, clearI });
    expect(ms).toBe(60_000);
    tick(); expect(inv).toEqual(["chat"]);
    versteckt = true; tick(); expect(inv).toHaveLength(1);
    stop(); expect(clearI).toHaveBeenCalledWith(7);
  });
  it("App.jsx pose le tour à côté du filet de 2 min, et l'arrête au démontage", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(src).toContain("const tFrisch=tabellenFrischTakt({invalidieren:(r,o)=>queryClient.invalidateQueries({queryKey:[r],...o})});");
    expect(src).toMatch(/clearInterval\(t\);if\(tFrisch\)tFrisch\(\);/);
  });
});

describe("③ « Erledigt » dans Team range la tâche sans attendre l'écho", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); setVerlaufAkteur({ name: "Büro (erfunden)", drole: "teamleiter" }); });
  afterEach(() => { setVerlaufAkteur(null); });

  const liste = async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 30_000 } } });
    const obs = new QueryObserver(qc, { queryKey: ["koordination", "uebersicht", "teamleiter", "", ""], queryFn: () => K.uebersicht({ drole: "teamleiter" }) });
    const ab = obs.subscribe(() => {});
    await qc.fetchQuery({ queryKey: ["koordination", "uebersicht", "teamleiter", "", ""], queryFn: () => K.uebersicht({ drole: "teamleiter" }) });
    return { qc, obs, ab };
  };
  const statusVon = (obs, id) => ((obs.getCurrentResult().data || {}).todos || []).find((t) => t.id === id)?.status;

  it("AN : après todoStatus, la liste relit et la tâche passe « erledigt » ; AUS : la liste garde « offen »", async () => {
    for (const stellung of ["aus", "an"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      if (stellung === "an") an(); else aus();
      const t = await K.todoSpeichern({ titel: "Aufgabe (erfunden)", besitzerRolle: "teamleiter" });
      const { qc, obs, ab } = await liste();
      expect(statusVon(obs, t.id)).not.toBe("erledigt");
      await K.todoStatus({ id: t.id, status: "erledigt", wer: "Büro (erfunden)", rolle: "teamleiter" });
      F.nachGesteFrisch(["koordination"], { qc });
      for (let i = 0; i < 20 && obs.getCurrentResult().isFetching !== false; i++) await warten();
      await warten(); await warten();
      expect(statusVon(obs, t.id)).toBe(stellung === "an" ? "erledigt" : "offen");
      ab();
    }
  });
  it("les écrans qui écrivent hors du hook invalident [\"koordination\"] juste après l'écriture", () => {
    const lire = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
    const panel = lire("../../modules/dispoteam/components/DispoTeamPanel.jsx");
    expect(panel).toMatch(/koordinationRepository\.todoStatus\(\{ id: m\.aufgabe\.id[^\n]*\}\); nachGesteFrisch\(\["koordination"\]\);/);
    expect(panel).toMatch(/aufgabeVermerken\(m\.id, t && t\.id\); nachGesteFrisch\(\["koordination"\]\);/);
    const komm = lire("../../modules/dispoteam/komm/KommTeam.jsx");
    expect(komm).toMatch(/koordinationRepository\.todoStatus\(\{ id: tid[^\n]*\}\); nachGesteFrisch\(\["koordination"\]\);/);
    expect(komm).toMatch(/aufgabeVermerken\(m\.id, t && t\.id\); nachGesteFrisch\(\["koordination"\]\);/);
    const ln = lire("../../modules/ln/abgelehntSchliesst.js");
    expect(ln).toMatch(/status: "geprueft"[^\n]*\}\); \(await import\("\.\.\/\.\.\/lib\/glockeFrisch\.js"\)\)\.nachGesteFrisch\(\["koordination"\]\);/);
  });
  it("AUS : nachGesteFrisch n'invalide rien", () => {
    const qc = { invalidateQueries: vi.fn() };
    expect(F.nachGesteFrisch(["koordination"], { qc })).toBe(false);
    expect(qc.invalidateQueries).not.toHaveBeenCalled();
  });
});

describe("④ les écrans en état local passent à useQuery (AN)", () => {
  it("les options : AN = active, focus, 30 s visible, rien caché ; AUS = désactivée", () => {
    const o = F.frischeAbfrage({ an: true, schluessel: ["anforderungen", "dispo"], lesen: () => 1, versteckt: () => false });
    expect(o).toMatchObject({ queryKey: ["frisch", "anforderungen", "dispo"], enabled: true, refetchOnWindowFocus: true, refetchIntervalInBackground: false });
    expect(o.refetchInterval()).toBe(30_000);
    expect(F.frischeAbfrage({ an: true, schluessel: ["x"], lesen: () => 1, versteckt: () => true }).refetchInterval()).toBe(false);
    const a = F.frischeAbfrage({ an: false, schluessel: ["x"], lesen: () => 1 });
    expect(a.enabled).toBe(false); expect(a.refetchInterval()).toBe(false);
    expect(F.frischeAbfrage({ an: true, aktiv: false, schluessel: ["x"], lesen: () => 1 }).enabled).toBe(false);
  });
  it("AN : relue au focus et après le geste (racine partagée) ; AUS : jamais lue par la requête", async () => {
    for (const stellung of [false, true]) {
      const qc = new QueryClient(); qc.mount();   // comme QueryClientProvider (main.jsx) : le focus est écouté
      const lesen = vi.fn(async () => ({ anforderungen: [] }));
      const obs = new QueryObserver(qc, F.frischeAbfrage({ an: stellung, schluessel: ["anforderungen", "dispo"], lesen, versteckt: () => false }));
      const ab = obs.subscribe(() => {});
      for (let i = 0; i < 5; i++) await warten();
      const n0 = lesen.mock.calls.length;
      focusManager.setFocused(false); focusManager.setFocused(true);
      for (let i = 0; i < 5; i++) await warten();
      const n1 = lesen.mock.calls.length;
      await qc.invalidateQueries({ queryKey: F.frischWurzel(["anforderungen", "fuer-dich"]) });
      for (let i = 0; i < 5; i++) await warten();
      expect([n0, n1, lesen.mock.calls.length]).toEqual(stellung ? [1, 2, 3] : [0, 0, 0]);
      ab(); focusManager.setFocused(undefined); qc.unmount(); qc.clear();
    }
  });

  const ANF = { anforderungen: [{ id: "a1", typ: "checkliste", gesamt: 1, erledigt: 1, empfaenger: [] }, { id: "a2", typ: "checkliste", gesamt: 2, erledigt: 0, empfaenger: [] }] };
  it("DispoAnforderungen : AN montre la liste de la requête (1 offen, Erledigt · 1) ; AUS montre son état local", () => {
    an();   // d'abord la clé : changer la carte vide le cache (cacheQuelle)
    queryClient.setQueryData(["frisch", "anforderungen", "dispo"], ANF);
    const mitAn = renderToStaticMarkup(<DispoAnforderungen repo={nieLesen} />);
    expect(mitAn).toContain("Erledigt");
    expect(mitAn).not.toContain("Wird geladen");
    aus(); queryClient.setQueryData(["frisch", "anforderungen", "dispo"], ANF);
    const ohne = renderToStaticMarkup(<DispoAnforderungen repo={nieLesen} />);
    expect(ohne).toContain("Wird geladen");
  });
  it("MaFuerDich : AN montre « Für dich » depuis la requête ; AUS rien (état local vide au premier rendu)", () => {
    an();
    const FD = { gruppen: [{ gruppe: "dringend", label: "Dringend", karten: [{ id: "k1", titel: "Checkliste (erfunden)", frist: "", punkte: [] }] }], offen: 1, erledigt: 0, ueberfaellig: 0 };
    const setzen = () => { queryClient.setQueryData(["frisch", "anforderungen", "fuer-dich"], FD); queryClient.setQueryData(["frisch", "anforderungen", "tausch-ma"], []); };
    const tauschRepo = { lesen: () => new Promise(() => {}) };
    setzen();
    expect(renderToStaticMarkup(<MaFuerDich repo={nieLesen} tauschRepo={tauschRepo} />)).toContain("Für dich");
    aus(); setzen();
    expect(renderToStaticMarkup(<MaFuerDich repo={nieLesen} tauschRepo={tauschRepo} />)).toBe("");
  });
  it("MaTodoKarten : AN montre les cartes de la requête ; AUS garde `anfang`", () => {
    const karte = { id: "c1", art: "anforderung", konv: "konv-1", titel: "Karte (erfunden)", frist: "", zeilen: [], punkte: [], knoepfe: [], erledigtePunkte: [] };
    const setzen = () => queryClient.setQueryData(["frisch", "anforderungen", "todo-karten", "ma-1", "Testperson Fiktiv"], [karte]);
    const nk = { liste: () => new Promise(() => {}) };
    an(); setzen();
    expect(renderToStaticMarkup(<MaTodoKarten konvId="konv-1" me={{ id: "ma-1", name: "Testperson Fiktiv" }} repo={nieLesen} nkRepo={nk} />)).toContain("Karte (erfunden)");
    aus(); setzen();
    expect(renderToStaticMarkup(<MaTodoKarten konvId="konv-1" me={{ id: "ma-1", name: "Testperson Fiktiv" }} repo={nieLesen} nkRepo={nk} />)).toBe("");
  });
});
