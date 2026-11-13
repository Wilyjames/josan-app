// ============================================================
//  DÉFAUT n°334 — L'ESCALADE DU TEAMLEITER COMPTAIT DES HOMMES ET
//  ANNONÇAIT DES PAPIERS PÉRIMÉS.
//
//  Mesuré en production le 22.08.2026 (RETEST P0, Wortlaut 165),
//  écran Teamleiter ▸ Koordination :
//
//      📄 69 Dokument(e) abgelaufen → nicht planbar
//
//  Or, le même jour, la même maison :
//   · Verwaltung ▸ Dokumente & Scheine   : « WER IST NICHT PLANBAR (69) »,
//     et pour 68 des 69 le motif est « (fehlt) », jamais « abgelaufen » ;
//   · GF-Cockpit                          : « ⛔ 69 Mitarbeiter nicht planbar » ;
//   · Lohn (automatisch)                  : « 🔒 Lohn-Freigabe gesperrt
//     (Dokumente fehlen/abgelaufen/nicht kontrolliert) : … » ;
//   · la porte du planning (`setP`)       : « ⛔ Alex Nguefack kann nicht
//     eingeplant werden — Bahnarzt-Untersuchung (fehlt), … » .
//
//  Cinq surfaces pour un seul fait, et une seule le nommait de travers :
//  le NOMBRE est un nombre de MITARBEITER (`nichtPlanbar(…).length`), pas
//  de documents ; et le MOTIF « abgelaufen » est faux sous le régime
//  d'exploitation `auch_fehlend`, où ce qui bloque est l'ABSENCE de pièce.
//
//  FAMILLE (ii) — une valeur lue sous un nom qui n'est pas le sien.
//
//  SOLL, dérivé du Wortlaut 165 et de la mesure d'écran (jamais de
//  l'implémentation) :
//   ① la ligne nomme des MITARBEITER, pas des Dokumente ;
//   ② elle ne prétend jamais que la cause est « abgelaufen » toute seule —
//     les trois causes de la maison (fehlt · abgelaufen · nicht
//     kontrolliert) sont nommées, dans cet ordre ;
//   ③ le compte est celui de `nichtPlanbar`, et il est porté en fin de
//     ligne entre parenthèses, forme que `tt` sait traduire ;
//   ④ l'ancienne clé `dokAbgelaufen` ne produit plus rien : le fait a UN
//     nom, et un appelant resté en arrière ne doit pas passer en silence ;
//   ⑤ les deux cockpits (Teamleiter, GF) parlent du MÊME nombre.
// ============================================================
import { describe, it, expect } from "vitest";

import { eskalationen } from "../logic.js";
import {
  nichtPlanbar, maPlanbar, dokumentPruefung, istVoraussetzung,
} from "../../verwaltung/logic.js";
import {
  darfEingeplantWerden, sperrText, SPERRE,
} from "../../einsatzsteuerung/logic.js";

// ---- terrain : la maison telle que l'écran l'a montrée le 22.08 ----
// cinq types Pflicht, aucun document au dossier, régime strict.
const TYPEN = [
  { id: "t-bahn", name: "Bahnarzt-Untersuchung", pflicht: true },
  { id: "t-fit", name: "Ausbildungs- & FIT-Zertifikate", pflicht: true },
  { id: "t-auf", name: "Aufenthaltstitel", pflicht: true },
  { id: "t-arb", name: "Arbeitserlaubnis", pflicht: true },
  { id: "t-pru", name: "Prüfungsschein", pflicht: false },
  { id: "t-psy", name: "Psychologische Untersuchung", pflicht: true },
];
const STAMM = { dokumentRegel: "auch_fehlend" };
const HEUTE = new Date("2026-08-22T09:00:00.000Z");

const MITARBEITER = Array.from({ length: 69 }, (_, i) => ({
  id: "ma-" + i, name: "MA " + i,
}));

// un seul homme a une pièce : valable, mais dont le contrôle a été retiré
// (c'est l'état que l'écran a produit sur T14-MA-C au point ② du RETEST).
const DOKUMENTE = [{
  id: "d-unklar", mitarbeiterId: "ma-68", typId: "t-arb",
  ablaufAm: "2028-12-31", createdAt: "2026-08-22T09:11:00.000Z",
  pruefung: { status: "unklar", von: "ma-4@example.invalid" },
}];

