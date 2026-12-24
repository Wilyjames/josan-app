// ============================================================
//  Z1 · FIX 4 (13.12.2026) — clé zwilling:alle_sinne_1213, côté client. Monde INVENTÉ.
//   ① AUS (l'une des deux clés) : aucun constructeur ne tourne, aucun appel ne part ; l'aperçu des Ketten, la liste des
//      Daueraufträge et le Vorausblick d'hier, à l'octet
//   ② les sept sens : titulaire (profil de l'app), Frist, heures en jeu (mesurées, ou geschätzt) ; ni nom, ni montant
//   ③ Lohn-Prüfassistent : SEULEMENT { code, rôle }
//   ④ une seule main : le oui unique ne couvre une étape que si sa ligne est au niveau 3 ; sinon « wartet auf Ja » + pourquoi
//   ⑤ Vorausblick : l'enveloppe LV jusqu'à la fin (« geschätzt » sur la prévision) et l'inhabituel (assez de Verlauf ou non)
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k), readFromKarte: () => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])) };
});
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

import { ZUSTAND_SCHALTER } from "../zustand.js";
import { SINNE_SCHALTER, sinneAn, useSinnMelden, sinnAbgleichen, assistentAbgleichen, _bruckeZuruecksetzen, schichtStunden,
  plausibilitaetKonstate, fahrgemeinschaftKonstate, unterkunftKonstate, materialKonstate, statistikKonstate, notationKonstate,
  projektierungKonstate, lohnPruefKonstate } from "../assistenten.js";
import { PRUEF_URSACHE } from "../../lohn/pruefassistent.js";
import { ketteDefinition, kettenVorschau, sammelFreigabe } from "../../../lib/ketten/kette.js";
import { eineHandLesen, eineHandMessen, handDeckt, dauerauftragHand, HAND_WORT, _eineHandZuruecksetzen } from "../../../lib/ketten/eineHand.js";
import { mitEinerHand } from "../../assistent/dauerauftragServer.js";
import { lvBisEnde, lvMitSchaetzung, planReihe, ungewoehnlich, kwVon, ZU_WENIG_VERLAUF } from "../../zwillingRegler/etape6/vorausblick.js";
import Vorausblick, { vorausblickRechnen } from "../../zwillingRegler/etape6/components/Vorausblick.jsx";

schalterLeserSetzen(() => Object.fromEntries([...KARTE.an].map((k) => [k, "an"])));
const BEIDE = () => { KARTE.an.add(ZUSTAND_SCHALTER); KARTE.an.add(SINNE_SCHALTER); };
beforeEach(() => { KARTE.an.clear(); _bruckeZuruecksetzen(); _eineHandZuruecksetzen(); });

