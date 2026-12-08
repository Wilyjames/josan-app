// ============================================================
//  M3 (08.12) — « Wartet auf dein Ja » : la même carte dix fois (capture de la propriétaire). Banc de RENDU de la carte
//  (mini-rendu sans DOM, mod-1111) ; clé client netz:vorschlag_eindeutig_1208 (AUS ; seul « an » allume). DONNÉES INVENTÉES.
//   ① la clé ; AUS : l'écran d'hier À L'OCTET (empreinte md5 prise sur de68a37eea), aucune lecture de state:fuhrpark ;
//   ② AN : la carte dit Kennzeichen · Übernahme/Rückgabe · jour (Berlin) · nom (seulement avec la vue fzprotokoll) ;
//   ③ AN : n cartes du même Ablauf et de la même étape → « n × … », liste repliable, « Alle vermerken » = n « Ja »
//      (une décision par proposition, la même porte), arrêt au premier refus ; un Ja d'une ligne ne touche que la sienne ;
//   ④ les fonctions pures (id du protocole, Glocke jumelle, Widerruf écarté, regroupement stable).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import crypto from "node:crypto";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
const lesenSpy = vi.hoisted(() => ({ n: 0 }));
vi.mock("../vorschlagEindeutig.js", async (orig) => {
  const o = await orig();
  return { ...o, fuhrparkLesen: async () => { lesenSpy.n += 1; return o.fuhrparkLesen(async () => (await import("./_vorschlag-eindeutig-daten.js")).FUHRPARK); } };
});
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzCockpit from "../components/NetzCockpit.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _bancNetzClientSetzen } from "../netzVorschlaege.js";
import { VORSCHLAG_EINDEUTIG_SCHALTER, vorschlagEindeutigAn, fzProtokollId, kontextText, protokollIndex, wartenGruppieren, nameErlaubt,
  brauchtFuhrpark, alleText } from "../vorschlagEindeutig.js";
import { FZ_PROTOKOLL_ART } from "../../../lib/zwilling/drahtVorschlaege.js";
import { DRAHT_VORSCHLAEGE } from "../../../lib/zwilling/drahtVorschlaege.js";
import { FUHRPARK, M, F, VORSCHLAEGE, LEITUNG, ECHT, VERSIONEN, JETZT, P } from "./_vorschlag-eindeutig-daten.js";

const AN = { netz: true, leitung: true, steuerung: true, echt: true };
const START = { vorschlaege: VORSCHLAEGE, leitung: LEITUNG, echt: ECHT, versionen: VERSIONEN };
const CHEFIN = { name: "Leitung", drole: "chefin" };
function client(antworten = {}) {
  const rufe = [];
  return { rufe, rpc: async (name, args) => { rufe.push([name, args]); const a = antworten[name];
    if (typeof a === "function") { const r = a(args); return r && r.error ? { data: null, error: r.error } : { data: r, error: null }; }
    return { data: a === undefined ? {} : a, error: null }; } };
}
const karten = (r) => r.finde((k) => k.props["data-cockpit-karte"] === "warten");
const text = (r, k) => r.text(k);
const inKarte = (r, karte, f) => { const in_ = new Set(); const s = (k) => { in_.add(k); (k.kinder || []).forEach(s); }; s(karte); return r.finde((k) => in_.has(k) && f(k)); };
// l'arbre rendu, sans fonctions, pour l'empreinte de l'écran AUS
const baum = (k) => (k.text != null ? k.text : { t: k.tag, p: Object.fromEntries(Object.entries(k.props || {}).filter(([n, w]) => n !== "children" && typeof w !== "function")),
  k: (k.kinder || []).map(baum) });
const md5 = (x) => crypto.createHash("md5").update(JSON.stringify(x)).digest("hex");

beforeEach(() => {
  zuruecksetzen(); lesenSpy.n = 0;
  globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } };
});
afterEach(() => { abbauen(); _bancNetzClientSetzen(null); schalterLeserSetzen(null); delete globalThis.window; });

