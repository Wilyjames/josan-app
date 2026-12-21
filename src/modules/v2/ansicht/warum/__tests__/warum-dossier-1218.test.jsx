// ============================================================
//  V2-MZ · LOT C · « Warum? » du Dossier 17.2 et retour Dossier → Wochenplan (clé concept:v2_warum_1218). DONNÉES INVENTÉES.
//  Bancs repris de la fenêtre V2 (reprise/v2-warum-1218 @341f01f673, warum-1218 ②–⑥ ⑨), sous la seule clé V2-MZ :
//   ① la clé ; ② la chaîne du besoin au paiement ; ③ les conditions et « zur Quelle » ; ④ « Was hängt davon ab? » ;
//   ⑤ ⑥ le Machbarkeitsnachweis et le refus de droit ; ⑦ le retour Dossier → Wochenplan ; ⑨ le rendu, clé AN.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
vi.mock("../../../../../lib/schalterKarte.js", async (o) => { const m = await o(), K = "concept:v2_echte_daten_1217"; return { ...m, readFromKarte: () => ({ ...m.readFromKarte(), [K]: "aus" }), schalterAn: (d) => d !== K && m.schalterAn(d) }; });   // KOPIE-BANK (V2-RECETTE 19.12, rallumage R0–R2) : ce banc affirme la copie → concept:v2_echte_daten_1217 figée AUS
import { V2_WARUM, warumAn } from "../schalter.js";
import { bedingungen, warumKette, haengtAb, nachweis172, beziehungen172, berlinZeit, NICHT_FREIGEGEBEN } from "../dossier.js";
import { DossierWarum, useWochenplanRueck } from "../DossierWarum.jsx";
import { pileTiefe, _pileLeeren } from "../ruecksprung.js";
import { dossier172, referenzVerdikte } from "../../tranche172.js";
import { V2Dossier } from "../../V2Dossier.jsx";
import { V2WochenplanBand } from "../../V2WochenplanBand.jsx";

const DOSSIER = "concept:v2_ecran_dossier_1217";
const WOCHE = "concept:v2_ecran_wochenplan_1217";
const an = (extra = {}) => schalterLeserSetzen(() => ({ [DOSSIER]: "an", [WOCHE]: "an", [V2_WARUM]: "an", ...extra }));
afterEach(() => { schalterLeserSetzen(null); _pileLeeren(); });
const d = dossier172();
const [VA, VB] = referenzVerdikte();

describe("① la clé", () => {
  it.each([[undefined], ["aus"], ["ja"], ["AN"], [""]])("%s : AUS, rien rendu", (v) => {
    schalterLeserSetzen(() => ({ [DOSSIER]: "an", ...(v === undefined ? {} : { [V2_WARUM]: v }) }));
    expect(warumAn()).toBe(false);
    expect(r(h(DossierWarum, { d }))).toBe("");
    expect(useWochenplanRueck({ auf: "B", setAuf: () => {}, dossier: false, setDossier: () => {} })).toBe(null);
    const html = r(h(V2Dossier, { schicht: "B" }));
    expect(html).not.toContain("v2.warum");
    expect(html).toContain('data-anker="v2.dossier.172"');
  });
  it("« an » : AN", () => { an(); expect(warumAn()).toBe(true); });
});

describe("② la chaîne « Warum? »", () => {
  const k = warumKette(d, "B", { nachweis: nachweis172() });
  it("du besoin au paiement, dans l'ordre du concept", () => {
    expect(k.map((x) => x.schritt)).toEqual(["bedarf", "einsatz", "schicht", "team", "bedingungen", "ausfuehrung", "ln", "freigabe", "bilanz", "rechnung", "zahlung"]);
  });
  it("B : SA offen, la réserve mesurée, les maillons d'après « noch nicht » sans chiffre", () => {
    expect(k.find((x) => x.schritt === "schicht").text).toBe("R · R-B · SA · offen");
    expect(k.find((x) => x.schritt === "team").text).toMatch(/^Reserve nach Einteilung · /);
    for (const x of k.slice(5)) { expect(x.zustand).toBe("noch_nicht"); expect(x.text).not.toMatch(/\d/); }
  });
  it("sans Nachweis : la réserve « nicht gemessen », jamais 0", () => {
    expect(warumKette(d, "A").find((x) => x.schritt === "team")).toMatchObject({ zustand: "unbekannt", text: "Reserve nicht gemessen" });
  });
});