const HEUTE = "2026-12-13";
const QUELLEN = {
  kraftstoff: { anfragen: [
    { id: "anf-1", status: "offen", name: "Erika Erfunden", betragVorschlag: 180, schichtInfo: { datum: "2026-12-15", baustelle: "Baustelle Nord", uhrzeit: "06:00-14:30" }, createdAt: "2026-12-12T08:00:00Z" },
    { id: "anf-2", status: "offen", name: "Max Erfunden", schichtInfo: { datum: "2026-12-16" } },
    { id: "anf-3", status: "freigegeben", schichtInfo: { datum: "2026-12-16" } }],
    bewerte: (a) => ({ stufe: a.id === "anf-1" ? "kritisch" : "plausibel", punkte: [{ grund: "180,00 € je km" }] }) },
  fg: { probleme: [{ id: "p1", status: "offen", typ: "fahrer_ausgefallen", fgId: "f1", text: "Fahrer Erika Erfunden krank", createdAt: "2026-12-12T07:00:00Z" },
    { id: "p2", status: "geklaert", typ: "sonstiges" }],
  fahrgemeinschaften: [{ id: "f1", datum: "2026-12-14", baustelle: "Baustelle Ost", mitfahrer: [{ maId: "m1", name: "A" }, { maId: "m2", name: "B" }] }] },
  uk: [{ baustelle: "Baustelle Süd", fehlt: 2, mitBedarf: [{ name: "Erika Erfunden", start: "2026-12-17" }, { name: "Max Erfunden", start: "2026-12-15" }] },
    { baustelle: "Baustelle West", fehlt: 0, mitBedarf: [] }],
  mat: [{ id: "art-1", name: "Warnbake", mindest: 10, verfuegbar: 0 }, { id: "art-2", name: "Kegel", mindest: 5, verfuegbar: 7 }],
  stat: [{ id: "e1", baustelle: "Baustelle Nord", bereich: "kraftstoff", status: "In Prüfung", frist: "2026-12-10", potenzialKosten: 5000, massnahme: "Erika fragen" },
    { id: "e2", baustelle: "Baustelle Süd", bereich: "sonstiges", status: "Vorgeschlagen", frist: "2027-02-01" },
    { id: "e3", baustelle: "Baustelle Ost", status: "Abgelehnt", frist: "2026-12-01" }],
  notation: { vorschlaege: [{ id: "v1", mitarbeiterId: "m1", createdAt: "2026-12-09T08:00:00Z" }, { id: "v2", mitarbeiterId: "m2", createdAt: "2026-12-11T08:00:00Z" }], stellungnahmen: [] },
  proj: { schichten: [{ schluessel: "kw51|b1|2", datum: "2026-12-14", tageBis: 1, uhrzeit: "22:00–06:00", baustelle: "Strecke 4711", stand: "abweichung", rollen: [{ rolle: "Sipo", fehlt: 2 }] },
    { schluessel: "kw51|b2|3", datum: "2026-12-15", uhrzeit: "", baustelle: "Strecke 12", stand: "nicht_besetzt", rollen: [{ rolle: "Sakra", fehlt: 1 }] },
    { schluessel: "kw51|b3|3", datum: "2026-12-15", stand: "passt", rollen: [] }] },
};
const BAUER = [
  ["kraftstoff", (q) => plausibilitaetKonstate(q)], ["fg", fahrgemeinschaftKonstate], ["uk", unterkunftKonstate],
  ["mat", (q) => materialKonstate(q, HEUTE)], ["stat", (q) => statistikKonstate(q, HEUTE)], ["notation", notationKonstate], ["proj", projektierungKonstate],
];
const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];

describe("① AUS", () => {
  it("ni le crochet ni le veilleur ne bâtissent, même avec ein_zustand seule", () => {
    for (const karte of [[], [ZUSTAND_SCHALTER], [SINNE_SCHALTER]]) {
      KARTE.an.clear(); karte.forEach((k) => KARTE.an.add(k));
      expect(sinneAn()).toBe(false);
      const bauen = vi.fn(() => []);
      const Probe = () => { useSinnMelden("material_nachbestell_radar", bauen, QUELLEN.mat); return h("i"); };
      r(h(Probe));
      expect(sinnAbgleichen("unterkunft_bedarf", bauen, QUELLEN.uk)).toBeNull();
      expect(bauen).not.toHaveBeenCalled();
    }
  });
  it("Ketten : sans `hand`, l'aperçu et le oui unique d'hier à l'octet", () => {
    const def = DEF();
    expect(kettenVorschau(def, { darfBereich: () => true, hand: null })).toEqual(kettenVorschau(def, { darfBereich: () => true }));
    expect(sammelFreigabe(def, { darfBereich: () => true, hand: null })).toEqual(sammelFreigabe(def, { darfBereich: () => true }));
  });
  it("une seule main éteinte : aucune lecture, aucune mesure ; la liste des Daueraufträge intacte", async () => {
    const rpc = vi.fn(async () => ({ kette: {} }));
    expect(await eineHandLesen({ rpc })).toBeNull();
    expect(await eineHandMessen("abwesenheit", 2, "abwesenheit:s1:erika", 4, "erledigt", { rpc })).toBeNull();
    expect(rpc).not.toHaveBeenCalled();
    const liste = [{ dauerauftragId: "d1", stand: "wartet_auf_ja", satz: "LN vorbereiten" }];
    expect(await mitEinerHand(liste)).toBe(liste);
  });
});

