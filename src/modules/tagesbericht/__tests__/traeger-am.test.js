// ============================================================
//  TAGESBERICHT · D2 — BANC PUR DE traegerAm (étape D « fonctions vivantes », clé tagesbericht:vertretung ;
//  concept v7 §4 D, axe T3 §2.1–2.2, §2.5, §2.6 ; contrat N4).
//  Un cas nommé par règle et par refus :
//   ① absent = fenêtre, ou statut du jour urlaub/krank/frei, ou compte inactif — JAMAIS le module Abwesenheit (P6) ;
//   ② titulaire présent → haupt ; ③ remplaçants par rang, « Kann nicht » → rang suivant ; ④ un seul porteur, sinon
//   ungedeckt ; ⑤ deux haupt seulement pour une fonction partagée (Q6) ; ⑥ fenêtre future, ouverte, archivée ;
//   ⑦ week-end et fériés RP ; ⑧ fonction archivée (N4), affectation archivée ou close ; ⑨ les aides (période,
//   « zu vertreten », tuile GF) ; ⑩ NON-FUITE : ce que reçoit un remplaçant ; ⑪ refus d'écriture (fenêtre, rang,
//   deux haupt, case geteilt) ; ⑫ pureté (aucun import paie, aucune horloge).
//  Données inventées (uuid de démo), aucun nom.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  traegerAm, traegerZeitraum, abwesendAm, vertretungenAm, zuVertretenAm, zuVertretenZeitraum, ungedecktZeitraum, zuMelden,
  werktagRP, rangVon, fensterPruefen, fensterRueckwirkend, zuordnungPruefen, geteiltPruefen, tageVonBis, VERTRETUNG_TEXTE, TRAEGER_ARTEN, RANG_MAX,
} from "../traegerAm.js";
import { STATUS, STATUS_KEYS, STATUS_OHNE_BERICHT } from "../konstanten.js";

const p = (n) => `7b000000-0000-4000-8000-0000000d000${n}`;
const A = p(1), B = p(2), C = p(3), D = p(4), E = p(5);
const zu = (id, profil_id, funktion_id, art, extra = {}) => ({ id: `z${id}`, profil_id, funktion_id, art, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false, ...extra });
const MO = "2026-11-30", DI = "2026-12-01", MI = "2026-12-02", DO = "2026-12-03", FR = "2026-12-04", SA = "2026-12-05", SO = "2026-12-06";

/** Le monde de référence. abrechnung : B titulaire, A rang 1, D rang 2 · disposition (partagée) : A et D titulaires,
 *  B rang 1 · verwaltung : C titulaire, D rang 1 · vakant : sans titulaire, B rang 1 · archiv : archivée le 01.12. */
function welt(extra = {}) {
  return {
    funktionen: [
      { id: "abrechnung" }, { id: "disposition", geteilt: true }, { id: "verwaltung" }, { id: "vakant" },
      { id: "archiv", archiviert_am: "2026-12-01T10:00:00.000Z" },
    ],
    zuordnungen: [
      zu(1, B, "abrechnung", "haupt"), zu(2, A, "abrechnung", "vertretung", { rang: 1 }), zu(3, D, "abrechnung", "vertretung", { rang: 2 }),
      zu(4, A, "disposition", "haupt"), zu(5, D, "disposition", "haupt"), zu(6, B, "disposition", "vertretung", { rang: 1 }),
      zu(7, C, "verwaltung", "haupt"), zu(8, D, "verwaltung", "vertretung", { rang: 1 }),
      zu(9, B, "vakant", "vertretung", { rang: 1 }),
      zu(10, C, "archiv", "haupt"), zu(11, A, "archiv", "vertretung", { rang: 1 }),
    ],
    fenster: [], tage: [], kannNicht: [], raenge: [],
    ...extra,
  };
}
const fenster = (profil_id, von, bis, extra = {}) => ({ id: `f-${profil_id.slice(-1)}-${von}`, profil_id, von, bis, ...extra });
const tag = (profil_id, datum, status) => ({ profil_id, datum, status });