describe("① la clé netz:vorschlag_eindeutig_1208 — AUS = l'écran d'hier", () => {
  it("seul « an » allume", () => {
    expect(VORSCHLAG_EINDEUTIG_SCHALTER).toBe("netz:vorschlag_eindeutig_1208");
    for (const [w, soll] of [["an", true], ["ein", false], ["aus", false], [true, false], [undefined, false]]) {
      schalterLeserSetzen(() => (w === undefined ? {} : { [VORSCHLAG_EINDEUTIG_SCHALTER]: w }));
      expect(vorschlagEindeutigAn()).toBe(soll);
    }
  });
  it("AUS : 7 cartes, « Anlass: Fahrzeug » sans plus, aucun « × », aucun contexte ; DOM à l'octet de de68a37eea", () => {
    schalterLeserSetzen(() => ({}));
    const r = zeichnen(createElement(NetzCockpit, { an: AN, modelle: M, funktionen: F, ich: CHEFIN, jetzt: JETZT, start: { ...START, fuhrpark: FUHRPARK } }));
    expect(karten(r)).toHaveLength(7);
    const t = r.allesText();
    expect(t).not.toContain("×"); expect(t).not.toContain("B-JS"); expect(t).not.toContain("Alle vermerken");
    expect(r.finde((k) => "data-cockpit-kontext" in k.props)).toHaveLength(0);
    expect(md5(baum(r.anker("tagesbericht.netz.cockpit")[0]))).toBe("67dee863d5346c0fe1470b8ae0b21bd0");
  });
  it("AUS : la lecture groupée ne lit PAS state:fuhrpark (même avec des protocoles dans les propositions)", async () => {
    schalterLeserSetzen(() => ({}));
    _bancNetzClientSetzen(client({ tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE, netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN }));
    const el = createElement(NetzCockpit, { an: AN, modelle: M, funktionen: F, ich: CHEFIN, jetzt: JETZT });
    zeichnen(el); await ruhe(); zeichnen(el); await ruhe();
    expect(lesenSpy.n).toBe(0);
  });
});

describe("② AN — la carte dit de quel protocole elle parle", () => {
  it("lecture : state:fuhrpark lu UNE fois après la lecture groupée ; Kennzeichen · type · jour · nom (vue fzprotokoll)", async () => {
    schalterLeserSetzen(() => ({ [VORSCHLAG_EINDEUTIG_SCHALTER]: "an" }));
    _bancNetzClientSetzen(client({ tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE.slice(1, 2), netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN }));
    const el = createElement(NetzCockpit, { an: AN, modelle: M, funktionen: F, ich: CHEFIN, jetzt: JETZT });
    zeichnen(el); await ruhe(); zeichnen(el); await ruhe(); const r = zeichnen(el);
    expect(lesenSpy.n).toBe(1);
    const k = karten(r);
    expect(k).toHaveLength(1);
    expect(text(r, k[0])).toContain("„Fahrzeugrückgabe prüfen (Protokoll, km, Schäden, Fotos)“ als erledigt vermerken");
    expect(text(r, inKarte(r, k[0], (x) => "data-cockpit-kontext" in x.props)[0])).toBe("B-JS 202 · Rückgabe · 06.12.2026 · Muster B");
  });
  it("sans la vue fzprotokoll (Teamleiter) : le contexte SANS nom ; sans proposition de protocole : aucune lecture", async () => {
    schalterLeserSetzen(() => ({ [VORSCHLAG_EINDEUTIG_SCHALTER]: "an" }));
    expect(nameErlaubt("teamleiter")).toBe(false); expect(nameErlaubt("chefin")).toBe(true); expect(nameErlaubt("")).toBe(false);
    let r = zeichnen(createElement(NetzCockpit, { an: AN, modelle: M, funktionen: F, ich: { name: "TL", drole: "teamleiter" }, jetzt: JETZT,
      start: { ...START, vorschlaege: VORSCHLAEGE.slice(1, 2), fuhrpark: FUHRPARK } }));
    expect(text(r, r.finde((x) => "data-cockpit-kontext" in x.props)[0])).toBe("B-JS 202 · Rückgabe · 06.12.2026");
    expect(r.allesText()).not.toContain("Muster");
    abbauen();
    _bancNetzClientSetzen(client({ tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE.slice(3), netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN }));
    const el = createElement(NetzCockpit, { an: AN, modelle: M, funktionen: F, ich: CHEFIN, jetzt: JETZT });
    zeichnen(el); await ruhe(); zeichnen(el); await ruhe();
    expect(lesenSpy.n).toBe(0);
  });
  it("le jour est celui de Berlin, `zeitpunkt` (heure déclarée) avant `ts` ; protocole introuvable : pas de ligne", () => {
    const ix = protokollIndex(FUHRPARK, { mitName: false });
    expect(kontextText(VORSCHLAEGE[0], ix)).toBe("B-JS 101 · Übernahme · 07.12.2026");
    expect(kontextText(VORSCHLAEGE[2], ix)).toBe("B-JS 303 · Übernahme · 05.12.2026");   // zeitpunkt 05.12 (ts : 08.12 à Berlin)
    expect(kontextText({ ...VORSCHLAEGE[0], anlass: "fz_protokoll:fz-protokoll:unbekannt" }, ix)).toBe("");
    expect(kontextText(VORSCHLAEGE[3], ix)).toBe("");
  });
});