describe("③ les conditions", () => {
  it("B : geprüft (Einsatz fest, R, sources lues), offen (SA unbesetzt), unbekannt (Fahrzeuge, Betten)", () => {
    const b = bedingungen(d, "B");
    expect(b.geprueft.map((x) => x.text)).toEqual(expect.arrayContaining(["Einsatz fest: Baustelle B, Mo 14.12., 22–6 Uhr", "Posten R: R-B", "Qualifikationen: gelesen", "Abwesenheiten: gelesen"]));
    expect(b.offen.map((x) => x.text)).toEqual(["Posten SA unbesetzt"]);
    expect(b.unbekannt.map((x) => x.quelle).sort()).toEqual(["Betten", "Fahrzeuge"]);
  });
  it("A : X tient SI sur la copie → qualification geprüft, Zusage offen", () => {
    const a = bedingungen(d, "A");
    expect(a.geprueft.map((x) => x.text)).toContain("Qualifikation SI: X");
    expect(a.offen.map((x) => x.text)).toContain("Zusage von X fehlt (nur auf der Kopie eingeteilt)");
  });
  it("chaque condition : sa source, son module (vues de l'app) et le contexte Tag · Baustelle · Schicht ; jamais la paie", () => {
    const alle = Object.values(bedingungen(d, "B")).flat();
    for (const c of alle) {
      expect(["plan", "stamm", "abwesenheiten", "fzteam", "unterkunft"]).toContain(c.ziel.modul);
      expect(c.ziel.kontext).toEqual({ tag: "2026-12-14", baustelle: "B", schicht: VB.id });
      expect(JSON.stringify(c)).not.toMatch(/lohn/i);
    }
  });
  it("Pflichtquelle fehlt : Abwesenheiten « unbekannt », jamais « geprüft »", () => {
    const q = dossier172({ szenario: "quelle" });
    const b = bedingungen(q, "B");
    expect(b.unbekannt.map((x) => x.quelle)).toContain("Abwesenheiten");
    expect(b.geprueft.map((x) => x.quelle)).not.toContain("Abwesenheiten");
  });
});

describe("④ « Was hängt davon ab? »", () => {
  it("X : A|SI (eingeteilt) et B|SA (könnte einspringen), mêmes ids de Schicht que la Lage", () => {
    const a = haengtAb(d, "X");
    expect(a.posten.map((p) => [p.baustelle, p.funktion, p.schicht, p.wie])).toEqual([["A", "SI", VA.id, "eingeteilt (Kopie)"], ["B", "SA", VB.id, "könnte einspringen"]]);
  });
  it("R-A ne touche que A ; Y (seulement avec la Verstärkung) : A|SI", () => {
    expect(haengtAb(d, "R-A").posten.map((p) => p.knoten)).toEqual(["posten:A|R"]);
    const dy = dossier172({ mitY: true });
    expect(haengtAb(dy, "Y", { mitY: true }).posten.map((p) => p.knoten)).toEqual(["posten:A|SI"]);
    expect(haengtAb(d, "Y").posten).toEqual([]);
  });
  it("les relations : identifiants stables, relues = mêmes ids", () => {
    expect(beziehungen172().map((b) => b.id)).toEqual(beziehungen172().map((b) => b.id));
  });
});

