// ============================================================
//  V2 · LOT C · « Warum? », liens et retour (clé concept:v2_ecran_warum_1218). DONNÉES INVENTÉES (tranche 17.2, copie).
//   ① la clé : seul « an » ; AUS : ni panneau, ni lien lu, Dossier et Wochenplan comme avant (le relevé à l'octet : warum-aus-1218) ;
//   ② la chaîne « Warum? » du besoin au paiement ; ce qui n'est pas arrivé : « noch nicht », jamais un chiffre ;
//   ③ les conditions geprüft / offen / unbekannt, chacune avec sa source et son module ; jamais la paie ;
//   ④ « Was hängt davon ab? » : X → A|SI et B|SA, avec les MÊMES ids de Schicht que la Lage (E1-239) ;
//   ⑤ le Machbarkeitsnachweis ; ⑥ un profil sans droit : aucun nom, aucun motif ;
//   ⑦ le lien profond (aller, lecture, mal formé), le lien périmé (résumé des changements ; sans instantané : non lus) ;
//   ⑧ le retour (sélection, position) ; ⑨ le rendu, clé AN.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_WARUM, v2WarumAn } from "../schalter.js";
import { bedingungen, warumKette, haengtAb, nachweis172, beziehungen172, version172, berlinZeit, NICHT_FREIGEGEBEN } from "../modell.js";
import { linkBauen, linkLesen, linkPruefen, standMerken, anschlussVon, rueckMerken, rueckLesen, RUECK_SCHLUESSEL } from "../link.js";
import { dossier172, referenzVerdikte } from "../../tranche172.js";
import { V2Warum } from "../V2Warum.jsx";
import { V2Dossier } from "../../V2Dossier.jsx";

const DOSSIER = "concept:v2_ecran_dossier_1217";
const an = (extra = {}) => schalterLeserSetzen(() => ({ [DOSSIER]: "an", [V2_ECRAN_WARUM]: "an", ...extra }));
afterEach(() => schalterLeserSetzen(null));
const speicher = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const d = dossier172();
const [VA, VB] = referenzVerdikte();

describe("① la clé", () => {
  it.each([[undefined], ["aus"], ["ja"], ["AN"], [""]])("%s : AUS, rien rendu", (v) => {
    schalterLeserSetzen(() => ({ [DOSSIER]: "an", ...(v === undefined ? {} : { [V2_ECRAN_WARUM]: v }) }));
    expect(v2WarumAn()).toBe(false);
    expect(r(h(V2Warum, { d }))).toBe("");
    const html = r(h(V2Dossier, { schicht: "B" }));
    expect(html).not.toContain("v2.warum");
    expect(html).toContain('data-anker="v2.dossier.172"');
  });
  it("« an » : AN", () => { an(); expect(v2WarumAn()).toBe(true); });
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
    const html = r(h(V2Warum, { d, start: "A", darf: false }));
    expect(html).toContain(NICHT_FREIGEGEBEN);
    for (const name of ["R-A", "R-B", "Mitarbeiter X", ">X<", "SI · X"]) expect(html, name).not.toContain(name);
    expect(nachweis172({ darf: false }).zeilen[0].mitWem).toEqual([`R · ${NICHT_FREIGEGEBEN}`, `SI · ${NICHT_FREIGEGEBEN}`]);
    expect(haengtAb(d, "X", { darf: false }).ressource).toBe(NICHT_FREIGEGEBEN);
  });
});

describe("⑦ le lien profond et le lien périmé", () => {
  it("aller-retour du lien", () => {
    const l = linkBauen({ tag: "2026-12-14", baustelle: "B", schicht: VB.id });
    expect(linkLesen(`https://app.invalid/x${l}`)).toEqual({ tag: "2026-12-14", baustelle: "B", schicht: VB.id, szenario: "normal", mitY: false, version: version172() });
    expect(linkLesen(linkBauen({ tag: "2026-12-14", baustelle: "A", schicht: VA.id, mitY: true })).mitY).toBe(true);
  });
  it.each([[""], ["?x=1"], ["?v2dossier=1&tag=14.12.2026&baustelle=B&schicht=v2-36cd8b0639c6f02e&v=0123456789abcdef"], ["?v2dossier=1&tag=2026-12-14&baustelle=B&schicht=<script>&v=0123456789abcdef"], ["?v2dossier=1&tag=2026-12-14&baustelle=B&schicht=v2-36cd8b0639c6f02e&v=zz"]])("mal formé %s → null", (q) => {
    expect(linkLesen(q)).toBe(null);
  });
  it("lien courant : pas périmé", () => {
    expect(linkPruefen(linkLesen(linkBauen({ tag: "2026-12-14", baustelle: "B", schicht: VB.id })), speicher())).toEqual({ veraltet: false, aenderungen: [] });
  });
  it("lien d'un monde changé : périmé, avec le résumé (Uhrzeit de B, qualifications de X)", () => {
    const sp = speicher();
    const alt = anschlussVon({ szenario: "normal", mitY: false });
    alt.eingabe.ressourcen = alt.eingabe.ressourcen.map((x) => (x.id === "X" ? { ...x, eigenschaften: { ...x.eigenschaften, funktionen: { SI: x.eigenschaften.funktionen.SI } } } : x));
    alt.eingabe.bedarfe = alt.eingabe.bedarfe.map((b) => (b.engagementId === "B" ? { ...b, segment: { von: b.segment.von + 60, bis: b.segment.bis } } : b));
    standMerken(sp, null, { anschluss: alt, version: "0123456789abcdef" });
    const l = linkLesen(`?v2dossier=1&tag=2026-12-14&baustelle=B&schicht=${VB.id}&sz=normal&y=0&v=0123456789abcdef`);
    expect(linkPruefen(l, sp)).toEqual({ veraltet: true, aenderungen: ["Baustelle B: Uhrzeit", "Person X: geändert"] });
    expect(linkPruefen({ ...l, version: "fedcba9876543210" }, sp)).toEqual({ veraltet: true, aenderungen: null });
  });
});