describe("③ AN — regroupement et « Alle vermerken »", () => {
  const zeichneAn = (extra = {}) => {
    schalterLeserSetzen(() => ({ [VORSCHLAG_EINDEUTIG_SCHALTER]: "an" }));
    const el = createElement(NetzCockpit, { an: AN, modelle: M, funktionen: F, ich: CHEFIN, jetzt: JETZT, start: { ...START, fuhrpark: FUHRPARK }, ...extra });
    return { el, r: zeichnen(el) };
  };
  it("2 Übernahmen → « 2 × … », 3 Tankbelege → « 3 × … » ; Rückgabe et départ restent seuls ; la liste dit chaque protocole", () => {
    const { r } = zeichneAn();
    const k = karten(r);
    expect(k).toHaveLength(4);
    expect(k.map((x) => x.props["data-cockpit-gruppe"] || 1)).toEqual([2, 1, 3, 1]);
    expect(text(r, k[0])).toContain("2 × „Fahrzeugübernahme prüfen (Protokoll, km, Tank, Fotos, Vorschäden)“ als erledigt vermerken");
    expect(text(r, k[2])).toContain("3 × „Tankbeleg prüfen“ als erledigt vermerken");
    const zeilen = inKarte(r, k[0], (x) => "data-cockpit-gruppe-zeile" in x.props).map((x) => text(r, x));
    expect(zeilen[0]).toContain("1. B-JS 101 · Übernahme · 07.12.2026 · Muster A");
    expect(zeilen[1]).toContain("2. B-JS 303 · Übernahme · 05.12.2026 · Muster C");
    expect(inKarte(r, k[0], (x) => x.tag === "details")).toHaveLength(1);
    expect(inKarte(r, k[0], (x) => x.tag === "button" && x.props["data-cockpit-geste"] === "alle")).toHaveLength(1);
    // la zahl « Wartet auf dich » compte toujours les propositions
    expect(r.allesText()).toContain("Wartet auf dich (7)");
  });
  it("« Alle vermerken » : UNE décision « angenommen » par proposition (la porte de « Ja »), puis le message ; les cartes partent", async () => {
    const c = client({ tagesbericht_netz_vorschlag_entscheiden: { ok: true }, tagesbericht_netz_vorschlaege_lesen: [VORSCHLAEGE[1], VORSCHLAEGE[6]],
      netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN });
    _bancNetzClientSetzen(c);
    const { el, r } = zeichneAn();
    const tank = karten(r)[2];
    inKarte(r, tank, (x) => x.tag === "button" && x.props["data-cockpit-geste"] === "alle")[0].props.onClick();
    await ruhe(10); const r2 = zeichnen(el);
    const ents = c.rufe.filter(([n]) => n === "tagesbericht_netz_vorschlag_entscheiden").map(([, a]) => a);
    expect(ents).toEqual([3, 4, 5].map((i) => ({ p_id: VORSCHLAEGE[i].id, p_stand: "angenommen" })));
    expect(r2.allesText()).toContain("3 Vorschläge vermerkt.");
    expect(r2.allesText()).not.toContain("Tankbeleg prüfen");
  });
  it("au premier refus : arrêt, « 1 von 3 vermerkt », le reste reste ouvert", async () => {
    let n = 0;
    const c = client({ tagesbericht_netz_vorschlag_entscheiden: () => (++n === 2 ? { error: { code: "42501", message: "nein" } } : { ok: true }),
      tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE.filter((_, i) => i !== 3), netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN });
    _bancNetzClientSetzen(c);
    const { el, r } = zeichneAn();
    inKarte(r, karten(r)[2], (x) => x.tag === "button" && x.props["data-cockpit-geste"] === "alle")[0].props.onClick();
    await ruhe(10); const r2 = zeichnen(el);
    expect(c.rufe.filter(([x]) => x === "tagesbericht_netz_vorschlag_entscheiden")).toHaveLength(2);
    expect(r2.allesText()).toContain("1 von 3 vermerkt. Der Rest bleibt offen");
    expect(r2.allesText()).toContain("2 × „Tankbeleg prüfen“");
  });
  it("« Ja » d'UNE ligne : sa seule décision ; le groupe de 2 redevient une carte seule", async () => {
    const c = client({ tagesbericht_netz_vorschlag_entscheiden: { ok: true }, tagesbericht_netz_vorschlaege_lesen: VORSCHLAEGE.filter((_, i) => i !== 0),
      netz_leitung_lesen: LEITUNG, netz_echt_status: ECHT, netz_steuerung_versionen: VERSIONEN });
    _bancNetzClientSetzen(c);
    const { el, r } = zeichneAn();
    inKarte(r, karten(r)[0], (x) => x.tag === "button" && x.props["data-cockpit-geste"] === "ja")[0].props.onClick();
    await ruhe(10); const r2 = zeichnen(el);
    expect(c.rufe.filter(([x]) => x === "tagesbericht_netz_vorschlag_entscheiden").map(([, a]) => a)).toEqual([{ p_id: VORSCHLAEGE[0].id, p_stand: "angenommen" }]);
    const k = karten(r2);
    expect(k.map((x) => x.props["data-cockpit-gruppe"] || 1)).toEqual([1, 1, 3, 1]);
    expect(text(r2, k[1])).toContain("„Fahrzeugübernahme prüfen (Protokoll, km, Tank, Fotos, Vorschäden)“ als erledigt vermerken");   // à la place de sa voisine restante
    expect(text(r2, k[1])).toContain("B-JS 303 · Übernahme · 05.12.2026 · Muster C");
  });
});

