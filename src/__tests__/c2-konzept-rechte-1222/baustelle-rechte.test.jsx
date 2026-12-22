// ============================================================
//  C2-KONZEPT-RECHTE P1 (22.12.2026) — concept:v2_baustelle_rechte_1222 (§16.5, §10.2). DONNÉES INVENTÉES, aucune base.
//   ① clé AUS : les onglets d'hier, le lecteur d'hier (panne = fermé), la ville reçoit le MÊME objet ;
//   ② AN : personne n'est enfermé dehors — lecture en cours, panne, refus → tout visible ; compte restreint : sa restriction tient ;
//   ③ le geste : choisir, cocher, enregistrer, lever ; Leitung et propre compte exclus ;
//   ④ la ville : nom caché, postes toujours comptés, objets de l'app intacts.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement, Children, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2_BAUSTELLE_RECHTE, rechtMerken, rechtErinnern, MERK_KEY } from "../../modules/v2/anschluss/baustelleRechte1222.js";
import { V2_SICHT_BAUSTELLE, mitBaustellen1220, baustellenStand1220, baustellenLesen1220, baustellenAbonnieren, _baustellenLeeren1220, NEU_LESEN_MS } from "../../modules/v2/anschluss/baustelleSicht1220.js";
import { leserAus } from "../../modules/v2/anschluss/sicht.js";
import { appTorSetzen } from "../../modules/v2/kern/appTor.js";
import { alsProfil, rechteLeeren } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { echtWoche } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { V2_SICHT_KANAL } from "../../modules/v2/propagation/kanal1220.js";
import { quellenNachSicht, namenNachSicht, sichtDesKontos } from "../../modules/planspiel1215/host/baustelleSicht1222.js";
import RechteMatrix from "../../modules/rechte/RechteMatrix.jsx";
import BaustellenJeKonto from "../../modules/rechte/BaustellenJeKonto.jsx";
import { baustellenNamenLaden, baustellenRechteLesen, RPC_SETZEN, RPC_LESEN } from "../../modules/rechte/baustellenJeKonto.js";

const AN = { [V2_SICHT_BAUSTELLE]: "an", [V2_BAUSTELLE_RECHTE]: "an", [V2_SICHT_KANAL]: "an" };
const HIER = { [V2_SICHT_BAUSTELLE]: "an", [V2_SICHT_KANAL]: "an" };   // la prod d'aujourd'hui
const karte = (k) => schalterLeserSetzen(() => k);
const speicher = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const klient = (f) => ({ rpc: vi.fn(f) });
const leser = () => { alsProfil("einsatzleiter"); return leserAus({ profil: "einsatzleiter" }); };
afterEach(() => { schalterLeserSetzen(null); _baustellenLeeren1220(); appTorSetzen({ supabase: null }); rechteLeeren(); vi.unstubAllGlobals(); });

describe("① AUS = hier", () => {
  it("panne et lecture en cours : fermé, comme hier ; rien n'est gardé sur l'appareil", async () => {
    const sp = speicher(); vi.stubGlobal("localStorage", sp);
    karte(HIER); const L = leser();
    const c = klient(async () => ({ error: { code: "57014" } })); appTorSetzen({ supabase: () => c });
    expect(mitBaustellen1220(L).baustellen.size).toBe(0);
    await baustellenLesen1220(c, 0);
    expect(mitBaustellen1220(L, undefined, 1).baustellen.size).toBe(0);
    expect(sp.getItem(MERK_KEY)).toBe(null);
  });
  it("aucun onglet « Baustellen »", () => {
    karte(HIER);
    expect(renderToStaticMarkup(createElement(RechteMatrix, {}))).not.toContain("rechte.reiter.baustellen");
  });
  it("la ville : le même objet, même avec un lecteur restreint", () => {
    karte(HIER); const q = { leitstand: { weeks: [echtWoche()] } }; const vor = JSON.stringify(q);
    expect(quellenNachSicht(q)).toBe(q); expect(JSON.stringify(q)).toBe(vor);
    const l = ["Nord"]; expect(namenNachSicht(l)).toBe(l);
  });
});

