// ============================================================
//  M3-P3 (07.12) — « PROFIL-VERTEILUNG (v2) » : la clé, la carte, le dépôt (clé netz:profil_verteilung_1207, serveur 20261207120700).
//  Mini-rendu sans DOM (mod-1111). DONNÉES : la proposition versionnée (profilVerteilungV2.json) ; aucune personne, aucune paie.
//   ① la clé : seul « an » (avec tagesbericht:netz) allume ; Leitung + Steuerung seulement
//   ② la carte : repliée = 0 appel ; « Vorschlag lesen » = 1 lecture ; compteurs, avant → après par Ablauf, « Nicht anwendbar »
//      avec raison ; « Übernehmen » = EXACTEMENT 1 appel (l'état lu) puis 1 relecture ; rien à appliquer : bouton éteint ;
//      « Zurücknehmen » = 1 appel ; lecture illisible : « nicht gelesen »
//   ③ le dépôt : les trois RPC et leurs arguments ; 55000 « ausgeschaltet » et PT409 reconnus
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import ProfilVerteilungKarte from "../components/ProfilVerteilungKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { PROFIL_VERTEILUNG_SCHALTER as K, PROFIL_VERTEILUNG_TEXT as T, profilVerteilungAn, profilVerteilungHier, profilVerteilungZiel,
  profilVerteilungGrund, profilVerteilungRepository, _bancProfilVerteilungClientSetzen } from "../profilVerteilung.js";

const V = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/profilVerteilungV2.json"), "utf8"));
const STAND = "b".repeat(32);
/** La lecture du serveur, telle que netz_profil_verteilung_lesen la rend, sur la proposition versionnée. */
const lesung = ({ zustand = "anwendbar", versionen = [] } = {}) => {
  const elemente = V.ablaeufe.flatMap((a) => [...a.schritte.map((s) => ({ id: `schritt:${a.id}#${s.nr}`, art: "schritt", ablauf_id: a.id, ablauf_name: a.name,
    nr: s.nr, titel: s.titel, vorher: {}, nachher: s.teile ? { teile: s.teile } : { profil: s.profil }, zustand, grund: null })),
  ...(a.neu || []).map((n) => ({ id: `neu:${a.id}#${n.nach_nr + 1}`, art: "neu", ablauf_id: a.id, ablauf_name: a.name, nr: n.nach_nr + 1, titel: n.titel,
    vorher: null, nachher: { profil: n.profil }, zustand, grund: null }))]);
  const z = (w) => elemente.filter((e) => e.zustand === w).length;
  return { an: true, stand: STAND, elemente, nicht_anwendbar: V.nicht_anwendbar, hinweise: V.hinweise, versionen,
    zaehler: { ablaeufe: 53, profil: 213, teile: 29, neu: 1, anwendbar: z("anwendbar"), schon: z("schon"), gesperrt: 0, nicht_anwendbar: 9 } };
};
const KARTE = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
const attr = (r, a, w) => r.finde((k) => k.props && (w === undefined ? k.props[a] !== undefined : k.props[a] === w));
const geste = (r, g) => attr(r, "data-profil-verteilung-geste", g)[0];
const repoMit = (o = {}) => ({
  lesen: vi.fn(async () => (o.lesen === undefined ? lesung() : o.lesen)),
  uebernehmen: vi.fn(async () => o.uebernehmen || { version: 1, angewendet: 243, ablaeufe: 53 }),
  zurueck: vi.fn(async () => o.zurueck || { version: 2, zurueck_auf: 1, zurueckgenommen: 243 }),
});
const rufe = (p) => p.lesen.mock.calls.length + p.uebernehmen.mock.calls.length + p.zurueck.mock.calls.length;
function montiert(repo) {
  const el = createElement(ProfilVerteilungKarte, { repo });
  let r = zeichnen(el);
  return { el, r, neu: async () => { await ruhe(); r = zeichnen(el); await ruhe(); return zeichnen(el); } };
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); _bancProfilVerteilungClientSetzen(null); });

