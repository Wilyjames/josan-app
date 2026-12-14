// ============================================================
//  HF-TEXTE · Abläufe neu (14.12.2026) — clé zwilling:ablaeufe_neu_1214.
//   ① la clé : AUS par défaut ; seul « an » allume ; illisible : éteinte ; (a)(b) seulement si Regler › Erweitert est atteignable
//   ② le regroupement par nature : propositions par source, gestes du moteur par action, Lohn à part ; une carte seule reste seule
//   ③ « Alle bestätigen » = « Ja » ligne par ligne (mêmes RPC, mêmes arguments, une à la fois, arrêt au premier refus) ; Lohn : jamais en bloc
//   ④ le Cockpit AN : Steuern et Stufen → deux liens ; Expertenansicht et Lohn restent ; « Was ist das hier? » sans « Testbetrieb » ;
//      la carte « n × … », la confirmation, puis exactement les RPC de « Ja »
//   ⑤ AUS (et AN sans accès à Erweitert) : Steuern et Stufen d'hier, aucune carte par nature, aucun lien
//   ⑥ les renvois : « ablauf » à l'ouverture et sur l'événement ; SIM_NETZ ; l'onglet du Regler (Übersicht / Selbstständigkeit)
//   ⑦ le nom de l'onglet ; aucune ligne ajoutée à NetzCockpit / TagesberichteTeam ; ni select, ni date, ni px (sauf 1px), ni #000
//  Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES, aucun nom de personne, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import NetzCockpit from "../../../tagesbericht/components/NetzCockpit.jsx";
import { _bancNetzClientSetzen } from "../../../tagesbericht/netzVorschlaege.js";
import { M, F, LAUFEND, LEITUNG, VERSIONEN, ECHT, JETZT } from "../../../tagesbericht/__tests__/_netz-cockpit-daten.js";
import { zielSetzen, zielNehmen } from "../../../suche/ziel.js";
import { simAbsichtNehmen } from "../../q6/simAbsicht.js";
import { useNetzReiter } from "../../q6/netzReiter.js";
import { ABLAEUFE_NEU_SCHALTER, ablaeufeNeuAn, ablaeufeNeuHier, naturVon, nachNatur, naturAlleTun, ablaufReiterNeu, ablaufZielNehmen,
  ablaufSimSetzen, zumRegler, ABLAEUFE_TEXT } from "../schalter.js";

const BASIS = ["tagesbericht:modul", "tagesbericht:ablauf", "tagesbericht:netz", "netz:cockpit_1202", "zwilling:steuerung_1201", "netz:steuerung_1201"];
const REGLER = ["zwilling:regler_1213", "zwilling:regler_eine_seite_1213", "zwilling:eine_seite_rueckbau_1213"];
const setzen = (liste, extra = {}) => {
  const m = { ...Object.fromEntries(liste.map((k) => [k, "an"])), ...extra };
  _readFromFuerBank(m); schalterLeserSetzen(() => m);
};

// Propositions inventées : 3 « Tankbeleg-Mahnungen », 1 « fz_protokoll » (seule) ; gestes du moteur : 2 « erinnern », 1 « weitergeben »
const vor = (n, quelle, tun = "melden") => ({ id: `0000000${n}-0000-4000-8000-00000000000${n}`, tun, ablauf_id: "urlaubsantrag", nr: 1, anlass: `a:${n}`,
  quelle, draht_id: null, stufe: 1, erstellt_am: "2026-12-02T08:00:00Z" });
const VOR = [vor(1, "glocke:tankbeleg_mahnung"), vor(2, "glocke:tankbeleg_mahnung"), vor(3, "glocke:fz_protokoll"), vor(4, "glocke:tankbeleg_mahnung")];
const MOT = { ...LEITUNG, offen: [
  { ...LEITUNG.offen[0], ref: "pt_aaaaaaaaaaa1" }, { ...LEITUNG.offen[0], ref: "pt_aaaaaaaaaaa2", nr: 1 }, { ...LEITUNG.offen[1], ref: "pt_bbbbbbbbbbb1" }] };

function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name]; return { data: typeof a === "function" ? a(args) : a === undefined ? {} : a, error: null }; } };
}
const LESEN = { tagesbericht_netz_vorschlaege_lesen: VOR, netz_leitung_lesen: MOT, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN };
const ANB = { netz: true, leitung: true, steuerung: true, echt: true };
const ICH = { name: "Leitung", drole: "chefin" };
const attr = (r, a, w) => r.finde((k) => k.props && k.props[a] === w);
const hat = (r, a) => r.finde((k) => k.props && k.props[a] !== undefined);