describe("④ pur", () => {
  it("fzProtokollId : primaire et jumelle MA → l'id ; Widerruf, Zweitwagen, autre quelle → rien ; brauchtFuhrpark", () => {
    const g = (anlass, quelle = "glocke:fz_protokoll") => fzProtokollId({ anlass, quelle });
    expect(g(`fz_protokoll:fz-protokoll:${P.a}`)).toBe(P.a);
    expect(g(`fz_protokoll:fz-protokoll-ma:${P.a}`)).toBe(P.a);
    expect(g(`fz_protokoll:fz-protokoll-widerruf:${P.a}`)).toBe("");
    expect(g(`fz_protokoll:fz-protokoll-ma-vorher:${P.a}`)).toBe("");
    expect(g(`fz_protokoll:fz-zweitwagen:${P.a}`)).toBe("");
    expect(g(`fz_protokoll:fz-protokoll:${P.a}`, "glocke:fz_panne")).toBe("");
    expect(brauchtFuhrpark(VORSCHLAEGE)).toBe(true); expect(brauchtFuhrpark(VORSCHLAEGE.slice(3))).toBe(false); expect(brauchtFuhrpark(null)).toBe(false);
  });
  it("wartenGruppieren : les cartes seules restent les MÊMES objets, à leur place ; un starten ne se regroupe jamais", () => {
    const k = (id, tun, ablauf, nr) => ({ key: id, quelle: "vorschlag", roh: { id, tun, ablauf_id: ablauf, nr }, satz: id, ic: "✔️", stufe: "fragt" });
    const a = k("a", "melden", "x", 1); const b = k("b", "starten", "x", null); const c = k("c", "melden", "x", 1); const d = k("d", "starten", "x", null);
    const m = { key: "m:1", quelle: "motor" };
    const out = wartenGruppieren([a, b, m, c, d]);
    expect(out).toHaveLength(4);
    expect(out[0].gruppe).toBe(true); expect(out[0].karten).toEqual([a, c]); expect(out[0].satz).toBe("2 × a");
    expect(out[1]).toBe(b); expect(out[2]).toBe(m); expect(out[3]).toBe(d);
    expect(wartenGruppieren([a, b])[0]).toBe(a);
  });
  it("fuhrparkLesen : illisible → null (la carte reste celle d'hier) ; alleText", async () => {
    const { fuhrparkLesen } = await vi.importActual("../vorschlagEindeutig.js");   // l'original (le module est enveloppé plus haut)
    expect(await fuhrparkLesen(async () => { throw new Error("x"); })).toBe(null);
    expect(await fuhrparkLesen(async () => "texte")).toBe(null);
    expect(alleText(1, 1)).toBe("1 Vorschlag vermerkt."); expect(alleText(0, 2)).toBe("0 von 2 vermerkt. Der Rest bleibt offen – bitte erneut versuchen.");
  });
  it("le routage du draht : R17 = Übernahme → fahrzeug_nehmen#2, R18 = Rückgabe → fahrzeug_rueckgabe#1 (miroir du SQL)", () => {
    const r17 = DRAHT_VORSCHLAEGE.find((d) => d.id === "R17"); const r18 = DRAHT_VORSCHLAEGE.find((d) => d.id === "R18");
    expect([r17.von, r17.nach, r17.wenn]).toEqual(["glocke:fz_protokoll", "fahrzeug_nehmen#2", "Übernahme"]);
    expect([r18.von, r18.nach, r18.wenn]).toEqual(["glocke:fz_protokoll", "fahrzeug_rueckgabe#1", "Rückgabe"]);
    expect(FZ_PROTOKOLL_ART).toEqual({ fahrzeug_nehmen: "uebernahme", fahrzeug_rueckgabe: "rueckgabe" });
  });
});