describe("① absent : fenêtre, statut du jour, compte inactif — jamais le module Abwesenheit", () => {
  it("titulaire présent (aucune fenêtre, aucun statut) : il porte, art haupt, rang null", () => {
    expect(traegerAm("abrechnung", MO, welt())).toEqual({ traeger: B, art: "haupt", rang: null, geteilt: false, werktag: true, inKraft: true, konflikt: false });
  });
  it("titulaire absent par sa FENÊTRE → le remplaçant de rang 1", () => {
    const r = traegerAm("abrechnung", MO, welt({ fenster: [fenster(B, MO, FR)] }));
    expect(r).toMatchObject({ traeger: A, art: "vertretung", rang: 1 });
  });
  it.each(STATUS_OHNE_BERICHT.map((s) => [s]))("titulaire absent par son statut du jour « %s » → rang 1", (status) => {
    expect(traegerAm("abrechnung", MO, welt({ tage: [tag(B, MO, status)] }))).toMatchObject({ traeger: A, art: "vertretung", rang: 1 });
  });
  it.each(STATUS_KEYS.filter((k) => !STATUS_OHNE_BERICHT.includes(k)).map((s) => [s]))("refus · le statut « %s » ne rend PAS absent", (status) => {
    expect(traegerAm("abrechnung", MO, welt({ tage: [tag(B, MO, status)] }))).toMatchObject({ traeger: B, art: "haupt" });
  });
  it("le statut d'un AUTRE jour ne compte pas", () => {
    expect(traegerAm("abrechnung", MO, welt({ tage: [tag(B, DI, "krank")] }))).toMatchObject({ traeger: B, art: "haupt" });
  });
  it("compte inactif (titulaire parti) : compte comme absent → rang 1", () => {
    expect(traegerAm("abrechnung", MO, welt({ inaktiv: [B] }))).toMatchObject({ traeger: A, art: "vertretung", rang: 1 });
    expect(traegerAm("abrechnung", MO, welt({ inaktiv: new Set([B]) }))).toMatchObject({ traeger: A });
  });
  it("refus · P6 = NON : une absence du module Abwesenheit (Antrag accordé, catégorie) glissée dans le monde est IGNORÉE", () => {
    const w = welt({
      abwesenheiten: [{ profil_id: B, von: MO, bis: FR, kategorie: "urlaub", status: "genehmigt" }],
      antraege: [{ maId: B, von: MO, bis: FR, art: "Krank", status: "genehmigt" }],
    });
    expect(traegerAm("abrechnung", MO, w)).toMatchObject({ traeger: B, art: "haupt" });
    expect(abwesendAm(B, MO, w)).toBe(false);
  });
  it("abwesendAm rend un booléen, jamais la raison", () => {
    const w = welt({ fenster: [fenster(B, MO, MO)], tage: [tag(C, MO, "krank")] });
    expect(abwesendAm(B, MO, w)).toBe(true);
    expect(abwesendAm(C, MO, w)).toBe(true);
    expect(abwesendAm(A, MO, w)).toBe(false);
    expect(abwesendAm(null, MO, w)).toBe(false);
    expect(abwesendAm(B, "kein-datum", w)).toBe(false);
  });
});