describe("n°334 — l'escalade nomme des hommes, pas des papiers périmés", () => {
  // ---------------------------------------------------------------
  //  UNIT — la règle du module, par sa surface exportée
  // ---------------------------------------------------------------
  it("① la ligne parle de MITARBEITER et jamais de « Dokument(e) »", () => {
    const [e] = eskalationen({ maNichtPlanbar: 69 });
    expect(e).toBeTruthy();
    expect(e.text).toMatch(/Mitarbeiter/);
    expect(e.text).not.toMatch(/Dokument\(e\)/);
  });

  it("② les trois causes de la maison sont nommées, « abgelaufen » n'est jamais seule", () => {
    const [e] = eskalationen({ maNichtPlanbar: 4 });
    expect(e.text).toMatch(/fehlt/);
    expect(e.text).toMatch(/abgelaufen/);
    expect(e.text).toMatch(/nicht kontrolliert/);
    // l'ordre est celui que la Verwaltung écrit sur ses fiches
    expect(e.text.indexOf("fehlt")).toBeLessThan(e.text.indexOf("abgelaufen"));
    expect(e.text.indexOf("abgelaufen")).toBeLessThan(e.text.indexOf("nicht kontrolliert"));
  });

  it("③ le compte est porté en fin de ligne, entre parenthèses — forme traduisible", () => {
    const [e] = eskalationen({ maNichtPlanbar: 69 });
    expect(e.text).toMatch(/\(69\)$/);
    // la règle de `tt` : « TITEL (n) » → on traduit « TITEL », on garde « (n) »
    const m = e.text.match(/^(.*?)(\s*\(.+\))$/);
    expect(m).toBeTruthy();
    expect(m[1]).not.toMatch(/\d/);
  });

  it("④ l'ancienne clé `dokAbgelaufen` ne produit plus aucune ligne", () => {
    const E = eskalationen({ dokAbgelaufen: 69 });
    expect(E.find((x) => x.ziel === "dokumente")).toBeUndefined();
  });

  it("⑤ zéro bloqué = zéro escalade, et la gravité reste « rot » quand il y en a", () => {
    expect(eskalationen({ maNichtPlanbar: 0 })).toEqual([]);
    expect(eskalationen({ maNichtPlanbar: 1 })[0].schwere).toBe("rot");
    expect(eskalationen({ maNichtPlanbar: 1 })[0].ziel).toBe("dokumente");
  });

  it("⑥ les six autres escalades gardent mot pour mot ce qu'elles disaient", () => {
    const E = eskalationen({
      problemSchichten: [{}, {}], lnAbgelehnt2x: [{}], bestaetigungOffen: 3,
      kraftstoffOffen: 4, belegeFehlen: 5, todosUeberfaellig: 6,
    });
    const txt = E.map((x) => x.text);
    expect(txt).toContain("2 Schicht(en) auf Problem-Status — Ursache klären");
    expect(txt).toContain("1 LN abgelehnt — Eskalation (Sakra nachfassen)");
    expect(txt).toContain("3 Schicht(en) nicht bestätigt");
    expect(txt).toContain("4 Kraftstoff-Anfrage(n) offen");
    expect(txt).toContain("5 Tankbeleg(e) fehlen");
    expect(txt).toContain("6 Aufgabe(n) überfällig");
  });

  // ---------------------------------------------------------------
  //  KETTE — les modules voisins RÉELS, dans les deux sens
  // ---------------------------------------------------------------
  it("⑦ verwaltung → koordination : le compte de la ligne EST `nichtPlanbar(…).length`", () => {
    const npl = nichtPlanbar(MITARBEITER, DOKUMENTE, TYPEN, {}, HEUTE, STAMM);
    expect(npl.length).toBe(69); // 68 sans rien + 1 dont la pièce n'est pas contrôlée
    const [e] = eskalationen({ maNichtPlanbar: npl.length });
    expect(e.text).toMatch(new RegExp("\\(" + npl.length + "\\)$"));
  });

  it("⑧ koordination → verwaltung : la Verwaltung ne dit « abgelaufen » pour PERSONNE", () => {
    const npl = nichtPlanbar(MITARBEITER, DOKUMENTE, TYPEN, {}, HEUTE, STAMM);
    const gruende = npl.flatMap((x) => x.gruende);
    // sous `auch_fehlend`, ce qui bloque est l'absence — jamais une péremption
    expect(gruende.some((g) => g.fehlt)).toBe(true);
    expect(gruende.some((g) => g.pruef === "unklar")).toBe(true);
    expect(gruende.every((g) => g.fehlt || g.pruef)).toBe(true);
    // …donc l'ancienne ligne « N Dokument(e) abgelaufen » était fausse sur
    // les DEUX mots à la fois : ni « Dokument », ni « abgelaufen ».
    const [e] = eskalationen({ maNichtPlanbar: npl.length });
    expect(e.text).not.toMatch(/\d+ Dokument/);
  });

  it("⑨ koordination ↔ einsatzsteuerung : la porte du planning nomme la même cause", () => {
    const ma = MITARBEITER[0];
    const urteil = darfEingeplantWerden(ma, { datum: "2026-08-22" }, {
      maDokumente: DOKUMENTE, dokumentTypen: TYPEN, stammdaten: STAMM,
    });
    expect(urteil.erlaubt).toBe(false);
    expect(urteil.gruende.every((g) => g.code === SPERRE.DOKUMENT)).toBe(true);
    const txt = sperrText(urteil.gruende);
    expect(txt).toMatch(/\(fehlt\)/);
    expect(txt).not.toMatch(/abgelaufen/);
    // la ligne d'escalade et le refus de la porte parlent du même homme :
    // l'un le compte, l'autre le refuse, et aucun des deux n'invente une
    // péremption.
    const npl = nichtPlanbar(MITARBEITER, DOKUMENTE, TYPEN, {}, HEUTE, STAMM);
    expect(npl.some((x) => x.id === ma.id)).toBe(true);
  });

  it("⑩ le déblocage traverse la chaîne entière : 69 → 68 → plus de ligne", () => {
    // cinq pièces valables ET contrôlées sur un homme : il sort de la liste,
    // le compte baisse d'exactement un, et la ligne suit.
    const geprueft = (typId) => ({
      id: "d-" + typId, mitarbeiterId: "ma-0", typId,
      ablaufAm: "2028-12-31", createdAt: "2026-08-22T09:12:00.000Z",
      pruefung: { status: "geprueft", von: "ma-4@example.invalid" },
    });
    const docs = [...DOKUMENTE, ...["t-bahn", "t-fit", "t-auf", "t-arb", "t-psy"].map(geprueft)];
    const npl = nichtPlanbar(MITARBEITER, docs, TYPEN, {}, HEUTE, STAMM);
    expect(npl.length).toBe(68);
    expect(npl.some((x) => x.id === "ma-0")).toBe(false);
    expect(eskalationen({ maNichtPlanbar: npl.length })[0].text).toMatch(/\(68\)$/);
    // et la porte du planning laisse passer le même homme le même jour
    const urteil = darfEingeplantWerden(MITARBEITER[0], { datum: "2026-08-22" }, {
      maDokumente: docs, dokumentTypen: TYPEN, stammdaten: STAMM,
    });
    expect(urteil.erlaubt).toBe(true);
    // …tous les autres restent refusés : le déblocage est nominatif
    const autre = darfEingeplantWerden(MITARBEITER[1], { datum: "2026-08-22" }, {
      maDokumente: docs, dokumentTypen: TYPEN, stammdaten: STAMM,
    });
    expect(autre.erlaubt).toBe(false);
  });

  it("⑪ un exemplaire valable mais NON contrôlé compte encore comme bloquant", () => {
    // c'est la clause « valable ET contrôlé » du Wortlaut 165, mesurée à
    // l'écran : cinq pièces déposées, aucune contrôlée → toujours 69.
    const deposeNonControle = (typId) => ({
      id: "n-" + typId, mitarbeiterId: "ma-0", typId,
      ablaufAm: "2028-12-31", createdAt: "2026-08-22T09:10:00.000Z",
    });
    const docs = ["t-bahn", "t-fit", "t-auf", "t-arb", "t-psy"].map(deposeNonControle);
    expect(dokumentPruefung(docs[0])).toBe("ungeprueft");
    expect(istVoraussetzung(TYPEN[0])).toBe(true);
    const p = maPlanbar(docs, TYPEN, ["100 SI"], HEUTE, STAMM);   // restes 2 A (10.11.2026) : sans fonction = Helfer (Bahnarzt / Psycho non dus) — les cinq se mesurent sur un Sipo
    expect(p.planbar).toBe(false);
    expect(p.gruende).toHaveLength(5);
    expect(p.gruende.every((g) => g.pruef === "ungeprueft")).toBe(true);
    const npl = nichtPlanbar(MITARBEITER, [...DOKUMENTE, ...docs], TYPEN, {}, HEUTE, STAMM);
    expect(npl.length).toBe(69);
    expect(eskalationen({ maNichtPlanbar: npl.length })[0].text).toMatch(/\(69\)$/);
  });

  it("⑫ la date jugée est celle de la SCHICHT, pas celle du jour", () => {
    // pièce valable jusqu'au 24.08 : la Schicht du 22.08 passe, celle du
    // 25.08 est refusée — mesuré à l'écran sur deux semaines réelles.
    const docs = ["t-bahn", "t-fit", "t-auf", "t-psy"].map((typId) => ({
      id: "l-" + typId, mitarbeiterId: "ma-0", typId, ablaufAm: "2028-12-31",
      createdAt: "2026-08-22T09:12:00.000Z", pruefung: { status: "geprueft" },
    }));
    docs.push({
      id: "l-arb", mitarbeiterId: "ma-0", typId: "t-arb", ablaufAm: "2026-08-24",
      createdAt: "2026-08-22T09:12:00.000Z", pruefung: { status: "geprueft" },
    });
    const k = { maDokumente: docs, dokumentTypen: TYPEN, stammdaten: STAMM };
    expect(darfEingeplantWerden(MITARBEITER[0], { datum: "2026-08-22" }, k).erlaubt).toBe(true);
    const loin = darfEingeplantWerden(MITARBEITER[0], { datum: "2026-08-25" }, k);
    expect(loin.erlaubt).toBe(false);
    expect(sperrText(loin.gruende)).toBe("Arbeitserlaubnis (abgelaufen)");
    // et la liste de la Verwaltung, elle, juge à AUJOURD'HUI : il n'y est pas.
    const npl = nichtPlanbar(MITARBEITER, docs, TYPEN, {}, HEUTE, STAMM);
    expect(npl.some((x) => x.id === "ma-0")).toBe(false);
  });
});
