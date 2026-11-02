// ============================================================
//  16.08 · TEST 16 · DÉFAUT n°178 — LE PANNEAU COMPTAIT DES LIGNES,
//  PAS DES PROBLÈMES.
//
//  Provoqué à l'écran, KW 33, Schicht du dimanche `T10-BAU-CONFIRM` : j'ai
//  ajouté `T4-MA-STORNO` une SECONDE fois, ce qui est le cas métier que la
//  maison assume — elle lui consacre une pastille, « DOPPEL: 2× ». Pendant
//  la frappe, la ligne a répondu juste :
//
//      T4-MA-STORNO   Σ 15:00 H/W   DOPPEL: 2×   ⚠ >10H
//
//  mais le panneau du dessous a répondu deux fois :
//
//      ⚠ HINWEISE (2)
//         T4-MA-STORNO >10H → Schicht kürzen … >10H → Schicht kürzen …
//      ❓ DATENLAGE (3)
//         T4-MA-STORNO KEINE STARTADRESSE … KEINE STARTADRESSE …
//
//  Un seul problème, compté deux fois, écrit deux fois de suite.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `arbzgMap` prend
//  soin de ne pas se répéter (`if (!out[k].includes(w))`) : l'unicité est
//  établie à la source, par personne et par jour. `befund` ne la lisait pas —
//  il parcourt les POSTES, et ré-émettait par poste ce qui vaut par personne.
//  L'app sait pourtant faire : l'agrégat des Befunde dédoublonne par code.
//
//  Même famille que le n°171 (« belegt n'était pas un total ») : un compteur
//  qui n'est pas le total de ce qu'il annonce. Et la conséquence est la même
//  que pour le n°177, mesuré une heure plus tôt : un écran qui exagère se
//  fait ignorer — sauf qu'ici on gonfle, au lieu d'inventer.
//
//  L'INVARIANT À NE PAS CASSER : deux personnes différentes avec le même
//  problème restent DEUX constats. Une personne avec deux problèmes
//  distincts aussi. On ne fusionne que ce qui est identique — même niveau,
//  même code, même personne, même texte.
// ============================================================
import { describe, it, expect } from "vitest";
import { befund, EBENE, HINWEIS } from "../modules/einsatzsteuerung/logic.js";
import { arbzgSchluessel } from "../lib/format.js";   // n°393

const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "" };  // adresse manquante
const SD = { mitarbeiter: [ANNA, BERND] };
const DATUM = new Date(2026, 7, 19);