describe("② ③ ④ le porteur : titulaire, puis remplaçants par rang, sinon ungedeckt", () => {
  it("rang 2 quand le rang 1 est lui-même absent", () => {
    const r = traegerAm("abrechnung", MO, welt({ fenster: [fenster(B, MO, FR), fenster(A, MO, MO)] }));
    expect(r).toMatchObject({ traeger: D, art: "vertretung", rang: 2 });
  });
  it("rang 2 quand le rang 1 dit « Kann nicht vertreten » — ce jour et cette fonction seulement", () => {
    const w = welt({ fenster: [fenster(B, MO, FR)], kannNicht: [{ funktion_id: "abrechnung", datum: MO, profil_id: A }] });
    expect(traegerAm("abrechnung", MO, w)).toMatchObject({ traeger: D, art: "vertretung", rang: 2 });
    expect(traegerAm("abrechnung", DI, w)).toMatchObject({ traeger: A, rang: 1 });
    // le « Kann nicht » d'une autre fonction ne compte pas
    const w2 = welt({ fenster: [fenster(B, MO, FR)], kannNicht: [{ funktion_id: "verwaltung", datum: MO, profil_id: A }] });
    expect(traegerAm("abrechnung", MO, w2)).toMatchObject({ traeger: A, rang: 1 });
  });
  it("le rang 2 dit aussi « Kann nicht » → ungedeckt (un seul porteur effectif, ou aucun)", () => {
    const w = welt({ fenster: [fenster(B, MO, FR)], kannNicht: [{ funktion_id: "abrechnung", datum: MO, profil_id: A }, { funktion_id: "abrechnung", datum: MO, profil_id: D }] });
    expect(traegerAm("abrechnung", MO, w)).toEqual({ traeger: null, art: "ungedeckt", rang: null, geteilt: false, werktag: true, inKraft: true, konflikt: false });
  });
  it("titulaire et tous les remplaçants absents → ungedeckt, la tuile GF s'allume (zuMelden)", () => {
    const r = traegerAm("verwaltung", MO, welt({ fenster: [fenster(C, MO, FR), fenster(D, MO, FR)] }));
    expect(r).toMatchObject({ traeger: null, art: "ungedeckt" });
    expect(zuMelden(r)).toBe(true);
  });
  it("le rang se lit sur la zuordnung, sinon dans `raenge` (par id, puis fonction+personne) ; les sans-rang viennent après", () => {
    const zuordnungen = [zu(1, B, "abrechnung", "haupt"), zu(2, A, "abrechnung", "vertretung", { gueltig_ab: "2025-01-01" }), zu(3, D, "abrechnung", "vertretung")];
    const w = { zuordnungen, fenster: [fenster(B, MO, MO)], raenge: [{ zuordnung_id: "z3", funktion_id: "abrechnung", profil_id: D, rang: 1 }] };
    expect(traegerAm("abrechnung", MO, w)).toMatchObject({ traeger: D, rang: 1 });
    expect(rangVon(zuordnungen[2], w.raenge)).toBe(1);
    expect(rangVon(zuordnungen[1], [{ funktion_id: "abrechnung", profil_id: A, rang: 4 }])).toBe(4);
    expect(rangVon({ rang: 0 }, [])).toBeNull();
    // sans aucun rang : le plus ancien début d'abord
    expect(traegerAm("abrechnung", MO, { zuordnungen, fenster: [fenster(B, MO, MO)] })).toMatchObject({ traeger: A, rang: null });
  });
  it("un même remplaçant sur deux lignes : une seule candidature, au plus petit rang", () => {
    const w = welt({ fenster: [fenster(B, MO, MO)] });
    w.zuordnungen.push(zu(20, D, "abrechnung", "vertretung", { rang: 5 }));
    w.kannNicht = [{ funktion_id: "abrechnung", datum: MO, profil_id: A }];
    expect(traegerAm("abrechnung", MO, w)).toMatchObject({ traeger: D, rang: 2 });
  });
  it("le remplaçant qui est aussi titulaire de la fonction n'est pas candidat (il est absent comme titulaire)", () => {
    const w = welt({ fenster: [fenster(B, MO, MO)] });
    w.zuordnungen.push(zu(21, B, "abrechnung", "vertretung", { rang: 1, gueltig_ab: "2025-01-01" }));
    expect(traegerAm("abrechnung", MO, w).traeger).not.toBe(B);
  });
  it("fonction sans titulaire (poste vacant) : rang 1 chaque jour ouvré ; sans remplaçant → ungedeckt permanent", () => {
    expect(traegerAm("vakant", MO, welt())).toMatchObject({ traeger: B, art: "vertretung", rang: 1 });
    // D1 (tagesbericht_traeger_am) : une fonction inconnue → null, pas un « ungedeckt »
    expect(traegerAm("inconnue", MO, welt())).toBeNull();
  });
  it("chaque jour d'une période : exactement un résultat, un porteur au plus, l'art parmi les trois", () => {
    const w = welt({ fenster: [fenster(B, DI, MI)], tage: [tag(B, DO, "urlaub")] });
    const reihe = traegerZeitraum("abrechnung", MO, SO, w);
    expect(reihe.map((r) => r.datum)).toEqual([MO, DI, MI, DO, FR, SA, SO]);
    for (const r of reihe) expect(TRAEGER_ARTEN).toContain(r.art);
    expect(reihe.map((r) => [r.traeger, r.art])).toEqual([[B, "haupt"], [A, "vertretung"], [A, "vertretung"], [A, "vertretung"], [B, "haupt"], [B, "haupt"], [B, "haupt"]]);
  });
});

describe("⑤ fonction partagée (Q6) : deux titulaires seulement avec la case", () => {
  it("partagée, un titulaire absent : l'autre porte, aucun remplaçant n'est appelé", () => {
    const r = traegerAm("disposition", MO, welt({ fenster: [fenster(A, MO, FR)] }));
    expect(r).toMatchObject({ traeger: D, art: "haupt", geteilt: true, rang: null });
  });
  it("partagée, TOUS les titulaires absents → « zu vertreten » : le rang 1", () => {
    const r = traegerAm("disposition", MO, welt({ fenster: [fenster(A, MO, FR)], tage: [tag(D, MO, "frei")] }));
    expect(r).toMatchObject({ traeger: B, art: "vertretung", rang: 1, geteilt: true });
  });
  it("partagée, les deux présents : un seul porteur rendu (le plus ancien, puis l'id), geteilt:true", () => {
    expect(traegerAm("disposition", MO, welt())).toMatchObject({ traeger: A, art: "haupt", geteilt: true });
  });
  it("refus · SANS la case, deux titulaires actifs le même jour → konflikt, ungedeckt (la GF corrige)", () => {
    const w = welt();
    w.zuordnungen.push(zu(30, E, "abrechnung", "haupt", { gueltig_ab: "2026-11-01" }));
    const r = traegerAm("abrechnung", MO, w);
    expect(r).toMatchObject({ traeger: null, art: "ungedeckt", konflikt: true, geteilt: false });
    expect(zuMelden(r)).toBe(true);
    // avant l'arrivée du second : pas de conflit
    expect(traegerAm("abrechnung", "2026-10-30", w)).toMatchObject({ traeger: B, konflikt: false });
  });
  it("un second titulaire INACTIF (parti) ne fait pas de conflit", () => {
    const w = welt({ inaktiv: [E] });
    w.zuordnungen.push(zu(30, E, "abrechnung", "haupt"));
    expect(traegerAm("abrechnung", MO, w)).toMatchObject({ traeger: B, art: "haupt", konflikt: false });
  });
});