const speicher = new Map(); const sitzung = new Map(); let horcher = [];
beforeEach(() => {
  zuruecksetzen(); speicher.clear(); sitzung.clear(); horcher = [];
  globalThis.window = { addEventListener: (n, f) => horcher.push([n, f]), removeEventListener: (n, f) => { horcher = horcher.filter((h) => !(h[0] === n && h[1] === f)); },
    dispatchEvent: (e) => { horcher.filter((h) => h[0] === e.type).forEach((h) => h[1](e)); return true; },
    localStorage: { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => { speicher.set(k, String(v)); } } };
  globalThis.sessionStorage = { getItem: (k) => (sitzung.has(k) ? sitzung.get(k) : null), setItem: (k, v) => sitzung.set(k, String(v)), removeItem: (k) => sitzung.delete(k) };
  zielNehmen(["tagesberichte_team", "zwilling_regler"]);
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); _readFromFuerBank({}); delete globalThis.window; delete globalThis.sessionStorage; });

async function cockpit(c) {
  _bancNetzClientSetzen(c);
  const el = createElement(NetzCockpit, { modelle: M, funktionen: F, laufend: LAUFEND, an: ANB, gesten: { starten: vi.fn(async () => ({ kette: { id: "k" } })) }, onNeuLaden: vi.fn(async () => {}), ich: ICH, jetzt: JETZT });
  let r = zeichnen(el); await ruhe(); r = zeichnen(el);
  return { el, get r() { return r; }, neu: () => { r = zeichnen(el); return r; } };
}

describe("① la clé", () => {
  it("AUS par défaut ; seul « an » allume ; illisible : éteinte", () => {
    setzen([...BASIS, ...REGLER]);
    expect(ablaeufeNeuAn()).toBe(false);
    for (const v of ["aus", "AN", "ein", true, 1]) { setzen([...BASIS, ...REGLER], { [ABLAEUFE_NEU_SCHALTER]: v }); expect(ablaeufeNeuAn(), String(v)).toBe(false); }
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); _readFromFuerBank({});
    expect(ablaeufeNeuAn()).toBe(false);
    setzen([...BASIS, ...REGLER, ABLAEUFE_NEU_SCHALTER]);
    expect(ablaeufeNeuAn()).toBe(true);
    expect(fs.readFileSync("docs/schalter/zwilling-ablaeufe-neu-1214.md", "utf8")).toContain(ABLAEUFE_NEU_SCHALTER);
  });
  it("(a)(b) seulement si Regler › Erweitert est atteignable pour CE profil", () => {
    setzen([...BASIS, ...REGLER, ABLAEUFE_NEU_SCHALTER]);
    expect(ablaeufeNeuHier("chefin")).toBe(true);
    expect(ablaeufeNeuHier("mitarbeiter")).toBe(false);
    for (const ohne of REGLER) { setzen([...BASIS, ...REGLER.filter((k) => k !== ohne), ABLAEUFE_NEU_SCHALTER]); expect(ablaeufeNeuHier("chefin"), ohne).toBe(false); }
  });
});

describe("② le regroupement par nature", () => {
  const v = (quelle, ablauf = "Urlaubsantrag", extra = {}) => ({ key: `v:${quelle}:${Math.random()}`, quelle: "vorschlag", roh: { quelle, tun: "melden", ablauf_id: "x" }, ablauf, ic: "✔️", satz: "S", ...extra });
  const m = (ic, stufe = "fragt") => ({ key: `m:${Math.random()}`, quelle: "motor", ref: "pt_x", ic, satz: "S", stufe });
  it("propositions par source, gestes du moteur par action, Lohn à part ; une nature d'une carte reste une carte", () => {
    const a = v("glocke:tankbeleg_mahnung"), b = v("glocke:tankbeleg_mahnung"), seul = v("glocke:fz_protokoll"), e1 = m("🔔"), e2 = m("🔔"), l1 = m("🔔", "lohn"), l2 = m("🔔", "lohn"), w = m("➡️");
    const raus = nachNatur([a, seul, e1, b, l1, w, e2, l2]);
    expect(raus).toHaveLength(5);
    expect(raus[0].natur).toBe(true); expect(raus[0].karten).toEqual([a, b]); expect(raus[0].titel).toBe("Tankbeleg-Mahnungen");
    expect(raus[1]).toBe(seul);
    expect(raus[2].karten).toEqual([e1, e2]); expect(raus[2].titel).toBe("Erinnerungen"); expect(raus[2].lohn).toBe(false);
    expect(raus[3].karten).toEqual([l1, l2]); expect(raus[3].lohn).toBe(true);
    expect(raus[4]).toBe(w);
    expect(naturVon(v("glocke:neu_unbekannt", "Krankmeldung")).titel).toBe("Vorschläge zu „Krankmeldung“");
    expect(nachNatur(null)).toEqual([]);
  });
});