describe("⑤ ⑥ le Machbarkeitsnachweis et le refus de droit", () => {
  it("une ligne par Einsatz : B nicht möglich, A zu bestätigen ; la première Frist à l'heure de Berlin", () => {
    const n = nachweis172();
    expect(n.zeilen.map((z) => [z.baustelle, z.zustand])).toEqual([["A", "zu_bestaetigen"], ["B", "nicht_moeglich"]]);
    expect(n.zeilen[0].ersteRisikoFrist).toBe("Mo 14.12. 22:00");
    expect(n.zeilen[0].mitWem).toEqual(["R · R-A", "SI · X"]);
  });
  it("heure de Berlin : nuit du 28.03.2027 (03:00, jamais 02:xx), vacation 22–6", () => {
    expect(berlinZeit(Date.UTC(2027, 2, 28, 1, 0) / 60000)).toBe("So 28.03. 03:00");
    expect(berlinZeit(Date.UTC(2027, 2, 28, 0, 59) / 60000)).toBe("So 28.03. 01:59");
    expect(berlinZeit(Date.UTC(2026, 11, 15, 5, 0) / 60000)).toBe("Di 15.12. 06:00");
  });
  it("profil sans droit : aucun nom de personne, aucun motif ; « nicht freigegeben »", () => {
    an();
    const html = r(h(DossierWarum, { d, start: "A", darf: false }));
    expect(html).toContain(NICHT_FREIGEGEBEN);
    for (const name of ["R-A", "R-B", "Mitarbeiter X", ">X<", "SI · X"]) expect(html, name).not.toContain(name);
    expect(nachweis172({ darf: false }).zeilen[0].mitWem).toEqual([`R · ${NICHT_FREIGEGEBEN}`, `SI · ${NICHT_FREIGEGEBEN}`]);
    expect(haengtAb(d, "X", { darf: false }).ressource).toBe(NICHT_FREIGEGEBEN);
  });
});

describe("⑦ le retour Dossier → Wochenplan", () => {
  it("« Im Dossier ansehen » garde la sélection ; fermer la rend (une fois) ; ouvrir/fermer par le même bouton", () => {
    an();
    const st = { auf: "B", dossier: false };
    const setAuf = (x) => { st.auf = x; }, setDossier = (x) => { st.dossier = x; };
    const w = useWochenplanRueck({ auf: "B", setAuf, dossier: false, setDossier });
    expect(w.start).toEqual({ "data-warum-start": "wochenplan:B" });
    expect(w.schicht).toBe("B");
    w.hin();
    expect(st.dossier).toBe(true);
    expect(pileTiefe()).toBe(1);
    st.auf = "A";
    useWochenplanRueck({ auf: "A", setAuf, dossier: true, setDossier }).zu();
    expect(st).toEqual({ auf: "B", dossier: false });
    expect(pileTiefe()).toBe(0);
    useWochenplanRueck({ auf: "B", setAuf, dossier: true, setDossier }).hin();   // déjà ouvert : le bouton ferme
    expect(st.dossier).toBe(false);
  });
  it("Wochenplan, clé AN : pas de bouton tant qu'aucun verdict n'est ouvert ; sinon le geste de départ est marqué", () => {
    an();
    const html = r(h(V2WochenplanBand));
    expect(html).not.toContain('data-warum-start="wochenplan:');
  });
});

describe("⑨ le rendu, clé AN", () => {
  it("dans le Dossier : section 6, chaîne, trois listes, Was hängt davon ab, Nachweis ; Schicht choisie", () => {
    an();
    const html = r(h(V2Dossier, { schicht: "B" }));
    expect(html).toContain('data-anker="v2.warum.dossier"');
    expect(html).toContain(`data-schicht="${VB.id}"`);
    for (const z of ["geprueft", "offen", "unbekannt"]) expect(html).toContain(`data-bedingungen="${z}"`);
    expect(html).toContain("Was hängt davon ab?");
    expect(html).toContain("Machbarkeitsnachweis");
    expect(html).toContain('data-schritt="danach"');
    expect((html.match(/data-geste="v2-zur-quelle"[^>]*disabled=""/g) || []).length).toBeGreaterThan(0);   // sans onGehZu : désactivé, jamais un lien mort
  });
  it("avec onGehZu : « zur Quelle » actif", () => {
    an();
    const html = r(h(V2Dossier, { schicht: "A", onGehZu: () => {}, zu: () => {} }));
    expect(html).toMatch(/data-geste="v2-zur-quelle" data-modul="plan">/);
  });
  it("rem seulement (pas de px sauf 1px), pas de <select>, « Std. » jamais « h »", () => {
    an();
    const html = r(h(V2Dossier, { schicht: "B" }));
    const w = html.slice(html.indexOf('data-anker="v2.warum.dossier"'));
    expect(w).not.toMatch(/<select/);
    expect((w.match(/\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(w).not.toMatch(/\d+\s?h\b/);
  });
});