describe("⑧ le retour", () => {
  it("gardé, lu une fois, effacé ; un stockage absent ou cassé : null, sans erreur", () => {
    const sp = speicher();
    expect(rueckMerken(sp, { von: "wochenplan", auswahl: "B", scrollY: 640 })).toBe(true);
    expect(rueckLesen(sp)).toEqual({ von: "wochenplan", auswahl: "B", scrollY: 640 });
    expect(sp.m.has(RUECK_SCHLUESSEL)).toBe(false);
    expect(rueckLesen(sp)).toBe(null);
    expect(rueckLesen(null)).toBe(null);
    expect(rueckMerken({ setItem: () => { throw new Error("voll"); } }, { von: "x" })).toBe(false);
  });
});

describe("⑨ le rendu, clé AN", () => {
  it("dans le Dossier : section 6, chaîne, trois listes, Was hängt davon ab, Nachweis, lien ; Schicht choisie", () => {
    an();
    const html = r(h(V2Dossier, { schicht: "B" }));
    expect(html).toContain('data-anker="v2.warum"');
    expect(html).toContain(`data-schicht="${VB.id}"`);
    for (const z of ["geprueft", "offen", "unbekannt"]) expect(html).toContain(`data-bedingungen="${z}"`);
    expect(html).toContain("Was hängt davon ab?");
    expect(html).toContain("Machbarkeitsnachweis");
    expect(html).toContain(`data-link="?v2dossier=1&amp;tag=2026-12-14&amp;baustelle=B&amp;schicht=${VB.id}`);
    expect((html.match(/data-geste="v2-zur-quelle"[^>]*disabled=""/g) || []).length).toBeGreaterThan(0);   // sans onGehZu : désactivé, jamais un lien mort
  });
  it("avec onGehZu : « zur Quelle » actif ; « Zurück zum Wochenplan » quand l'hôte le demande", () => {
    an();
    const html = r(h(V2Dossier, { schicht: "A", onGehZu: () => {}, zu: () => {}, zurueckText: "Zurück zum Wochenplan" }));
    expect(html).toMatch(/data-geste="v2-zur-quelle" data-modul="plan">/);
    expect(html).toContain("Zurück zum Wochenplan");
  });
  it("un lien lu ouvre l'état qu'il nomme (avec Y) ; périmé sans instantané : le bandeau et « Änderungen nicht gelesen »", () => {
    an();
    const ok = linkLesen(linkBauen({ tag: "2026-12-14", baustelle: "A", schicht: VA.id, mitY: true }));
    const html = r(h(V2Dossier, { link: ok }));
    expect(html).toContain('aria-pressed="true" data-geste="v2-verstaerkung"');
    expect(html).not.toContain("data-veraltet");
    const alt = { ...ok, version: "0123456789abcdef" };
    const h2 = r(h(V2Dossier, { link: alt }));
    expect(h2).toContain("data-veraltet");
    expect(h2).toContain("Änderungen nicht gelesen");
    expect(h2).toContain("Aktuelle Version öffnen");
  });
  it("rem seulement (pas de px sauf 1px), pas de <select>, « Std. » jamais « h »", () => {
    an();
    const html = r(h(V2Dossier, { schicht: "B" }));
    const w = html.slice(html.indexOf('data-anker="v2.warum"'));
    expect(w).not.toMatch(/<select/);
    expect((w.match(/\d+px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    expect(w).not.toMatch(/\d+\s?h\b/);
  });
});