describe("③ « Alle bestätigen » = « Ja » ligne par ligne", () => {
  it("annehmen pour une proposition, entscheiden(ref, ja) pour le moteur ; une à la fois ; arrêt au premier refus", async () => {
    const annehmen = vi.fn(async () => ({ ok: true }));
    const leitungRepo = { entscheiden: vi.fn(async () => ({ ok: true })) };
    const weg = vi.fn();
    const g = { natur: true, karten: [{ key: "a", quelle: "vorschlag", roh: { id: "v1" } }, { key: "b", quelle: "motor", ref: "pt_1" }] };
    expect(await naturAlleTun(g, { annehmen, annehmenArgs: { modelle: M }, leitungRepo, weg })).toEqual({ alle: 2 });
    expect(annehmen).toHaveBeenCalledWith({ vorschlag: { id: "v1" }, modelle: M });
    expect(leitungRepo.entscheiden).toHaveBeenCalledWith({ ref: "pt_1", wahl: "ja" });
    expect(weg.mock.calls).toEqual([["a"], ["b"]]);
    const nein = vi.fn(async () => ({ refus: { text: "x" } }));
    const r = await naturAlleTun({ karten: [g.karten[0], g.karten[0]] }, { annehmen: nein, leitungRepo });
    expect(nein).toHaveBeenCalledTimes(1); expect(r.fehlerText).toBe("0 von 2 bestätigt. Der Rest bleibt offen – bitte erneut versuchen.");
  });
  it("Lohn : jamais en bloc, aucun appel", async () => {
    const annehmen = vi.fn(); const leitungRepo = { entscheiden: vi.fn() };
    expect((await naturAlleTun({ lohn: true, karten: [{ key: "x", quelle: "motor", ref: "pt_1" }] }, { annehmen, leitungRepo })).fehler).toBe("lohn");
    expect(leitungRepo.entscheiden).not.toHaveBeenCalled();
  });
});

describe("④ le Cockpit AN", () => {
  it("Steuern et Stufen → deux liens ; Expertenansicht et Lohn restent ; « Was ist das hier? » sans Testbetrieb", async () => {
    setzen([...BASIS, ...REGLER, ABLAEUFE_NEU_SCHALTER]);
    const { r } = await cockpit(client(LESEN));
    expect(attr(r, "data-cockpit", "steuerung")).toHaveLength(0);
    expect(attr(r, "data-cockpit", "stufen")).toHaveLength(0);
    expect(attr(r, "data-cockpit", "regler-links")).toHaveLength(1);
    expect(attr(r, "data-geste", "zum-regler-erweitert")).toHaveLength(1);
    expect(attr(r, "data-geste", "zum-regler-selbst")).toHaveLength(1);
    expect(attr(r, "data-cockpit-steuer", "experten")).toHaveLength(1);
    expect(hat(r, "data-cockpit-lohn")).toHaveLength(1);
    expect(r.allesText()).toContain(ABLAEUFE_TEXT.was);
    expect(r.allesText()).not.toMatch(/Testbetrieb/);
  });
  it("la carte « n × … » ; « Alle bestätigen » confirme d'abord, puis exactement les RPC de « Ja »", async () => {
    setzen([...BASIS, ...REGLER, ABLAEUFE_NEU_SCHALTER]);
    const c = client({ ...LESEN, tagesbericht_netz_vorschlag_entscheiden: (a) => ({ id: a.p_id, stand: a.p_stand }), netz_leitung_entscheiden: { ok: true } });
    const k = await cockpit(c);
    const nat = hat(k.r, "data-cockpit-natur");
    expect(nat.map((x) => x.props["data-cockpit-natur"]).sort()).toEqual([2, 3]);
    expect(k.r.allesText()).toContain("3 × Tankbeleg-Mahnungen");
    expect(k.r.allesText()).toContain("2 × Erinnerungen");
    // la proposition seule (fz_protokoll) et le geste seul (weitergeben) restent des cartes d'hier
    expect(attr(k.r, "data-cockpit-karte", "warten").length).toBe(4);
    c.rufe.length = 0;
    const karte = attr(k.r, "data-cockpit-natur", 3)[0];
    const innen = new Set(); const sammeln = (x) => { innen.add(x); (x.kinder || []).forEach(sammeln); }; sammeln(karte);
    k.r.finde((x) => innen.has(x) && x.props && x.props["data-geste"] === "natur-alle")[0].props.onClick(); k.neu();
    expect(c.rufe.filter(([n]) => /entscheiden/.test(n))).toEqual([]);   // rien avant la confirmation
    const ok = k.r.finde((x) => x.tag === "button" && JSON.stringify(x.kinder || []).includes(ABLAEUFE_TEXT.frage_ok));
    expect(ok).toHaveLength(1);
    ok[0].props.onClick(); await ruhe(); await ruhe(); k.neu();
    const ids = VOR.filter((x) => x.quelle === "glocke:tankbeleg_mahnung").map((x) => x.id);
    expect(c.rufe.filter(([n]) => /entscheiden/.test(n))).toEqual(ids.map((id) => ["tagesbericht_netz_vorschlag_entscheiden", { p_id: id, p_stand: "angenommen" }]));
  });
});