describe("⑥ la fenêtre : future permise, ouverte, archivée", () => {
  it("une fenêtre FUTURE (2027) appelle le remplaçant ces jours-là, pas avant", () => {
    const w = welt({ fenster: [fenster(B, "2027-02-01", "2027-02-05")] });
    expect(traegerAm("abrechnung", "2027-02-03", w)).toMatchObject({ traeger: A, art: "vertretung", rang: 1 });
    expect(traegerAm("abrechnung", "2027-01-29", w)).toMatchObject({ traeger: B, art: "haupt" });
  });
  it("fenêtre « bis auf Weiteres » (bis null) : couvre tout jour à partir de von", () => {
    const w = welt({ fenster: [fenster(B, MO, null)] });
    expect(traegerAm("abrechnung", "2027-06-01", w)).toMatchObject({ traeger: A });
    expect(traegerAm("abrechnung", "2026-11-27", w)).toMatchObject({ traeger: B });
  });
  it("refus · une fenêtre ARCHIVÉE ne compte plus (archiviert ou archiviert_am)", () => {
    expect(traegerAm("abrechnung", MO, welt({ fenster: [fenster(B, MO, FR, { archiviert: true })] }))).toMatchObject({ traeger: B });
    expect(traegerAm("abrechnung", MO, welt({ fenster: [fenster(B, MO, FR, { archiviert_am: "2026-11-29T10:00:00Z" })] }))).toMatchObject({ traeger: B });
  });
  it("la fenêtre d'une autre personne ne rend pas le titulaire absent", () => {
    expect(traegerAm("abrechnung", MO, welt({ fenster: [fenster(C, MO, FR)] }))).toMatchObject({ traeger: B });
  });
});

describe("⑦ week-end et fériés RP : personne n'est appelé, rien à signaler", () => {
  it.each([["samedi", SA], ["dimanche", SO], ["Noël (RP)", "2026-12-25"], ["Fronleichnam (RP, un jeudi)", "2026-06-04"]])(
    "%s : titulaire absent → il reste le porteur, werktag:false, aucune tuile", (_n, d) => {
      const w = welt({ fenster: [fenster(B, "2026-06-01", "2026-12-31")] });
      const r = traegerAm("abrechnung", d, w);
      expect(r).toMatchObject({ traeger: B, art: "haupt", werktag: false, rang: null });
      expect(zuMelden(r)).toBe(false);
      expect(zuVertretenAm(A, d, w)).toEqual([]);
    });
  it("poste vacant un dimanche : ungedeckt mais jamais signalé", () => {
    const r = traegerAm("vakant", SO, welt());
    expect(r).toMatchObject({ traeger: null, art: "ungedeckt", werktag: false });
    expect(zuMelden(r)).toBe(false);
  });
  it("werktagRP : lundi–vendredi hors fériés RP", () => {
    expect([MO, FR, SA, SO, "2026-12-25", "2026-06-04", "2026-10-03", "x"].map(werktagRP)).toEqual([true, true, false, false, false, false, false, false]);
  });
  it("ungedecktZeitraum saute le week-end", () => {
    const w = welt({ fenster: [fenster(C, MO, SO), fenster(D, MO, SO)] });
    expect(ungedecktZeitraum(["verwaltung"], MO, SO, w).map((x) => x.datum)).toEqual([MO, DI, MI, DO, FR]);
  });
});