describe("① la clé", () => {
  it("seul « an » allume, avec tagesbericht:netz ; Leitung + Steuerung seulement", () => {
    expect(K).toBe("netz:profil_verteilung_1207");
    for (const w of [undefined, "aus", "AN", "true", "", "1"]) {
      schalterLeserSetzen(() => (w === undefined ? KARTE : { ...KARTE, [K]: w }));
      expect(profilVerteilungAn(), String(w)).toBe(false);
      expect(profilVerteilungHier({ steuerung: true }, "chefin"), String(w)).toBe(false);
    }
    schalterLeserSetzen(() => ({ ...KARTE, "tagesbericht:netz": "aus", [K]: "an" }));
    expect(profilVerteilungAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("Lecteur en panne"); });
    expect(profilVerteilungAn()).toBe(false);
    schalterLeserSetzen(() => ({ ...KARTE, [K]: "an" }));
    expect(profilVerteilungAn()).toBe(true);
    expect(profilVerteilungHier({ steuerung: true }, "chefin")).toBe(true);
    expect(profilVerteilungHier({ steuerung: false }, "chefin")).toBe(false);
    expect(profilVerteilungHier(null, "chefin")).toBe(false);
    for (const d of ["einsatzleiter", "teamleiter", "verwaltung", "lohn", "ma", undefined]) expect(profilVerteilungHier({ steuerung: true }, d), String(d)).toBe(false);
  });
  it("les mots : profil, parties, raison", () => {
    expect(profilVerteilungZiel({ profil: "lnb" })).toBe("LN-Management");
    expect(profilVerteilungZiel({ teile: [{ profil: "verwaltung", titel: "A" }, { profil: "teamleiter", titel: "B" }] })).toBe("Teile: Verwaltung (A) · Teamleiter (B)");
    expect(profilVerteilungZiel({})).toBe("ohne Profil");
    expect(profilVerteilungGrund({ grund: "lohn" })).toContain("was zum Lohn geht, bleibt beim Lohn");
    expect(profilVerteilungGrund({ grund: "lohn", text: "fest" })).toBe("fest");
    expect(profilVerteilungGrund({ grund: "seltsam" })).toBe("Nicht anwendbar.");
  });
});