describe("⑤ AUS, et AN sans Erweitert : l'écran d'hier", () => {
  for (const [titel, liste] of [["clé absente", [...BASIS, ...REGLER]], ["AN sans page unique", [...BASIS, "zwilling:regler_1213", ABLAEUFE_NEU_SCHALTER]]]) {
    it(titel, async () => {
      setzen(liste);
      const { r } = await cockpit(client(LESEN));
      expect(attr(r, "data-cockpit", "steuerung")).toHaveLength(1);
      expect(attr(r, "data-cockpit", "stufen")).toHaveLength(1);
      expect(attr(r, "data-cockpit", "regler-links")).toHaveLength(0);
      expect(hat(r, "data-cockpit-natur")).toHaveLength(0);
      expect(r.allesText()).not.toContain(ABLAEUFE_TEXT.was);
    });
  }
});

describe("⑥ les renvois", () => {
  it("« ablauf » : lu à l'ouverture (clé AN seulement), une fois", () => {
    setzen(BASIS);
    zielSetzen("tagesberichte_team", "ablauf");
    expect(ablaufZielNehmen("cockpit")).toBe("cockpit");
    setzen([...BASIS, ABLAEUFE_NEU_SCHALTER]);
    zielSetzen("tagesberichte_team", "ablauf");
    expect(ablaufZielNehmen("cockpit")).toBe("ablauf");
    expect(ablaufZielNehmen("cockpit")).toBe("cockpit");
    zielSetzen("tagesberichte_team", "anderes");
    expect(ablaufZielNehmen("cockpit")).toBe("cockpit");
  });
  it("useNetzReiter : l'onglet « ablauf » à l'ouverture et sur l'événement ; AUS : aucun écouteur de plus", async () => {
    setzen(BASIS);
    const Sonde = ({ start }) => { const [r] = useNetzReiter(start); return createElement("i", null, r); };
    zielSetzen("tagesberichte_team", "ablauf");
    let r = zeichnen(createElement(Sonde, { start: "cockpit" })); await ruhe();
    expect(r.allesText()).toBe("cockpit");
    expect(horcher.filter(([n]) => n === "josan:modul-suchziel" || n === "popstate")).toEqual([]);
    abbauen(); zuruecksetzen();
    setzen([...BASIS, ABLAEUFE_NEU_SCHALTER]);
    zielSetzen("tagesberichte_team", "ablauf");
    const el = createElement(Sonde, { start: "cockpit" });
    r = zeichnen(el); await ruhe(); r = zeichnen(el);
    expect(r.allesText()).toBe("ablauf");
    abbauen(); zuruecksetzen();
    const el2 = createElement(Sonde, { start: "cockpit" });
    r = zeichnen(el2); await ruhe(); r = zeichnen(el2);
    expect(r.allesText()).toBe("cockpit");
    expect(ablaufSimSetzen({ view: "tagesberichte_team", text: "x" })).toBe(true);
    await ruhe(); r = zeichnen(el2);
    expect(r.allesText()).toBe("ablauf");
  });
  it("SIM_NETZ : seulement la vue du Netz, seulement AN", () => {
    setzen(BASIS);
    expect(ablaufSimSetzen({ view: "tagesberichte_team" })).toBe(false);
    setzen([...BASIS, ABLAEUFE_NEU_SCHALTER]);
    expect(ablaufSimSetzen({ view: "zwilling_regler", tab: "szenarien" })).toBe(false);
    expect(fs.readFileSync("src/modules/zwillingRegler/etape5/ZwillingModulBand.jsx", "utf8")).toContain("simAbsichtSetzen(s.simulator); ablaufSimSetzen(s.simulator); if (typeof go");
  });
  it("les liens : l'onglet du Regler (Übersicht / Selbstständigkeit), lu une fois ; AUS : {}", () => {
    setzen(BASIS);
    sitzung.set("zwilling:sim_absicht", "autonomie");
    expect(simAbsichtNehmen()).toEqual({});
    setzen([...BASIS, ABLAEUFE_NEU_SCHALTER]);
    zumRegler("autonomie");
    expect(simAbsichtNehmen()).toEqual({ tabStart: "autonomie" });
    expect(simAbsichtNehmen()).toEqual({});
    zumRegler("irgendwas");
    expect(simAbsichtNehmen()).toEqual({ tabStart: "uebersicht" });
    sitzung.set("zwilling:sim_absicht", "szenarien");   // « szenarien » reste à la clé Q6 seule
    expect(simAbsichtNehmen()).toEqual({});
  });
});