describe("⑧ archivage (N4) : fonction archivée, affectation archivée ou close", () => {
  it("fonction archivée le 01.12 (Berlin) : le jour même encore portée, le lendemain inKraft:false, ni porteur ni tuile", () => {
    const w = welt({ fenster: [fenster(C, MO, FR)] });
    expect(traegerAm("archiv", MO, w)).toMatchObject({ traeger: A, art: "vertretung", inKraft: true });
    expect(traegerAm("archiv", DI, w)).toMatchObject({ traeger: A, inKraft: true });
    const r = traegerAm("archiv", MI, w);
    expect(r).toMatchObject({ traeger: null, art: "ungedeckt", inKraft: false });
    expect(zuMelden(r)).toBe(false);
    expect(zuVertretenAm(A, MI, w)).toEqual([]);
    expect(ungedecktZeitraum(["archiv"], MO, FR, welt({ fenster: [fenster(C, MO, FR), fenster(A, MO, FR)] })).map((x) => x.datum)).toEqual([MO, DI]);
  });
  it("le jour de Berlin compte, pas le jour UTC : archivée le 01.12 à 23:30 UTC = le 02.12 à Berlin", () => {
    const w = welt();
    w.funktionen.find((f) => f.id === "archiv").archiviert_am = "2026-12-01T23:30:00.000Z";
    expect(traegerAm("archiv", MI, w)).toMatchObject({ traeger: C, inKraft: true });
    expect(traegerAm("archiv", DO, w)).toMatchObject({ inKraft: false });
  });
  it("fonction archivée sans date connue (forme Stamm, archiviert:true) : hors vigueur", () => {
    expect(traegerAm("x", MO, { funktionen: [{ id: "x", archiviert: true }], zuordnungen: [zu(1, B, "x", "haupt")] })).toMatchObject({ inKraft: false, traeger: null });
  });
  it("refus · une affectation archivée, ou close avant le jour, ne porte rien", () => {
    const w = welt();
    w.zuordnungen.find((z) => z.id === "z1").archiviert = true;
    expect(traegerAm("abrechnung", MO, w)).toMatchObject({ traeger: A, art: "vertretung" });
    const w2 = welt({ fenster: [fenster(B, MO, MO)] });
    w2.zuordnungen.find((z) => z.id === "z2").gueltig_bis = "2026-11-29";
    expect(traegerAm("abrechnung", MO, w2)).toMatchObject({ traeger: D, rang: 2 });
  });
  it("refus · un jour ou une fonction illisible : aucun porteur", () => {
    // D1 : argument manquant ou illisible → null (comme tagesbericht_traeger_am)
    expect(traegerAm("abrechnung", "31.12.2026", welt())).toBeNull();
    expect(traegerAm(null, MO, welt())).toBeNull();
    // un monde sans liste de fonctions : la fonction est réputée connue, personne ne la porte
    expect(traegerAm("abrechnung", MO, null)).toMatchObject({ traeger: null, art: "ungedeckt" });
  });
});

describe("⑨ les aides : période, « zu vertreten » d'une personne, tuile GF", () => {
  it("zuVertretenAm : les fonctions que la personne porte comme remplaçante ce jour", () => {
    const w = welt({ fenster: [fenster(B, MO, FR), fenster(C, MO, MO)] });
    // D1 (tagesbericht_zu_vertreten) : une fonction archivée n'y entre jamais, même avant son jour d'archivage
    expect(zuVertretenAm(A, MO, w)).toEqual([{ funktion_id: "abrechnung", datum: MO, rang: 1 }]);
    expect(zuVertretenAm(D, MO, w)).toEqual([{ funktion_id: "verwaltung", datum: MO, rang: 1 }]);
    // absent lui-même, B ne remplace rien ; présent, il porte le poste vacant
    expect(zuVertretenAm(B, MO, w)).toEqual([]);
    expect(zuVertretenAm(B, MO, welt())).toEqual([{ funktion_id: "vakant", datum: MO, rang: 1 }]);
  });
  it("vertretungenAm : aussi les fonctions « nicht dran » (zu_vertreten:false), jamais celles dont elle est titulaire", () => {
    const w = welt({ fenster: [fenster(B, MO, FR)] });
    expect(vertretungenAm(D, MO, w)).toEqual([
      { funktion_id: "abrechnung", datum: MO, rang: 2, zu_vertreten: false },
      { funktion_id: "verwaltung", datum: MO, rang: 1, zu_vertreten: false },
    ]);
    expect(vertretungenAm(A, MO, w).map((v) => v.funktion_id)).toEqual(["abrechnung"]);
  });
  it("zuVertretenZeitraum : jour par jour, triés", () => {
    const w = welt({ fenster: [fenster(B, DI, MI)], tage: [tag(B, FR, "krank")] });
    expect(zuVertretenZeitraum(A, MO, SO, w)).toEqual([
      { funktion_id: "abrechnung", datum: DI, rang: 1 }, { funktion_id: "abrechnung", datum: MI, rang: 1 }, { funktion_id: "abrechnung", datum: FR, rang: 1 },
    ]);
  });
  it("tageVonBis : bornes, période fausse ou trop longue → vide", () => {
    expect(tageVonBis(MO, MI)).toEqual([MO, DI, MI]);
    expect(tageVonBis(MI, MO)).toEqual([]);
    expect(tageVonBis("2026-01-01", "2027-12-31")).toEqual([]);
    expect(tageVonBis("x", MO)).toEqual([]);
  });
  it("ungedecktZeitraum : une ligne par jour ouvré non couvert, konflikt rapporté", () => {
    const w = welt({ fenster: [fenster(C, MO, DI), fenster(D, MO, MO)] });
    expect(ungedecktZeitraum(["verwaltung", "abrechnung"], MO, DI, w)).toEqual([{ funktion_id: "verwaltung", datum: MO, konflikt: false }]);
  });
});