//  n°393 (29.08) — CE BANC FABRIQUAIT SES CLÉS À LA MAIN, EN CASSE
//  D'ORIGINE : `{ "Anna Weber|2": [">10h"] }`. Aucun écrivain réel n'a
//  jamais posé une telle clé — `arbzgMap` écrit en minuscules depuis le
//  n°321. Le lecteur était faux, la carte de banc l'était autant, et les
//  deux s'accordaient : le vert ne prouvait rien, et le défaut a vécu
//  jusqu'à ce qu'un écran de production le montre muet. Les clés passent
//  désormais par `arbzgSchluessel`, comme le plan.
const ktx = (over = {}) => ({
  stammdaten: SD, maDokumente: [], dokumentTypen: [], maFunktionen: [],
  antraege: [], schulungen: [], verfuegbarkeit: {},
  qualis: [], arbzg: {}, unterkuenfte: [], ...over,
});
const entwurf = (personen) => ({
  datum: DATUM, baustelle: "P-TEST16-BAU", tag: 2,
  posten: personen.map((ma) => ({ ma, funktion: "100 SI" })),
});
const texte = (liste) => liste.map((x) => `${x.wer}|${x.text}`);

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : un fait vaut par personne, pas par poste.
// ------------------------------------------------------------
describe("n°178 · UNIT — un problème compte une fois", () => {
  const K = ktx({ arbzg: { [arbzgSchluessel(ANNA.name, 2)]: [">10h"] } });

  it("① ⭐ la MÊME personne deux fois → UN seul avertissement", () => {
    const r = befund(K, entwurf([ANNA, ANNA]));
    const arbzg = r.b.filter((x) => x.code === HINWEIS.ARBZG);
    expect(arbzg, "le fait est « Anna dépasse 10 h ce jour-là », pas « ce poste »").toHaveLength(1);
    expect(r.zahlen.b, "et le compteur du panneau dit la même chose").toBe(r.b.length);
  });

  it("② le défaut d'origine, REJOUÉ : sans dédoublonnage, il y en aurait deux", () => {
    // On reconstitue ce que faisait la boucle : un item par POSTE.
    const posten = entwurf([ANNA, ANNA]).posten;
    const roh = posten.flatMap((p) => (K.arbzg[arbzgSchluessel(p.ma.name, 2)] || []).map((w) => w));
    expect(roh, "sans cette reproduction, le banc ne mesurerait rien").toHaveLength(2);
  });

  it("③ DEUX personnes avec le même problème restent DEUX constats", () => {
    const r = befund(ktx({ arbzg: { [arbzgSchluessel(ANNA.name, 2)]: [">10h"], [arbzgSchluessel(BERND.name, 2)]: [">10h"] } }),
      entwurf([ANNA, BERND]));
    const arbzg = r.b.filter((x) => x.code === HINWEIS.ARBZG);
    expect(arbzg).toHaveLength(2);
    expect(arbzg.map((x) => x.wer).sort()).toEqual([ANNA.name, BERND.name].sort());
  });

  it("④ ⭐ une personne avec DEUX problèmes distincts garde ses deux constats", () => {
    const r = befund(ktx({ arbzg: { [arbzgSchluessel(ANNA.name, 2)]: [">10h", "<11h Ruhe"] } }),
      entwurf([ANNA, ANNA]));
    const miens = r.b.filter((x) => x.wer === ANNA.name);
    expect(miens, "fusionner par personne aurait effacé un vrai avertissement").toHaveLength(2);
    expect(miens.map((x) => x.code).sort())
      .toEqual([HINWEIS.ARBZG, HINWEIS.RUHEZEIT].sort());
  });

  it("⑤ la Datenlage se dédoublonne aussi — c'est elle qui disait « (3) »", () => {
    const r = befund(ktx(), entwurf([BERND, BERND]));
    const adressen = r.d.filter((x) => x.wer === BERND.name && x.code === HINWEIS.KEINE_ADRESSE);
    expect(adressen).toHaveLength(1);
  });

  it("⑥ chaque item survivant garde son motif ET sa réparation", () => {
    const r = befund(K, entwurf([ANNA, ANNA]));
    for (const it of [...r.a, ...r.b, ...r.d]) {
      expect(it.text, "un constat sans motif ne s'explique pas").toBeTruthy();
      expect(it.fix, "et sans réparation, il ne sert à rien").toBeTruthy();
    }
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : le panneau et ses compteurs, comme à l'écran.
//  Sens 1 (plan → panneau) : ce qu'on saisit deux fois ne se dit qu'une.
//  Sens 2 (panneau → décision) : `erlaubt` et les couches ne bougent pas —
//    dédoublonner ne doit RIEN autoriser de nouveau.
// ------------------------------------------------------------
describe("n°178 · KETTE — le compteur redevient un total de problèmes", () => {
  it("⑦ ⭐ le cas d'écran, rejoué : Doppelschicht, un seul HINWEIS", () => {
    const r = befund(ktx({ arbzg: { [arbzgSchluessel(BERND.name, 2)]: [">10h"] } }), entwurf([BERND, BERND]));
    expect(texte(r.b), "l'écran affichait deux fois la même phrase")
      .toEqual([`${BERND.name}|>10h`]);
    expect(r.zahlen.b).toBe(1);
    // et la Datenlage de la même personne ne se répète pas non plus
    expect(new Set(texte(r.d)).size).toBe(r.d.length);
  });

  it("⑧ ⭐ dédoublonner n'AUTORISE rien de nouveau", () => {
    // L'invariant du concept : `erlaubt` ne regarde que la couche A.
    const r = befund(ktx({
      antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: ANNA.id,
        name: ANNA.name, von: "2026-08-19", bis: "2026-08-19", art: "Urlaub" }],
    }), entwurf([ANNA, ANNA]));
    expect(r.a.length, "un interdit répété reste UN interdit").toBe(1);
    expect(r.erlaubt, "mais il interdit toujours").toBe(false);
    expect(r.zahlen.a).toBe(1);
  });

  it("⑨ les trois couches ne se mélangent toujours pas", () => {
    const r = befund(ktx({ arbzg: { [arbzgSchluessel(ANNA.name, 2)]: [">10h"] } }), entwurf([ANNA, ANNA, BERND]));
    for (const [ebene, liste] of [[EBENE.A, r.a], [EBENE.B, r.b], [EBENE.D, r.d]])
      for (const it of liste) expect(it.ebene).toBe(ebene);
    expect(r.zahlen).toEqual({ a: r.a.length, b: r.b.length, d: r.d.length });
  });

  it("⑩ un brouillon vide rend toujours trois listes vides", () => {
    const r = befund(ktx(), { datum: DATUM, baustelle: "x", tag: 2, posten: [] });
    expect([r.a.length, r.b.length, r.d.length]).toEqual([0, 0, 0]);
    expect(r.erlaubt).toBe(true);
  });
});
