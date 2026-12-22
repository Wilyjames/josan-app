// ============================================================
//  C2-SIM-KERN (22.12.2026) — clé fix:ersatz_echte_personen_1222 (livrée AUS, fiche docs/schalter/fix-ersatz-echte-personen-1222.md).
//  Semaine CONSTRUITE À LA MAIN (KW 51/2026, personnes inventées, _echtWelt.js), lue par la VRAIE lecture (wocheLesen → lauf →
//  personenLesen) : la réponse de chaque cas est connue d'avance.
//    Nord Mo+Di 22–06 : SIPO e01, SAKRA e02 · Süd Mo 22–06 : SIPO e01 (double), SAKRA e03 · Ost Mi 06–14 : SIPO e04, SAKRA offen ·
//    West Do 08–16:30 : SIPO e05, SAKRA e06.   Titres : SIPO e01 e04 e05 · SAKRA e02 e03 e06.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { echtStand, echtWoche } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { wocheLesen, ausfall } from "../../modules/v2/ansicht/szenarienEcht/modell.js";
import { personenLesen } from "../../modules/v2/personal/lesen/personenLesen.js";
import { besteZuteilung } from "../../modules/v2/resilienz/ersatz.js";
import { reserve, entfernen } from "../../modules/v2/resilienz/fragilitaet.js";
import { vorAnwendungPruefen } from "../../modules/v2/resilienz/anwendung.js";
import { ERSATZ_ECHT, ersatzEchtAn, istEchtePerson } from "../../modules/v2/resilienz/ersatzEcht.js";
import { fragilitaet } from "../../modules/planspiel1215/host/konzeptInverseModell1221.js";

const H = "2026-12-14";
const FENSTER = "fix:szenarien_ausfall_fenster_1222", DOPPEL = "fix:fragilitaet_doppel_1219";
const an = (...k) => _readFromFuerBank(Object.fromEntries([ERSATZ_ECHT, FENSTER, DOPPEL, ...k].map((x) => [x, "an"])));
const aus = () => _readFromFuerBank({ [FENSTER]: "an", [DOPPEL]: "an" });
// Süd sans la double affectation d'e01 : le SIPO de Süd reste ouvert (chaque cas ne mesure qu'une chose)
const woche = (aendern = () => {}) => { const w = echtWoche(); w.blocks.splice(1, 1); aendern(w); return w; };
const stand = (extra = {}, aendern) => { const w = woche(aendern); return echtStand({ weeks: [w], week: w, ...extra }); };
const lesen = (extra, aendern) => wocheLesen(stand(extra, aendern), { heute: H, profil: "chefin" });
const zeile = (r, wo, tag = "") => r.zeilen.find((z) => z.wo === wo && z.wann.startsWith(tag));
const TAGE = ["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17"];
//  La règle de la maison (LOT 4g) : un titre absent n'exclut pas, « gesperrt » exclut. `NUR` ferme les fonctions sans titre.
const SPERRE = "plan.sperre_serveur";
const NUR = { sd: { mitarbeiter: ["e01", "e02", "e03", "e04", "e05", "e06"].map((id) => ({ id, name: `Person MA-${id.slice(1)}`, kuerzel: `MA-${id.slice(1)}`,
  gesperrteFunktionen: ["e01", "e04", "e05"].includes(id) ? ["150"] : ["100"] })) } };
const nurSperre = () => _readFromFuerBank({ ...Object.fromEntries([ERSATZ_ECHT, FENSTER, DOPPEL].map((x) => [x, "an"])), [SPERRE]: "ein" });
const verf = (je = {}) => Object.fromEntries(["e01", "e02", "e03", "e04", "e05", "e06"].map((id) => [id, { ...Object.fromEntries(TAGE.map((t) => [t, "ja"])), ...(je[id] || {}) }]));

beforeEach(() => an());
afterAll(() => _readFromFuerBank(null));