describe("② AN : personne n'est enfermé dehors", () => {
  it("lecture en cours, panne, refus, réponse inconnue : le lecteur d'aujourd'hui (tout visible)", async () => {
    vi.stubGlobal("localStorage", speicher()); karte(AN); const L = leser();
    appTorSetzen({ supabase: () => ({ rpc: () => new Promise(() => {}) }) });
    expect(mitBaustellen1220(L)).toBe(L);
    for (const r of [{ error: { code: "57014" } }, { error: { code: "42501" } }, { data: null }, { data: "?" }]) {
      _baustellenLeeren1220(); const c = klient(async () => r); appTorSetzen({ supabase: () => c });
      await baustellenLesen1220(c, 0);
      expect(mitBaustellen1220(L, undefined, 1), JSON.stringify(r)).toBe(L);
    }
    _baustellenLeeren1220(); const w = klient(async () => { throw new Error("netz"); }); appTorSetzen({ supabase: () => w });
    await baustellenLesen1220(w, 0); expect(mitBaustellen1220(L, undefined, 1)).toBe(L);
  });
  it("compte restreint : la restriction vaut, puis tient pendant une panne et après un redémarrage", async () => {
    vi.stubGlobal("localStorage", speicher()); karte(AN); const L = leser();
    let antwort = { data: { eingeschraenkt: true, baustellen: ["Nord"] } };
    const c = klient(async () => antwort); appTorSetzen({ supabase: () => c });
    const geweckt = vi.fn(); const weg = baustellenAbonnieren(geweckt);
    await baustellenLesen1220(c, 0);
    expect(geweckt).toHaveBeenCalledTimes(1); weg();   // l'écran se redessine
    expect([...mitBaustellen1220(L, undefined, 1).baustellen.keys()]).toEqual(["nord"]);
    antwort = { error: { code: "57014" } };
    await baustellenLesen1220(c, NEU_LESEN_MS);
    expect([...mitBaustellen1220(L, undefined, NEU_LESEN_MS + 1).baustellen.keys()]).toEqual(["nord"]);
    _baustellenLeeren1220(); appTorSetzen({ supabase: () => ({ rpc: () => new Promise(() => {}) }) });   // redémarrage, réseau muet
    expect([...mitBaustellen1220(L).baustellen.keys()]).toEqual(["nord"]);
    antwort = { data: { eingeschraenkt: false } };
    await baustellenLesen1220(c, 2 * NEU_LESEN_MS); appTorSetzen({ supabase: () => c });
    expect(mitBaustellen1220(L, undefined, 2 * NEU_LESEN_MS + 1)).toBe(L);   // levée : libre tout de suite, et l'appareil l'a retenu
    expect(baustellenStand1220(2 * NEU_LESEN_MS + 1)).not.toBe(0);
  });
  it("la mémoire de l'appareil : un autre compte n'en hérite pas ; illisible = jamais lu ; aucun nom de compte", () => {
    const sp = speicher(); const offen = { offen: true };
    rechtMerken("Erika Muster|einsatzleiter", new Map([["nord", true]]), sp);
    expect(sp.getItem(MERK_KEY)).not.toMatch(/Erika|einsatzleiter/);
    expect(rechtErinnern("Otto Beispiel|einsatzleiter", offen, sp)).toBe(offen);
    expect([...rechtErinnern("Erika Muster|einsatzleiter", offen, sp).keys()]).toEqual(["nord"]);
    sp.setItem(MERK_KEY, "{kaputt"); expect(rechtErinnern("Erika Muster|einsatzleiter", offen, sp)).toBe(offen);
    expect(rechtErinnern("x", offen, null)).toBe(offen);
  });
});

const K = { a: "00000000-0000-4000-8000-0000000000a1", b: "00000000-0000-4000-8000-0000000000b2", chef: "00000000-0000-4000-8000-0000000000c3" };
const KONTEN = [{ id: K.a, email: "a@bank.test", drole: "einsatzleiter" }, { id: K.b, email: "b@bank.test", drole: "teamleiter" }, { id: K.chef, email: "c@bank.test", drole: "chefin" }];
const start = (o = {}) => ({ konten: KONTEN, rechte: { jeKonto: new Map([[K.b, ["Nord"]]]), immerOffen: new Set([K.chef]) }, namen: { namen: ["Nord", "Süd"], planGelesen: true, buchGelesen: true }, wahl: K.a, ich: null, ...o });
const sammle = (n, aus = []) => { if (Array.isArray(n)) n.forEach((x) => sammle(x, aus)); else if (isValidElement(n)) { aus.push(n); Children.forEach(n.props.children, (c) => sammle(c, aus)); } return aus; };
const baum = (props) => { let b = null; const H = () => { b = BaustellenJeKonto(props); return null; }; renderToStaticMarkup(createElement(H)); return sammle(b); };
const html = (o) => renderToStaticMarkup(createElement(BaustellenJeKonto, { start: start(o) }));
const knopf = (b, a) => b.find((e) => e.props["data-anker"] === a);