describe("⑩ NON-FUITE : ce que reçoit un remplaçant (T3 §2.6)", () => {
  // le titulaire (B) est absent par chacune des sources ; les libellés de statut et les catégories d'absence
  const LIBELLES = [...STATUS_KEYS, ...STATUS.map((s) => s.label), "Abwesend", "abwesend", "Nicht verfügbar", "Krankmeldung", "Antrag", "kategorie", "quelle", "grund", "motiv"];
  const w = welt({
    fenster: [fenster(B, MO, DI, { quelle: "leitung", grund: "GEHEIM" })],
    tage: [tag(B, MI, "krank"), tag(B, DO, "urlaub"), tag(B, FR, "frei")],
  });
  it("zuVertretenAm / zuVertretenZeitraum : SEULEMENT funktion_id, datum, rang", () => {
    const r = zuVertretenZeitraum(A, MO, FR, w);
    expect(r).toHaveLength(5);
    for (const x of r) expect(Object.keys(x).sort()).toEqual(["datum", "funktion_id", "rang"]);
  });
  it("aucun libellé de statut d'autrui, aucune catégorie d'absence, aucune source, ni le titulaire, ni la fenêtre", () => {
    const json = JSON.stringify([zuVertretenZeitraum(A, MO, FR, w), ...[MO, DI, MI, DO, FR].map((d) => vertretungenAm(A, d, w))]);
    for (const mot of LIBELLES) expect(json, mot).not.toContain(mot);
    expect(json).not.toContain(B);
    expect(json).not.toContain("GEHEIM");
    expect(json).not.toContain(w.fenster[0].id);
  });
  it("vertretungenAm : SEULEMENT funktion_id, datum, rang, zu_vertreten", () => {
    for (const x of vertretungenAm(A, MI, w)) expect(Object.keys(x).sort()).toEqual(["datum", "funktion_id", "rang", "zu_vertreten"]);
  });
  it("le motif ne se déduit pas de la forme : krank, urlaub, frei et fenêtre rendent le MÊME objet", () => {
    const forme = (d) => JSON.stringify(zuVertretenAm(A, d, w).map(({ funktion_id, rang }) => ({ funktion_id, rang })));
    expect(new Set([MO, MI, DO, FR].map(forme)).size).toBe(1);
  });
});