describe("② la carte", () => {
  it("repliée 0 appel ; lire 1 ; compteurs, Abläufe, nicht anwendbar ; Übernehmen exactement 1 puis relecture", async () => {
    const p = repoMit();
    const m = montiert(p);
    expect(rufe(p)).toBe(0);
    expect(attr(m.r, "data-profil-verteilung", "liste")).toHaveLength(0);
    expect(geste(m.r, "uebernehmen")).toBeUndefined();
    await geste(m.r, "lesen").props.onClick();
    let r = await m.neu();
    expect(p.lesen).toHaveBeenCalledTimes(1);
    expect(r.text(attr(r, "data-profil-verteilung-zahl", "ablaeufe")[0])).toBe("53 Abläufe");
    expect(r.text(attr(r, "data-profil-verteilung-zahl", "anwendbar")[0])).toBe("243 anwendbar");
    expect(attr(r, "data-profil-verteilung-ablauf")).toHaveLength(53);
    expect(attr(r, "data-profil-verteilung-zeile").length).toBe(243 + 9);
    const urlaub = attr(r, "data-profil-verteilung-zeile", "schritt:urlaub_antrag#1")[0];
    expect(r.text(urlaub)).toContain("ohne Profil → Teile: Verwaltung");
    expect(r.text(urlaub)).toContain("Teamleiter");
    const neu = attr(r, "data-profil-verteilung-zeile", "neu:neueinstellung#6")[0];
    expect(r.text(neu)).toContain("Konto in der App einrichten");
    expect(r.text(neu)).toContain("Administrator");
    const lohn = attr(r, "data-profil-verteilung-zeile", "schritt:austritt#7");
    expect(lohn).toHaveLength(1);
    expect(r.text(lohn[0])).toContain("was zum Lohn geht, bleibt beim Lohn");
    expect(r.text(attr(r, "data-profil-verteilung", "hinweise")[0])).toContain("Abhängigkeit");
    expect(r.text(attr(r, "data-profil-verteilung", "hinweise")[0])).toContain("Schutz Lohn → Schutz Geld");
    expect(r.text(attr(r, "data-profil-verteilung-zahl", "profil")[0])).toBe("213 Schritte mit Profil");
    const vor = rufe(p);
    await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.uebernehmen).toHaveBeenCalledTimes(1);
    expect(p.uebernehmen.mock.calls[0][0]).toEqual({ stand: STAND });
    expect(p.lesen).toHaveBeenCalledTimes(2);
    expect(rufe(p)).toBe(vor + 2);
    expect(r.text(attr(r, "data-profil-verteilung-meldung")[0])).toContain("Übernommen (Version 1): 243 Schritte in 53 Abläufen.");
    expect(p.zurueck).not.toHaveBeenCalled();
  });
  it("tout « schon » : Übernehmen éteint ; Zurücknehmen = 1 appel sur la version reprenable ; illisible : nicht gelesen", async () => {
    const p = repoMit({ lesen: lesung({ zustand: "schon", versionen: [{ version: 1, art: "anwenden", anzahl: 243, ablaeufe: 53, geaendert_am: "2026-12-07T10:00:00Z",
      von_ich: true, gilt: true, zurueck_auf: null, zuruecknehmbar: true }] }) });
    const m = montiert(p);
    await geste(m.r, "lesen").props.onClick();
    let r = await m.neu();
    expect(geste(r, "uebernehmen").props.disabled).toBe(true);
    expect(attr(r, "data-profil-verteilung-version", 1)[0].props["data-gilt"]).toBe("ja");
    await geste(r, "zurueck").props.onClick(); r = await m.neu();
    expect(p.zurueck).toHaveBeenCalledTimes(1);
    expect(p.zurueck.mock.calls[0][0]).toEqual({ version: 1 });
    expect(p.uebernehmen).not.toHaveBeenCalled();
    expect(r.text(attr(r, "data-profil-verteilung-meldung")[0])).toBe(T.zurueckgenommen);
    abbauen();
    const p2 = repoMit({ lesen: { fehler: "Der Vorschlag konnte nicht geladen werden.", code: "42501" } });
    const m2 = montiert(p2);
    await geste(m2.r, "lesen").props.onClick();
    r = await m2.neu();
    expect(attr(r, "data-profil-verteilung-nicht-gelesen")).toHaveLength(1);
    expect(geste(r, "uebernehmen")).toBeUndefined();
  });
  it("erreur d'écriture : message, aucune relecture", async () => {
    const p = repoMit({ uebernehmen: { fehler: T.konflikt, code: "PT409" } });
    const m = montiert(p);
    await geste(m.r, "lesen").props.onClick();
    let r = await m.neu();
    await geste(r, "uebernehmen").props.onClick(); r = await m.neu();
    expect(p.lesen).toHaveBeenCalledTimes(1);
    expect(r.text(attr(r, "data-profil-verteilung-meldung")[0])).toBe(T.konflikt);
  });
});

describe("③ le dépôt", () => {
  it("les trois RPC, leurs arguments ; 55000 et PT409 reconnus", async () => {
    const rpc = vi.fn(async (name) => ({ data: { name }, error: null }));
    _bancProfilVerteilungClientSetzen({ rpc });
    expect(await profilVerteilungRepository.lesen()).toEqual({ name: "netz_profil_verteilung_lesen" });
    await profilVerteilungRepository.uebernehmen({ stand: STAND });
    await profilVerteilungRepository.zurueck({ version: 3 });
    expect(rpc.mock.calls).toEqual([["netz_profil_verteilung_lesen", {}], ["netz_profil_verteilung_uebernehmen", { p_stand: STAND }], ["netz_profil_verteilung_zurueck", { p_version: 3 }]]);
    _bancProfilVerteilungClientSetzen({ rpc: async () => ({ data: null, error: { code: "55000", message: "Die Profil-Verteilung ist ausgeschaltet (netz:profil_verteilung_1207)" } }) });
    expect(await profilVerteilungRepository.lesen()).toMatchObject({ fehler: T.server_aus, serverAus: true });
    _bancProfilVerteilungClientSetzen({ rpc: async () => ({ data: null, error: { code: "PT409", message: "Inzwischen geändert" } }) });
    expect(await profilVerteilungRepository.uebernehmen({ stand: STAND })).toMatchObject({ fehler: T.konflikt, konflikt: true });
  });
});
