// PLANSPIEL 1222 · VILLE-PROPAGATION, lot 2 — les chaînes de l'app dans la ville (ligne 5.6). Données inventées.
import { describe, it, expect, vi } from "vitest";
import { KETTEN_DEFINITIONEN, definitionVon } from "../../../../../../lib/ketten/repository.js";
import { SCHRITT_WORT } from "../../../../../ketten/wortlaut.js";
import { KETTEN, KETTE_ORT, halte, kettenLinien, kurzId, kettenBilden, kettenPassiert } from "../ketten.js";
import { kettenLesen, KETTEN_SCHLUESSEL } from "../lesen.js";
import { PROFIL_NAME } from "../orte.js";

const L = { gelesen: true, darf: { plan: true } };
const AM = "2026-12-22T08:00:00.000Z";
const kette = (code, fertig = 0, extra = {}) => ({ id: `${code}:x1`, kette: code, kontext: { baustelle: "Probeheim Strecke", name: "Person Geheim", abwesender: "Person Geheim", ersatz: "Person Zwei" }, abgebrochen: null, eroeffnetAm: AM, eroeffnetRolle: "chefin",
  schritte: KETTEN_DEFINITIONEN[code].schritte.map((s, i) => ({ code: s.code, stand: i < fertig ? "erledigt" : "offen", rang: 0, freigabe: null, ergebnis: null, am: i < fertig ? AM : null })), ...extra });
const todo = (id, code, status) => ({ id: `kette:${id}:${code}`, status });
const bild = (l, o = {}) => kettenBilden({ ketten: l, todos: o.todos === undefined ? [] : o.todos, beobachtet: o.beobachtet }, { profil: o.profil || "chefin", L: o.L || L });

describe("les chaînes = celles du code du jour", () => {
  it("mêmes codes, mêmes étapes, mêmes porteurs que KETTEN_DEFINITIONEN ; un lieu, un nom, des mots pour chacune", () => {
    expect(KETTEN.map((k) => k.code).sort()).toEqual(Object.keys(KETTEN_DEFINITIONEN).sort()); expect(KETTEN).toHaveLength(10);
    for (const k of KETTEN) {
      const def = KETTEN_DEFINITIONEN[k.code]; expect(KETTE_ORT[k.code], k.code).toBeTruthy(); expect(k.ort).toMatch(/^(g[1-7]|bed\.\w+|prof\.\w+)$/);
      expect(k.schritte.map((s) => s.code)).toEqual(def.schritte.map((s) => s.code));
      k.schritte.forEach((s, i) => { expect(s.text).toBe(SCHRITT_WORT[def.schritte[i].label]); expect(s.wer[0] || null).toBe(def.schritte[i].traeger || null); s.wer.forEach((p) => expect(PROFIL_NAME[p], p).toBeTruthy()); });
    }
  });
  it("le trajet passe d'un porteur au suivant ; étapes voisines du même porteur : un seul arrêt ; deux porteurs : deux traits", () => {
    const na = KETTEN.find((k) => k.code === "neuer_auftrag");
    expect(kettenLinien(na).map((l) => [l.von, l.nach, l.text])).toEqual([["g1", "prof.einsatzleiter", "1"], ["prof.einsatzleiter", "prof.projektmanager", "2"], ["prof.projektmanager", "prof.einsatzleiter", "3"], ["prof.einsatzleiter", "prof.material", "4"], ["prof.material", "prof.unterkunft", "5"], ["prof.unterkunft", "prof.einsatzleiter", "6"], ["prof.einsatzleiter", "prof.fuhrpark", "7"]]);
    const ab = KETTEN.find((k) => k.code === "abwesenheit"); expect(halte(ab)[0]).toEqual({ orte: ["g2"], nr: [1, 2, 3, 4] });
    expect(kettenLinien(ab).slice(0, 2).map((l) => l.nach)).toEqual(["prof.unterkunft", "prof.fahrgemeinschaft"]);
    expect(kettenLinien(KETTEN.find((k) => k.code === "aufnahme")).map((l) => l.text)).toEqual(["1–3", "4", "5"]);
    for (const k of KETTEN) expect(kettenLinien(k).length, k.code).toBeGreaterThan(0);
  });
});