describe("⑪ refus d'écriture : fenêtre, rang, deux titulaires, case geteilt (22023)", () => {
  const T = VERTRETUNG_TEXTE;
  it("fenêtre recevable : future, ouverte, de 400 jours pile", () => {
    expect(fensterPruefen({ von: "2027-03-01", bis: "2027-03-05" })).toBeNull();
    expect(fensterPruefen({ von: MO, bis: null })).toBeNull();
    expect(fensterPruefen({ von: "2026-01-01", bis: "2027-02-04" })).toBeNull();
  });
  it.each([
    ["von manquant", { von: null, bis: FR }, T.fensterDatum],
    ["von illisible", { von: "30.11.2026", bis: FR }, T.fensterDatum],
    ["bis illisible", { von: MO, bis: "2026-02-30" }, T.fensterDatum],
    ["bis avant von", { von: FR, bis: MO }, T.fensterReihe],
    ["plus de 400 jours", { von: "2026-01-01", bis: "2027-02-05" }, T.fensterLang],
  ])("refus · fenêtre %s → 22023", (_n, f, text) => {
    expect(fensterPruefen(f)).toEqual({ fehler: text, code: "22023" });
  });
  it("refus · chevauchement avec une autre fenêtre de la personne (ouverte comprise) → 22023 ; l'archivée et elle-même ne comptent pas", () => {
    const andere = [{ id: "f1", profil_id: B, von: MI, bis: DO }, { id: "f2", profil_id: B, von: "2027-01-01", bis: null }, { id: "f3", profil_id: B, von: MO, bis: FR, archiviert: true }];
    expect(fensterPruefen({ profil_id: B, von: MO, bis: MI }, { andere })).toEqual({ fehler: T.fensterUeberschneidung, code: "22023" });
    expect(fensterPruefen({ profil_id: B, von: "2027-06-01", bis: "2027-06-02" }, { andere })).toEqual({ fehler: T.fensterUeberschneidung, code: "22023" });
    expect(fensterPruefen({ profil_id: B, von: MO, bis: DI }, { andere })).toBeNull();
    expect(fensterPruefen({ id: "f1", profil_id: B, von: MI, bis: FR }, { andere })).toBeNull();
    expect(fensterPruefen({ profil_id: C, von: MI, bis: DO }, { andere })).toBeNull();
    expect(fensterPruefen({ profil_id: B, von: MI, bis: DO, archiviert: true }, { andere })).toBeNull();
  });
  it.each([["0", 0], ["négatif", -1], [`> ${RANG_MAX}`, RANG_MAX + 1], ["décimal", 1.5], ["texte", "2"]])("refus · rang %s → 22023", (_n, rang) => {
    expect(zuordnungPruefen(zu(40, E, "abrechnung", "vertretung", { rang }), { zuordnungen: welt().zuordnungen })).toEqual({ fehler: T.rangUngueltig, code: "22023" });
  });
  it("refus · un rang sur un titulaire (haupt) → 22023", () => {
    expect(zuordnungPruefen(zu(40, E, "abrechnung", "haupt", { rang: 1 }), {})).toEqual({ fehler: T.rangNurVertretung, code: "22023" });
  });
  it("refus · « Rang schon vergeben » : même rang, même fonction, périodes qui se recouvrent → 22023 ; sans recouvrement : accepté", () => {
    const { zuordnungen, funktionen } = welt();
    expect(zuordnungPruefen(zu(40, E, "abrechnung", "vertretung", { rang: 1 }), { zuordnungen, funktionen })).toEqual({ fehler: T.rangVergeben, code: "22023" });
    expect(zuordnungPruefen(zu(40, E, "abrechnung", "vertretung", { rang: 3 }), { zuordnungen, funktionen })).toBeNull();
    expect(zuordnungPruefen(zu(40, E, "abrechnung", "vertretung", { rang: 1, gueltig_ab: "2025-01-01", gueltig_bis: "2025-12-31" }), { zuordnungen, funktionen })).toBeNull();
    expect(zuordnungPruefen(zu(40, E, "verwaltung", "vertretung", { rang: 2 }), { zuordnungen, funktionen })).toBeNull();
    // sa propre ligne (même id) ne se bat pas contre elle-même
    expect(zuordnungPruefen(zu(2, A, "abrechnung", "vertretung", { rang: 1 }), { zuordnungen, funktionen, alt: zuordnungen[1] })).toBeNull();
  });
  it("refus · deux titulaires qui se recouvrent sur une fonction NON partagée → 22023 ; partagée : accepté", () => {
    const { zuordnungen, funktionen } = welt();
    expect(zuordnungPruefen(zu(41, E, "abrechnung", "haupt"), { zuordnungen, funktionen })).toEqual({ fehler: T.zweiHaupt, code: "22023" });
    expect(zuordnungPruefen(zu(41, E, "disposition", "haupt"), { zuordnungen, funktionen })).toBeNull();
    expect(zuordnungPruefen(zu(41, E, "abrechnung", "haupt", { gueltig_ab: "2025-01-01", gueltig_bis: "2025-12-31" }), { zuordnungen, funktionen })).toBeNull();
    expect(zuordnungPruefen(zu(41, E, "abrechnung", "haupt"), { zuordnungen, funktionen, inaktiv: [E] })).toBeNull();
  });
  it("clore, archiver ou ne rien élargir n'est JAMAIS refusé (le passé déjà écrit reste tel quel)", () => {
    const zuordnungen = [zu(1, B, "abrechnung", "haupt"), zu(2, E, "abrechnung", "haupt", { gueltig_ab: "2026-06-01" })];
    const alt = zuordnungen[1];
    expect(zuordnungPruefen({ ...alt, gueltig_bis: "2026-06-30" }, { zuordnungen, alt })).toBeNull();
    expect(zuordnungPruefen({ ...alt, archiviert: true }, { zuordnungen, alt })).toBeNull();
    expect(zuordnungPruefen({ ...alt, gueltig_ab: "2026-05-01" }, { zuordnungen, alt })).toEqual({ fehler: T.zweiHaupt, code: "22023" });
  });
  it("refus · retirer la case « geteilt » tant que deux titulaires se recouvrent → 22023 ; la poser : toujours", () => {
    const { zuordnungen } = welt();
    expect(geteiltPruefen("disposition", false, { zuordnungen })).toEqual({ fehler: T.geteiltNoetig, code: "22023" });
    expect(geteiltPruefen("disposition", true, { zuordnungen })).toBeNull();
    expect(geteiltPruefen("abrechnung", false, { zuordnungen })).toBeNull();
    expect(geteiltPruefen("disposition", false, { zuordnungen, inaktiv: [D] })).toBeNull();
  });
});