describe("③ le geste dans « Alle Rechte »", () => {
  it("onglet présent ; départ : sieht alle Baustellen, enregistrer impossible sans choix ; aucun <select>", () => {
    karte(AN); expect(renderToStaticMarkup(createElement(RechteMatrix, {}))).toContain("rechte.reiter.baustellen");
    const h = html(); expect(h).toContain("Sieht alle Baustellen."); expect(h).not.toMatch(/<select/);
    expect(knopf(baum({ start: start() }), "rechte.baustellen.speichern").props.disabled).toBe(true);
    expect(h).toContain("b@bank.test (1)");
  });
  it("Leitung : aucune case ; propre compte : aucune case ; noms pas lus : « nicht gelesen »", () => {
    expect(html({ wahl: K.chef })).toContain("sieht immer alle Baustellen"); expect(html({ wahl: K.chef })).not.toContain("checkbox");
    expect(html({ ich: K.a })).toContain("Das eigene Konto lässt sich nicht einschränken."); expect(html({ ich: K.a })).not.toContain("checkbox");
    expect(html({ namen: null })).toContain("Baustellen: nicht gelesen.");
  });
  it("lever : la RPC reçoit null", async () => {
    const sb = klient(async (n) => (n === RPC_LESEN ? { data: { konten: [], immer_offen: [] } } : { data: { ok: true } })); const toast = vi.fn();
    await knopf(baum({ start: start({ wahl: K.b }), supabase: sb, toast }), "rechte.baustellen.aufheben").props.onClick();
    expect(sb.rpc.mock.calls[0]).toEqual([RPC_SETZEN, { p_konto: K.b, p_baustellen: null }]);
    expect(toast).toHaveBeenCalledWith("b@bank.test: Sieht alle Baustellen.");
  });
  it("refus du serveur : dit à l'écran, rien d'inventé", async () => {
    const sb = klient(async () => ({ error: { code: "22023", message: "Mindestens eine Baustelle wählen." } })); const toast = vi.fn();
    await knopf(baum({ start: start({ wahl: K.b }), supabase: sb, toast }), "rechte.baustellen.aufheben").props.onClick();
    expect(toast).toHaveBeenCalledWith("Mindestens eine Baustelle wählen.", "err");
    await expect(baustellenRechteLesen(sb)).rejects.toMatchObject({ code: "22023" });
  });
  it("les noms : plan et Stammdaten réunis, sans doublon de casse ; rien de lu → null", async () => {
    const sd = async () => ({ baustellenAdr: { "nord ": "x", West: "y" } });
    expect((await baustellenNamenLaden({ sd, wochen: async () => [echtWoche()] })).namen).toEqual(["Nord", "Ost", "Süd", "West"]);
    const nein = async () => { throw new Error("netz"); };
    expect((await baustellenNamenLaden({ sd, wochen: nein })).planGelesen).toBe(false);
    expect(await baustellenNamenLaden({ sd: nein, wochen: nein })).toBe(null);
  });
});

describe("④ la ville du Planspiel", () => {
  const SICHT = new Map([["nord", true], ["ost", true], ["west", true]]);
  const stadt = () => { const w = echtWoche(); w.blocks[1].addr = "Südweg 1"; w.blocks[1].days[0].kunde = "Kunde Süd"; w.blocks[1].days[0].sid = "s-1"; return w; };
  it("Süd n'apparaît nulle part ; ses postes restent comptés ; l'objet de l'app est intact", () => {
    karte(AN); const w = stadt(); const vor = JSON.stringify(w);
    const q = quellenNachSicht({ leitstand: { weeks: [w], projekte: [{ id: "p1", baustellen: ["Süd"] }, { id: "p2", baustellen: ["Süd", "Nord"] }] },
      netzVerlauf: [{ text: "Baustelle Süd · Mo" }, { text: "Baustelle Nord · Mo" }] }, SICHT);
    expect(JSON.stringify(q)).not.toMatch(/Süd/);
    const b = q.leitstand.weeks[0].blocks[1];
    expect(b.titles[0]).toBe("nicht verfügbar"); expect(b.days[0]).toMatchObject({ uhrzeit: "22:00-06:00", kunde: "", sid: "s-1" });
    expect(b.pers).toBe(w.blocks[1].pers);
    expect(q.leitstand.projekte).toEqual([{ id: "p2", baustellen: ["Nord"] }]);
    expect(JSON.stringify(w)).toBe(vor);
    expect(q.leitstand.weeks[0].blocks[0]).toBe(w.blocks[0]);
  });
  it("relecture : la même semaine rend la même copie ; filtrer deux fois ne change rien", () => {
    karte(AN); const w = stadt();
    const a = quellenNachSicht({ leitstand: { weeks: [w] } }, SICHT).leitstand.weeks[0];
    expect(quellenNachSicht({ leitstand: { weeks: [w] } }, SICHT).leitstand.weeks[0]).toBe(a);
    expect(quellenNachSicht({ leitstand: { weeks: [a] } }, SICHT).leitstand.weeks[0]).toBe(a);
    expect(namenNachSicht(["Nord", "Süd"], SICHT)).toEqual(["Nord"]);
  });
  it("compte libre : le même objet", () => {
    karte(AN); const q = { leitstand: { weeks: [stadt()] } };
    expect(sichtDesKontos(() => ({ profil: "chefin" }))).toBe(null);
    const l = q.leitstand; expect(quellenNachSicht(q, null)).toBe(q); expect(q.leitstand).toBe(l);
  });
});
