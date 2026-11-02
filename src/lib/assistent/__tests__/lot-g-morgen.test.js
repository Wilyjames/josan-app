// ============================================================
//  LOT G · 02.10.2026 — LE MATIN DE CHAQUE POSTE, À DEUX ÉTAGES.
//
//  UNIT — la table : les seize postes sont là, chaque lecture nomme soit des
//  règles qui EXISTENT dans la file unique, soit son manque en toutes lettres.
//  Une lecture sans règle et sans mot serait une promesse muette.
//
//  KETTE — la table avec un VRAI monde : un profil lit ce que la file lui
//  donne, une source qui se tait se dit « non mesurée » et jamais zéro, et un
//  profil que la matrice ne connaît pas ne reçoit rien du tout.
//
//  CE QUE CE BANC TIENT ET QUI COMPTE LE PLUS : la DETTE est calculée, pas
//  recopiée. Le jour où une règle naîtra pour le Fuhrpark, ce banc suivra sans
//  retouche — et si quelqu'un déclarait une lecture sans source ET sans mot,
//  il rougirait.
// ============================================================
import { describe, it, expect } from "vitest";
import { MORGEN_JE_PROFIL, MORGEN_PROFILE, morgenLage, morgenOhneQuelle } from "../morgen.js";
import { ENTSCHEIDUNG_REGELN } from "../../entscheidungen.js";
import { DISPO_ALLOW } from "../../roles.js";

const REGELN = new Set(ENTSCHEIDUNG_REGELN.map((r) => r.regel));

/** Un monde où toutes les sources ont répondu, et où rien n'est ouvert. */
const welt = (ohne = []) => {
  const w = {
    jetzt: "2026-10-02T06:00:00.000Z",
    problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
    kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [],
    unterkunftFehlt: [], berichtKritisch: [], todosBlockiert: [],
    einweisungFehlt: [], akten: [],
  };
  for (const k of ohne) delete w[k];
  return w;
};

// ------------------------------------------------------------ UNIT
describe("LOT G · UNIT — seize postes, et aucune promesse muette", () => {
  it("les quinze profils de la matrice ont leur matin, plus le Mitarbeiter", () => {
    for (const p of Object.keys(DISPO_ALLOW))
      expect(MORGEN_JE_PROFIL[p], `${p} n'a pas de matin déclaré`).toBeTruthy();
    expect(MORGEN_JE_PROFIL.mitarbeiter, "le Mitarbeiter non plus n'est pas un oubli").toBeTruthy();
    expect(MORGEN_PROFILE).toHaveLength(Object.keys(DISPO_ALLOW).length + 1);
  });

  it("chaque règle citée EXISTE dans la file unique — aucune règle inventée", () => {
    const erfunden = [];
    for (const [p, lesungen] of Object.entries(MORGEN_JE_PROFIL))
      for (const l of lesungen)
        for (const r of l.liest || []) if (!REGELN.has(r)) erfunden.push(`${p} · ${r}`);
    expect(erfunden, erfunden.join(" | ")).toEqual([]);
  });

  it("une lecture sans règle DIT ce qui lui manque, en toutes lettres", () => {
    const stumm = [];
    for (const [p, lesungen] of Object.entries(MORGEN_JE_PROFIL))
      for (const l of lesungen)
        if ((!l.liest || !l.liest.length) && !String(l.fehlt || "").trim()) stumm.push(`${p} · ${l.wort}`);
    expect(stumm, `promesse sans source ET sans mot : ${stumm.join(" | ")}`).toEqual([]);
  });

  it("chaque lecture porte un mot, et aucun poste n'est vide", () => {
    for (const [p, lesungen] of Object.entries(MORGEN_JE_PROFIL)) {
      expect(lesungen.length, `${p} sans aucune lecture`).toBeGreaterThan(0);
      for (const l of lesungen) expect(String(l.wort || "").trim(), p).toBeTruthy();
    }
  });
});

describe("LOT G · UNIT — la dette se calcule, elle ne se recopie pas", () => {
  const dette = morgenOhneQuelle();

  it("elle nomme les postes servis ENTIÈREMENT, en les laissant dehors", () => {
    const avecDette = new Set(dette.map((d) => d.profil));
    for (const p of ["verwaltung", "lnb", "qm"])
      expect(avecDette.has(p), `${p} devrait être servi entièrement`).toBe(false);
  });

  // 02.10.2026 · SMART v1 §5 : la Fahrgemeinschaft sort de la dette entière.
  // Sa première ligne lit `fahrt_nach_planaenderung` ; la seconde (départs de
  // demain, personnes sans place) reste une dette, et elle le dit.
  it("elle nomme les trois postes qu'AUCUNE règle ne sert", () => {
    const ganz = dette.filter((d) => d.ganz).map((d) => d.profil).sort();
    expect(ganz).toEqual(["fuhrpark", "projektmanager", "statistiker"]);
  });

  it("et chaque ligne de la dette porte son motif", () => {
    for (const d of dette)
      for (const l of d.lesungen)
        expect(l.fehlt, `${d.profil} · ${l.wort}`).toBeTruthy();
  });
});

// ------------------------------------------------------------ KETTE
describe("LOT G · KETTE — avec un vrai monde", () => {
  it("un profil servi lit ce que la file lui donne, et un vrai zéro est un zéro", () => {
    const l = morgenLage("verwaltung", welt());
    expect(l.profil).toBe("verwaltung");
    const lu = l.lesungen.filter((x) => x.gemessen);
    expect(lu.length, "aucune lecture mesurée alors que tout a répondu").toBeGreaterThan(0);
    for (const x of lu) expect(typeof x.zahl).toBe("number");
  });

  it("UNE SOURCE QUI SE TAIT ne vaut pas zéro : la lecture est non mesurée", () => {
    const l = morgenLage("qm", welt(["kontrolleOffen"]));
    const kontrolle = l.lesungen.find((x) => /Kontrollen/.test(x.wort));
    expect(kontrolle.gemessen).toBe(false);
    expect(kontrolle.zahl, "un inconnu rendu comme un zéro").toBeNull();
    expect(l.stumm).toBeGreaterThan(0);
  });

  it("une lecture SANS SOURCE se dit non mesurée, et porte son motif", () => {
    const l = morgenLage("fuhrpark", welt());
    expect(l.lesungen.every((x) => x.ohneQuelle)).toBe(true);
    expect(l.lesungen.every((x) => !x.gemessen && x.zahl === null)).toBe(true);
    expect(l.lesungen[0].fehlt).toBeTruthy();
  });

  it("un profil inconnu, un monde non lu : `null`, et jamais une liste vide", () => {
    expect(morgenLage("erfunden", welt())).toBeNull();
    expect(morgenLage("qm", null)).toBeNull();
    expect(morgenLage("qm", "pas un monde")).toBeNull();
  });

  it("le Mitarbeiter n'est pas un profil de la matrice, et son matin le dit", () => {
    const l = morgenLage("mitarbeiter", welt());
    expect(l, "il doit quand même avoir une situation").toBeTruthy();
    expect(l.lesungen.every((x) => !x.gemessen || x.zahl === 0)).toBe(true);
  });
});