describe("⑫ pureté : aucun lien paie, aucune horloge, aucun React", () => {
  // le code seul (les commentaires nomment ce qui est interdit)
  const quelle = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tagesbericht/traegerAm.js"), "utf8")
    .split("\n").filter((l) => !/^\s*(\/\/|\/\*\*|\*)/.test(l)).join("\n");
  const importe = [...quelle.matchAll(/^import .* from "([^"]+)";$/gm)].map((m) => m[1]);
  it("les imports : dates, constantes et logique du module seulement", () => {
    expect(importe.sort()).toEqual(["../../lib/dates.js", "./konstanten.js", "./logic.js"]);
    expect(quelle).not.toMatch(/lohn\/|abwesenheit\/|zeitbefund\/|stundenzettel|from "react"/i);
  });
  it("aucune horloge : ni Date.now, ni new Date(), ni heuteIso", () => {
    expect(quelle).not.toMatch(/Date\.now|new Date\(\)|heuteIso/);
  });
});

describe("⑫ alignement sur D1 (20261125200000) : archivé = ne compte plus, bornes de la fenêtre, rueckwirkend", () => {
  it("une absage « Kann nicht » ARCHIVÉE (retirée, jamais effacée) ne compte plus : le rang 1 reprend", () => {
    const k = { funktion_id: "abrechnung", datum: MO, profil_id: A };
    expect(traegerAm("abrechnung", MO, welt({ fenster: [fenster(B, MO, FR)], kannNicht: [k] }))).toMatchObject({ traeger: D, rang: 2 });
    expect(traegerAm("abrechnung", MO, welt({ fenster: [fenster(B, MO, FR)], kannNicht: [{ ...k, archiviert_am: "2026-11-29T10:00:00Z" }] })))
      .toMatchObject({ traeger: A, rang: 1 });
  });
  it("un jour ARCHIVÉ (urlaub) ne rend plus absent", () => {
    expect(traegerAm("abrechnung", MO, welt({ tage: [{ ...tag(B, MO, "urlaub"), archiviert_am: "2026-11-29T10:00:00Z" }] }))).toMatchObject({ traeger: B, art: "haupt" });
  });
  it("un compte inactif est absent chaque jour (sans fenêtre ni statut)", () => {
    for (const d of [MO, DI, MI, DO, FR]) expect(traegerAm("abrechnung", d, welt({ inaktiv: [B] }))).toMatchObject({ traeger: A, art: "vertretung" });
  });
  it.each([
    ["von avant 2026", { von: "2025-12-31", bis: null }, null],
    ["von au-delà de heute + 400", { von: "2028-01-01", bis: null }, "2026-11-25"],
  ])("refus · fenêtre %s → 22023 (message de D1)", (_n, f, heute) => {
    expect(fensterPruefen(f, { heute })).toEqual({ fehler: VERTRETUNG_TEXTE.fensterDatum, code: "22023" });
  });
  it("fenêtre recevable aux bornes : von = 2026-01-01 ; von = heute + 400", () => {
    expect(fensterPruefen({ von: "2026-01-01", bis: "2026-01-02" }, { heute: "2026-11-25" })).toBeNull();
    expect(fensterPruefen({ von: "2027-12-30", bis: null }, { heute: "2026-11-25" })).toBeNull();
  });
  it("fensterRueckwirkend : le premier jour qui change, plus de 7 jours derrière heute (règle de D1)", () => {
    const H = "2026-11-25";
    expect(fensterRueckwirkend(null, { von: "2026-11-18", bis: null }, H)).toBe(false);   // heute − 7 : pas encore
    expect(fensterRueckwirkend(null, { von: "2026-11-17", bis: null }, H)).toBe(true);
    const alt = { von: "2026-11-01", bis: "2026-11-30" };
    expect(fensterRueckwirkend(alt, { von: "2026-11-01", bis: "2026-12-10" }, H)).toBe(false);   // la fin s'allonge : dès le 01.12
    expect(fensterRueckwirkend(alt, { von: "2026-11-01", bis: "2026-11-10" }, H)).toBe(true);    // la fin recule au 10.11 : dès le 11.11
    expect(fensterRueckwirkend(alt, { von: "2026-10-20", bis: "2026-11-30" }, H)).toBe(true);    // le début avance
    expect(fensterRueckwirkend(alt, { archiviert: true }, H)).toBe(true);                         // archiver : dès son début
    expect(fensterRueckwirkend({ von: "2026-12-01", bis: null }, { archiviert: true }, H)).toBe(false);
    expect(fensterRueckwirkend(alt, alt, H)).toBe(false);
  });
});