describe("② les sept sens", () => {
  it("chaque constat : titulaire du bureau, Frist ISO ou null, heures en jeu ; ni nom, ni montant", () => {
    BEIDE();
    for (const [k, bau] of BAUER) {
      const liste = bau(QUELLEN[k]);
      expect(Array.isArray(liste), k).toBe(true);
      expect(liste.length, k).toBeGreaterThan(0);
      for (const f of liste) {
        expect(f.id, k).toMatch(/^[a-z0-9_:.#|-]{3,190}$/i);
        expect(f.inhaber.length, k).toBeGreaterThan(0);
        for (const p of f.inhaber) expect(BUERO, `${k}:${p}`).toContain(p);
        if (f.frist !== null) expect(f.frist, k).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        if ("stunden" in f.daten) expect(Number.isFinite(f.daten.stunden), k).toBe(true);
        expect(JSON.stringify(f), k).not.toMatch(/Erika|Max Erfunden|€|5000|180|potenzial|betrag/i);
      }
    }
  });
  it("les valeurs : mesurées quand la durée est lue, geschätzt sinon ; ce qui n'est pas ouvert ne part pas", () => {
    BEIDE();
    const ks = plausibilitaetKonstate(QUELLEN.kraftstoff);
    expect(ks).toHaveLength(1);
    expect(ks[0]).toMatchObject({ frist: "2026-12-15", inhaber: ["kraftstoff"], schwere: "orange", daten: { stunden: 8.5 } });
    expect(ks[0].daten.geschaetzt).toBeUndefined();
    expect(fahrgemeinschaftKonstate(QUELLEN.fg)).toEqual([expect.objectContaining({ frist: "2026-12-14", inhaber: ["fahrgemeinschaft"], daten: expect.objectContaining({ stunden: 24, geschaetzt: true }) })]);
    expect(unterkunftKonstate(QUELLEN.uk)).toEqual([expect.objectContaining({ frist: "2026-12-15", daten: expect.objectContaining({ anzahl: 2, stunden: 16, geschaetzt: true }) })]);
    const mat = materialKonstate(QUELLEN.mat, HEUTE);
    expect(mat).toHaveLength(1);
    expect(mat[0]).toMatchObject({ frist: "2026-12-20", inhaber: ["material"], schwere: "orange" });
    expect(mat[0].daten.stunden).toBeUndefined();   // le radar ne relie pas l'article aux Schichten : pas d'heure inventée
    const st = statistikKonstate(QUELLEN.stat, HEUTE);
    expect(st.map((x) => x.titel)).toEqual(["Maßnahme überfällig · Baustelle Nord · In Prüfung"]);
    expect(st[0].inhaber).toEqual(["kraftstoff", "statistiker"]);
    expect(notationKonstate(QUELLEN.notation)).toEqual([expect.objectContaining({ titel: "Notenvorschläge offen · 2", frist: "2026-12-16", daten: { text: "Notenvorschläge offen", anzahl: 2, stunden: 0 } })]);
    const pj = projektierungKonstate(QUELLEN.proj);
    expect(pj).toHaveLength(2);
    expect(pj[0]).toMatchObject({ frist: "2026-12-14", schwere: "rot", inhaber: ["einsatzleiter", "projektmanager"], daten: { stunden: 16 } });
    expect(pj[1].daten).toMatchObject({ stunden: 8, geschaetzt: true });
    expect(schichtStunden("22:00–06:00")).toBe(8);
    expect(schichtStunden("")).toBeNull();
  });
  it("non mesuré → null (rien ne part) ; AN : la file reçoit les heures en jeu", async () => {
    BEIDE();
    expect(plausibilitaetKonstate(null)).toBeNull();
    expect(projektierungKonstate({})).toBeNull();
    expect(statistikKonstate([], "kein-tag")).toBeNull();
    const rpc = vi.fn(async () => ({ neu: 1 }));
    await assistentAbgleichen("projektierung_besetzung", projektierungKonstate(QUELLEN.proj), { rpc, an: sinneAn });
    const [name, args] = rpc.mock.calls[0];
    expect(name).toBe("zwilling_fakten_melden");
    expect(args.p_fakten[0]).toMatchObject({ herkunft: "projektierung_besetzung", frist: "2026-12-14", katalog_id: "c9b1068d9e", daten: { stunden: 16 } });
    expect(args.p_fakten[0].id).not.toContain("4711");
  });
});

describe("③ Lohn-Prüfassistent : { code, rôle } seulement", () => {
  it("aucun montant, aucun nom, aucun compte ; codes inconnus ignorés", () => {
    BEIDE();
    const punkte = [{ typ: "doppelte_stunden", name: "Erika Erfunden", maId: "m1", schwere: "hoch", text: "2 × 8 h" },
      { typ: "doppelte_stunden", name: "Max Erfunden", maId: "m2" }, { typ: "vorschuss_offen", name: "Erika Erfunden", anzahl: 350 }, { typ: "gibts_nicht" }];
    const k = lohnPruefKonstate(punkte, PRUEF_URSACHE);
    expect(k).toEqual([
      { id: "ursache:doppelte_stunden", regel: "lohn_pruefung", titel: "Lohn-Prüfung · Doppelte Stunden am selben Tag", schwere: "info", inhaber: ["einsatzleiter"], daten: { ursache: "doppelte_stunden", rolle: ["einsatzleiter"] } },
      { id: "ursache:vorschuss_offen", regel: "lohn_pruefung", titel: "Lohn-Prüfung · Vorschuss noch offen", schwere: "info", inhaber: ["lohn"], daten: { ursache: "vorschuss_offen", rolle: ["lohn"] } },
    ]);
    expect(JSON.stringify(k)).not.toMatch(/Erika|Max|"m1"|"m2"|350|"frist"|"stunden"|maId|anzahl/);
  });
});

// une chaîne inventée : un noyau, deux étapes à soi, une assignée
const DEF = () => ketteDefinition({ code: "neuer_auftrag", label: "x", schritte: [
  { nr: 1, code: "kern", tor: "t", bereich: "kette", umkehrbar: true, kern: true },
  { nr: 2, code: "zwei", tor: "t", bereich: "kette", umkehrbar: true },
  { nr: 3, code: "drei", tor: "t", bereich: "kette", umkehrbar: true },
  { nr: 4, code: "vier", tor: "t", bereich: "kette", umkehrbar: true, zugewiesen: true },
] });
const HAND = { an: true, kette: { "neuer_auftrag#1": { stufe: 1 }, "neuer_auftrag#2": { stufe: 3, katalog_id: "37130478e9" }, "neuer_auftrag#3": { stufe: 2, katalog_id: "c924b20355" }, "neuer_auftrag#4": { stufe: 4 } } };

describe("④ une seule main", () => {
  it("le oui unique couvre le noyau et la ligne au niveau 3 ; la ligne au niveau 2 attend son oui, et le dit", () => {
    const def = DEF();
    const s = sammelFreigabe(def, { darfBereich: () => true, hand: HAND });
    expect(s.freigegeben).toEqual(["kern", "zwei"]);
    expect(s.eigenesJa).toEqual(["drei", "vier"]);   // « vier » est assignée : jamais couverte d'ici, même au niveau 4
    const v = kettenVorschau(def, { darfBereich: () => true, hand: HAND });
    const st = Object.fromEntries(v.schritte.map((x) => [x.code, x]));
    expect(st.kern.hand).toBeUndefined();
    expect(st.zwei).toMatchObject({ braucht_eigenes_ja: false, hand: { stufe: 3, noetig: 3, grund: HAND_WORT.gedeckt } });
    expect(st.drei).toMatchObject({ braucht_eigenes_ja: true, hand: { stufe: 2, noetig: 3, grund: HAND_WORT.wartet } });
    expect(handDeckt(HAND, def, def.schritte[3])).toBe(false);
    // sans droit sur le domaine : rien n'est couvert, quel que soit le niveau
    expect(sammelFreigabe(def, { darfBereich: () => false, hand: HAND }).freigegeben).toEqual([]);
  });
  it("lecture une fois (cache) ; mesure : clé du dossier hachée, une fois", async () => {
    KARTE.an.add(SINNE_SCHALTER);
    const rpc = vi.fn(async (n) => (n === "zwilling_eine_hand_lesen" ? { kette: { "abwesenheit#2": { stufe: 2 } }, dauerauftrag: { stufe: 1 } } : { gemessen: true }));
    const a = await eineHandLesen({ rpc });
    const b = await eineHandLesen({ rpc });
    expect(a).toEqual(b);
    expect(rpc).toHaveBeenCalledTimes(1);
    await eineHandMessen("abwesenheit", 2, "abwesenheit:s1:erika erfunden", 4, "erledigt", { rpc });
    await eineHandMessen("abwesenheit", 2, "abwesenheit:s1:erika erfunden", 4, "erledigt", { rpc });
    expect(rpc).toHaveBeenCalledTimes(2);
    const args = rpc.mock.calls[1][1];
    expect(args).toMatchObject({ p_element: "abwesenheit#2", p_ergebnis: "ausgefuehrt" });
    expect(args.p_schluessel).toMatch(/^[0-9a-f]{16}\|abwesenheit#2\|4$/);
    expect(await eineHandMessen("abwesenheit", 2, "x", 5, "zu_genehmigen", { rpc })).toBeNull();
  });
  it("Dauerauftrag : la préparation « wartet auf Ja » sous le niveau 4, avec la raison", async () => {
    KARTE.an.add(SINNE_SCHALTER);
    expect(dauerauftragHand({ an: true, dauerauftrag: { stufe: 1 } })).toEqual({ stufe: 1, noetig: 4, darf: false, grund: HAND_WORT.allein });
    const liste = [{ dauerauftragId: "d1", stand: "wartet_auf_ja", satz: "LN vorbereiten" }, { dauerauftragId: "d2", stand: "ja" }];
    const neu = await mitEinerHand(liste, { lesen: async () => ({ an: true, kette: {}, dauerauftrag: { stufe: 2 } }) });
    expect(neu[0].hand).toMatchObject({ stufe: 2, darf: false });
    expect(neu[1].hand).toBeUndefined();
  });
});

describe("⑤ Vorausblick", () => {
  const W = (monday, n) => ({ monday, n });
  const WEEKS = [W("2026-10-19", 20), W("2026-10-26", 21), W("2026-11-02", 19), W("2026-11-09", 20), W("2026-11-16", 22), W("2026-11-23", 20), W("2026-11-30", 21), W("2026-12-07", 48), W("2026-12-14", 5)];
  it("LV : une alarme par Los, la prévision marquée geschätzt", () => {
    const lv = lvMitSchaetzung(lvBisEnde({ meldungen: [
      { id: "lv-alarm:p1:l1:jetzt:projektmanager", titel: "Projekt A · Los 1: Alarm — Nachtrag beantragen", prioritaet: "wichtig" },
      { id: "lv-alarm:p1:l1:jetzt:chefin", titel: "Projekt A · Los 1: Alarm — Nachtrag beantragen", prioritaet: "wichtig" },
      { id: "lv-alarm:p2:l3:prognose:projektmanager", titel: "Projekt B · Los 3: Prognose — NT einplanen", prioritaet: "info" }] }));
    expect(lv.alarme.map((a) => [a.id, a.geschaetzt])).toEqual([["lv-alarm:p1:l1:jetzt", false], ["lv-alarm:p2:l3:prognose", true]]);
  });
  it("l'inhabituel : la série s'arrête à la semaine en cours ; trois semaines se mesurent aussi (ordre du 24.12) ; aucune → « zu wenig Verlauf »", () => {
    const p = planReihe(WEEKS, HEUTE, (w) => w.n);
    expect(p).toHaveLength(8);
    expect(p.at(-1)).toMatchObject({ titel: `KW ${kwVon("2026-12-07")}`, wert: 48, gemessen: true });
    const u = ungewoehnlich(p);
    expect(u.stand).toBe("gemessen");
    expect(u.ausreisser.map((a) => a.titel)).toEqual(["KW 50"]);
    expect(ungewoehnlich(planReihe(WEEKS.slice(0, 3), HEUTE, (w) => w.n))).toMatchObject({ stand: "gemessen" });
    expect(ungewoehnlich([]).stand).toBe(ZU_WENIG_VERLAUF);
    expect(planReihe(null, HEUTE, (w) => w.n)).toBeNull();
  });
  it("AUS : le calcul et la carte d'hier ; AN : deux parties de plus, la marque « geschätzt » visible", () => {
    const fab = { prognose: () => null, vorschau: () => null };
    expect(Object.keys(vorausblickRechnen({ weeks: WEEKS }, fab))).toEqual(["abdeckung", "ablauf"]);
    KARTE.an.add("zwilling:ablauf_kontrolle_1213");
    const START = vorausblickRechnen({ weeks: WEEKS }, fab);
    const alt = r(h(Vorausblick, { start: START }));
    expect(alt).not.toContain("data-teil=\"lv\"");
    const an = vorausblickRechnen({ weeks: WEEKS }, { ...fab, jetzt: new Date("2026-12-13T10:00:00Z"), zaehlen: (w) => w.n,
      lvDaten: { projekte: [] }, lvTracker: () => ({ meldungen: [{ id: "lv-alarm:p2:l3:prognose:projektmanager", titel: "Projekt B · Los 3: Prognose — NT einplanen", prioritaet: "info" }] }) });
    const html = r(h(Vorausblick, { start: an }));
    expect(html).toContain("data-teil=\"lv\"");
    expect(html).toContain("geschätzt");
    expect(html).toContain("data-teil=\"ungewoehnlich\"");
    expect(html).toContain("KW 50");
    expect(html).not.toMatch(/<select|type="date"/);
  });
});