describe("⑦ le nom de l'onglet ; les fichiers d'hier", () => {
  it("AN : « Entscheidungen & Abläufe » ; AUS : le même objet", () => {
    const R = Object.freeze({ key: "ablauf", label: "Abläufe" }); const B = Object.freeze({ id: "ablauf", titel: "Abläufe", unter: "u" });
    setzen(BASIS);
    expect(ablaufReiterNeu(R)).toBe(R); expect(ablaufReiterNeu(B)).toBe(B);
    setzen([...BASIS, ABLAEUFE_NEU_SCHALTER]);
    expect(ablaufReiterNeu(R)).toEqual({ key: "ablauf", label: "Entscheidungen & Abläufe" });
    expect(ablaufReiterNeu(B).titel).toBe("Entscheidungen & Abläufe");
  });
  it("aucune ligne ajoutée ; les gardes d'hier complétées sur leur propre ligne", () => {
    const C = fs.readFileSync("src/modules/tagesbericht/components/NetzCockpit.jsx", "utf8").split("\n");
    const T = fs.readFileSync("src/modules/tagesbericht/components/TagesberichteTeam.jsx", "utf8").split("\n");
    expect(C).toHaveLength(717);
    expect(C.find((l) => l.includes('data-cockpit="steuerung"'))).toMatch(/^\s*\{ablaeufeNeuHier\(ich && ich\.drole\) \? <ReglerLinks .* : <div style=\{\{ \.\.\.S\.karte \}\} data-cockpit="steuerung">$/);
    expect(C.find((l) => l.includes('data-cockpit="stufen"'))).toBe('      {ablaeufeNeuHier(ich && ich.drole) ? null : <div style={S.karte} data-cockpit="stufen">');
    expect(T.find((l) => l.includes("useNetzReiter(start)"))).toMatch(/^\s*const \[gewaehlt, setReiter\] = useNetzReiter\(start\);/);
    expect(T.findIndex((l) => l.includes("mitAblauf(reiterListe0, ablaufReiterNeu(ABLAUF_REITER))"))).toBe(308);
  });
  it("ni select, ni champ date, ni px (sauf 1px), ni #000 dans les fichiers neufs", () => {
    for (const f of ["src/modules/zwillingRegler/ablaeufeNeu/AblaeufeNeu.jsx", "src/modules/zwillingRegler/ablaeufeNeu/schalter.js"]) {
      const q = fs.readFileSync(f, "utf8");
      expect(q, f).not.toMatch(/<select|type="date"|type="time"|#000\b/);
      expect((q.match(/\d+px/g) || []).filter((x) => x !== "1px"), f).toEqual([]);
    }
  });
});