describe("① le défaut, prouvé sur la lecture réelle", () => {
  it("la lecture réelle rend `funktionen` en objet et `verfuegbar` vide", () => {
    const { ressourcen } = personenLesen({ mitarbeiter: [{ id: "x", name: "X" }], qualis: [], tage: ["2026-12-14"], funktionen: ["100"], richter: { qualifikationFuer: () => "ja" } });
    expect(ressourcen[0].verfuegbar).toEqual([]);
    expect(Array.isArray(ressourcen[0].eigenschaften.funktionen)).toBe(false);
    expect(istEchtePerson(ressourcen[0])).toBe(true);
    expect(istEchtePerson({ typ: "person", id: "S1", verfuegbar: [], eigenschaften: { funktionen: ["SI"] } })).toBe(false);
    expect(lesen().l.a.eingabe.ressourcen.every((r) => r.verfuegbar.length === 0 && istEchtePerson(r))).toBe(true);
  });
  it("AUS : personne n'a jamais de remplaçant, alors que deux collègues sont libres et qualifiés", () => {
    aus(); expect(ersatzEchtAn()).toBe(false);
    const w = lesen();
    for (const k of ["e01", "e02", "e04", "e05", "e06"]) for (const z of ausfall(w, k).zeilen) expect(z.ersatz).toBe(null);
  });
});