describe("ce qui court", () => {
  it("rien d'accepté : elle attend celui qui l'a ouverte ; étape posée : elle attend le porteur ; tâche faite : la suivante", () => {
    const id = "neuer_auftrag:x1";
    expect(bild([kette("neuer_auftrag")])[0]).toMatchObject({ jetzt: 1, von: 7, wer: ["chefin"], art: "freigabe", wo: "Probeheim Strecke" });
    expect(bild([kette("neuer_auftrag", 1)])[0]).toMatchObject({ jetzt: 1, wer: ["einsatzleiter"], art: "antwort", ungelesen: false });
    expect(bild([kette("neuer_auftrag", 2)], { todos: [todo(id, "baustelle_anlegen", "erledigt")] })[0]).toMatchObject({ jetzt: 2, wer: ["projektmanager"] });
  });
  it("tâches pas lues : dit, jamais compté comme fait ; interrompue, finie ou funktion_folge : absente", () => {
    expect(bild([kette("neuer_auftrag", 1)], { todos: null })[0].ungelesen).toBe(true);
    const fertig = kette("audit_probe", 4), todos = KETTEN_DEFINITIONEN.audit_probe.schritte.map((s) => todo(fertig.id, s.code, "geprueft"));
    expect(bild([fertig], { todos })).toEqual([]);
    expect(bild([kette("aufnahme", 0, { abgebrochen: { am: AM } }), { id: "funktion_folge:x", kette: "funktion_folge", schritte: [] }])).toEqual([]);
  });
  it("jamais un nom de personne ; sans droit Plan ou sans lecture : null, pas 0", () => {
    const alles = [kette("aufnahme", 1), kette("abwesenheit", 2)]; for (const k of alles) k.id += ":person geheim";
    const j = JSON.stringify(bild(alles)); expect(j).not.toMatch(/person (geheim|zwei)/i); expect(j).toContain("den Ersatz"); expect(kurzId("a")).not.toBe(kurzId("b"));
    expect(bild(alles, { L: { gelesen: true, darf: { plan: false } } })).toBe(null); expect(kettenBilden(null, { profil: "chefin", L })).toBe(null); expect(bild([])).toEqual([]);
  });
  it("un métier ne voit que les chaînes où une étape est à lui", () => {
    const l = [kette("neuer_auftrag", 1), kette("erneuerung_tuev", 1)];
    expect(bild(l, { profil: "fuhrpark" }).map((k) => k.code)).toEqual(["erneuerung_tuev", "neuer_auftrag"]); expect(bild(l, { profil: "einsatzleiter" })).toHaveLength(2); expect(bild(l, { profil: "kraftstoff" })).toEqual([]);
  });
  it("la carte : l'étape qui attend en avant, les autres en retrait", () => {
    const k = bild([kette("neuer_auftrag", 2)], { todos: [todo("neuer_auftrag:x1", "baustelle_anlegen", "erledigt")] })[0];
    expect(kettenLinien(k).filter((l) => !l.leise).map((l) => [l.nach, l.art, l.text])).toEqual([["prof.projektmanager", "handelt", "2"]]);
  });
  it("entre deux lectures : ouverte, passée au suivant, finie ; première lecture : rien", () => {
    const a = [{ id: "a", jetzt: 1 }, { id: "b", jetzt: 2 }], b = [{ id: "a", jetzt: 2 }, { id: "c", jetzt: 1 }];
    expect(kettenPassiert(a, b, { b: "abbruch" }).map((x) => [x.art, x.k.id])).toEqual([["neu", "c"], ["weiter", "a"], ["abbruch", "b"]]); expect(kettenPassiert(a, [], { a: "fertig" }).map((x) => [x.art, x.k.id])).toEqual([["fertig", "a"]]); expect(kettenPassiert(undefined, b)).toEqual([]); expect(kettenPassiert(a, a)).toEqual([]);
  });
});

describe("la lecture", () => {
  const tor = (o) => async () => ({ lies: async () => ({ wert: o.ketten, gefallen: o.gefallen || null }), def: definitionVon, stand: o.stand || vi.fn(async () => ({})), todos: async () => (o.todos === null ? null : { todos: o.todos || [] }) });
  it("panne : null ; rien : liste vide ; seules les dix chaînes sont gardées", async () => {
    expect(await kettenLesen({ tor: tor({ ketten: null, gefallen: "netz" }) })).toBe(null);
    expect((await kettenLesen({ tor: tor({ ketten: null }) })).ketten).toEqual([]);
    expect((await kettenLesen({ tor: tor({ ketten: [kette("aufnahme"), { id: "f", kette: "funktion_folge" }, kette("audit_probe", 0, { abgebrochen: {} })] }) })).ketten.map((k) => k.kette)).toEqual(["aufnahme"]);
  });
  it("la réponse du remplaçant vient de la porte de l'app, et seulement quand elle manque", async () => {
    const stand = vi.fn(async () => ({ beobachtet: { bestaetigung_erhalten: false } }));
    const r = await kettenLesen({ tor: tor({ ketten: [kette("abwesenheit", 2), kette("neuer_auftrag", 1)], stand }) });
    expect(stand.mock.calls).toEqual([["abwesenheit:x1"]]);
    const k = kettenBilden(r, { profil: "chefin", L }).find((x) => x.code === "abwesenheit"); expect(k).toMatchObject({ jetzt: 2, ungelesen: false });
  });
  it("les clés qui sonnent : chaînes, tâches, confirmations", () => {
    for (const k of ["state:ketten", "state:koordination", "state:conf", "state:conf2"]) expect(KETTEN_SCHLUESSEL.test(k)).toBe(true); expect(KETTEN_SCHLUESSEL.test("state:lohn")).toBe(false);
  });
});