describe("② AN : la bonne personne, et elle seule", () => {
  it("e05 malade jeudi (West, SIPO) : e01 prend le poste ; e06 garde le sien", () => {
    const z = zeile(ausfall(lesen(), "e05"), "West");
    expect(z.ersatz.replace(/ statt .*$/, "")).toBe("Ersatz möglich: Person MA-01");
    expect(z.fehlt).toBe("");
    expect(z.umbau).toBe(null);
  });
  it("e01 malade (Nord Mo+Di, SIPO) : mardi e05 et pas e04 (Ost commence à 06:00, pas de repos)", () => {
    const r = ausfall(lesen(), "e01");
    expect(zeile(r, "Nord", "Di").ersatz.replace(/ statt .*$/, "")).toBe("Ersatz möglich: Person MA-05");
    expect(zeile(r, "Nord", "Mo").ersatz).toMatch(/^Ersatz möglich: Person MA-0[45] statt Person MA-01 \(100 SI\)$/);
  });
  it("e05 « nein » mardi, sans titre = gesperrt : plus personne pour Nord mardi, le manque est nommé", () => {
    nurSperre();
    const z = zeile(ausfall(lesen({ ...NUR, verf: verf({ e05: { "2026-12-15": "nein" } }) }), "e01"), "Nord", "Di");
    expect(z.ersatz).toBe(null);
    expect(z.zustand).toBe("nicht_moeglich");
    expect(z.fehlt).toMatch(/^1 × /);
  });
  it("absent (demande acceptée) : jamais proposé", () => {
    const antraege = [{ id: "a", maId: "e05", mitarbeiterId: "e05", name: "Person MA-05", typ: "urlaub", status: "genehmigt", von: "2026-12-14", bis: "2026-12-16" }];
    nurSperre(); const w = lesen({ ...NUR, antraege });
    expect(w.l.a.eingabe.ressourcen.find((r) => r.id === "e05").eigenschaften.sperren.length).toBeGreaterThan(0);
    expect(zeile(ausfall(w, "e01"), "Nord", "Di").ersatz).toBe(null);
  });
  it("West jeudi, seul e01 et e04 savent SIPO : tous deux « nein » → non couvert", () => {
    const v = verf({ e01: { "2026-12-17": "nein" }, e04: { "2026-12-17": "nein" } });
    nurSperre(); expect(zeile(ausfall(lesen({ ...NUR, verf: v }), "e05"), "West").ersatz).toBe(null);
  });
  it("sans titre saisi mais pas gesperrt : proposé en DERNIER, avec sa réserve ; un qualifié à la disponibilité inconnue passe avant", () => {
    const v = verf({ e01: { "2026-12-17": "nein" }, e04: { "2026-12-17": "nein" } });
    expect(zeile(ausfall(lesen({ verf: v }), "e05"), "West").ersatz).toMatch(/^Ersatz möglich: Person MA-0[23] \(kein Nachweis für 100/);
    const u = verf({ e01: { "2026-12-17": "nein" } }); delete u.e04["2026-12-17"];
    expect(zeile(ausfall(lesen({ verf: u }), "e05"), "West").ersatz.replace(/ statt .*$/, "")).toBe("Ersatz möglich: Person MA-04 (Verfügbarkeit nicht erfasst)");
  });
});

describe("③ une disponibilité inconnue n'est ni un oui ni un non", () => {
  it("rien de saisi : proposé, « Verfügbarkeit nicht erfasst », jamais « bereit »", () => {
    const v = verf(); delete v.e01["2026-12-17"]; delete v.e04["2026-12-17"];
    const z = zeile(ausfall(lesen({ verf: v }), "e05"), "West");
    expect(z.ersatz.replace(/ statt .*$/, "")).toBe("Ersatz möglich: Person MA-01 (Verfügbarkeit nicht erfasst)");
    expect(z.zustand).toBe("zu_bestaetigen");
  });
  it("celui qui a dit « ja » passe devant celui dont on ne sait rien", () => {
    const v = verf(); delete v.e01["2026-12-17"];
    expect(zeile(ausfall(lesen({ verf: v }), "e05"), "West").ersatz.replace(/ statt .*$/, "")).toBe("Ersatz möglich: Person MA-04");
  });
  it("source non lue : « Verfügbarkeit nicht gelesen »", () => {
    expect(zeile(ausfall(lesen({ verf: null }), "e05"), "West").ersatz).toContain("(Verfügbarkeit nicht gelesen)");
  });
  it("le motif du verdict est en mots, sans identifiant", () => {
    const v = verf(); for (const k of Object.keys(v)) v[k] = {};
    const e = lesen({ verf: v }).l.a.eingabe;
    const r = entfernen(e, { zuteilungen: e.zuteilungen }, { ohne: ["e05"] });
    const t = r.betroffen[0].verdikt.gruende.map((g) => g.text).join(" ");
    expect(t).toContain("Verfügbarkeit nicht erfasst");
    expect(t).not.toMatch(/e0\d/);
  });
});

describe("④ Doppelfunktion et semaine d'avant", () => {
  const beide = (w) => { for (const p of w.blocks[2].pers) p.perDay[3] = {}; w.blocks[2].pers[0].perDay[3] = { gemeldet: "MA-05", maId: "e05", funktion: "SIPO", zweitfunktion: "SAKRA" }; };
  const zweiTitel = (id) => [{ maId: id, name: "Prüfungsschein SIPO", ablauf: "2027-06-30" }, { maId: id, name: "Prüfungsschein SAKRA", ablauf: "2027-06-30" }];
  it("e05 tenait SIPO et SAKRA : une seule personne qui sait les deux suffit", () => {
    const w = lesen({ qualis: [...zweiTitel("e05"), ...zweiTitel("e02")] }, beide);
    expect(w.l.a.eingabe.zuteilungen.filter((z) => z.ressourceId === "e05")).toHaveLength(2);
    expect(zeile(ausfall(w, "e05"), "West").ersatz.replace(/ statt .*$/, "")).toBe("Ersatz möglich: Person MA-02");
  });
  it("personne ne sait les deux : deux personnes", () => {
    expect(zeile(ausfall(lesen({}, beide), "e05"), "West").ersatz.replace(/ statt .*$/, "")).toBe("Ersatz möglich: Person MA-01, Person MA-02");
  });
  it("une nuit de la semaine d'avant occupe sa personne (repos), elle n'est jamais « touchée »", () => {
    const w = lesen(); const e = w.l.a.eingabe;
    const do8 = e.bedarfe.find((b) => b.baustelle === "West").segment.von;
    const alt = (id) => ({ ressourceId: id, engagementId: "07.12-13.12.26|0|0", segment: { von: do8 - 600, bis: do8 - 120 }, rolle: "100" });
    const mit = { ...w, l: { ...w.l, a: { ...w.l.a, eingabe: { ...e, zuteilungen: [...e.zuteilungen, alt("e01")] } } } };
    expect(zeile(ausfall(mit, "e05"), "West").ersatz.replace(/ statt .*$/, "")).toBe("Ersatz möglich: Person MA-04");
    expect(ausfall(mit, "e01").zeilen.map((z) => z.wo)).toEqual(["Nord", "Nord"]);
  });
});

describe("⑤ les autres appelants", () => {
  it("besteZuteilung direct (« Baustelle weg ») : Ost, SAKRA ouvert → e03 (e02 sort de Nord à 06:00)", () => {
    const e = lesen().l.a.eingabe; const ost = e.bedarfe.find((b) => b.baustelle === "Ost").engagementId;
    const fest = e.zuteilungen.filter((z) => z.engagementId !== ost);
    const r = besteZuteilung(e, { engagements: [ost], fest });
    expect(r.gedeckt).toEqual([ost]);
    expect(r.zuteilungen.find((z) => z.rolle !== "100").ressourceId).toBe("e03");   // e02 sort de Nord à 06:00
    aus(); expect(besteZuteilung(e, { engagements: [ost], fest }).gedeckt).toEqual([]);
  });
  it("Einzelpunkte (Planspiel › Konzept) : AUS tout le monde, AN seulement ceux qui le sont vraiment", () => {
    const s = stand();
    aus(); const vorher = fragilitaet(s, { heute: H, profil: "chefin" });
    an(); const r = fragilitaet(s, { heute: H, profil: "chefin" });
    expect(vorher.zeilen).toHaveLength(vorher.geprueft);
    // chaque titre existe chez trois personnes et la semaine est légère : personne n'est un Einzelpunkt
    expect(r.zeilen).toEqual([]);
  });
  it("reserve : combien de SIPO en plus jeudi", () => {
    nurSperre(); const e = lesen(NUR).l.a.eingabe; const west = e.bedarfe.find((b) => b.baustelle === "West");
    expect(reserve(e, { zuteilungen: e.zuteilungen }, { funktion: west.posten[0].funktion, segment: west.segment }).anzahl).toBe(2);
  });
  it("vorAnwendungPruefen : un remplaçant réel reste valable, un absent non", () => {
    const e = lesen().l.a.eingabe; const west = e.bedarfe.find((b) => b.baustelle === "West");
    const v = { zuteilungen: [{ ressourceId: "e01", engagementId: west.engagementId, segment: west.segment, rolle: west.posten[0].funktion }], aktionen: [{ id: "A", engagementId: west.engagementId }] };
    const gueltig = (w) => JSON.stringify(vorAnwendungPruefen(v, w));
    const kaputt = { ...e, ressourcen: e.ressourcen.map((r) => (r.id === "e01" ? { ...r, eigenschaften: { ...r.eigenschaften, sperren: [west.segment] } } : r)) };
    expect(gueltig(e)).not.toBe(gueltig(kaputt));
  });
  it("double affectation déjà au plan : le calcul ne tombe pas", () => {
    const w = wocheLesen(echtStand(), { heute: H, profil: "chefin" });
    expect(ausfall(w, "e05").fehler).toBeUndefined();
  });
  it("la lecture n'est pas modifiée", () => {
    const w = lesen(); const avant = JSON.stringify(w.l.a.eingabe);
    ausfall(w, "e05"); expect(JSON.stringify(w.l.a.eingabe)).toBe(avant);
  });
});
