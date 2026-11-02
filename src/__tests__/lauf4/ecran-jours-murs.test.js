// ============================================================
//  LAUF 4 · K9 · LES JOURS MÛRS DE LA PORTE D (décision du 15.10.2026).
//
//  La coordination a tranché, sur recommandation : la porte D se juge PAR JOUR.
//  « Un jour est OUVERT quand ses gestes sont jouables ou nomment eux-mêmes
//  leur dépendance de la porte D. » Ce banc garde la DÉFINITION, parce que
//  c'est elle qui ouvre la phase F, et une définition qui glisse ouvrirait un
//  jour qui n'est pas prêt :
//    ① un jour sans faute est mûr ; une faute le retient, même si tous ses
//       gestes nomment par ailleurs leur dépendance (une recette à écrire est
//       un gabarit qui manque, pas un écran qui manque) ;
//    ② un geste que le Drehbuch écarte avec son motif ne retient rien ;
//    ③ chaque cause qui retient un jour est NOMMÉE et ATTRIBUÉE à un lot ;
//    ④ les blocs sont des suites de DATES, pas de rangs dans la liste.
//  AUCUN LITTÉRAL DE COMPTE : la liste s'ouvre à chaque train (un gabarit de
//  CET, une ancre d'ANC), donc un nombre figé ici serait faux au train suivant
//  — la leçon du 502 contre 513 de `liens.mjs`, et celle de mon propre ④ de
//  `ecran-schirmnamen`.
// ============================================================
import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { joursMurs, ursacheVon, URSACHEN } from "../../../scripts/v10/lauf4/ecran/jours-murs.mjs";

const geste = (id, tag, extra = {}) => ({
  id: `${tag}|${id}`, tag, uhr: `${tag}T06:00`, quelle: "v3",
  akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" },
  tor: null, eingabe: {}, erwartet: { ergebnis: "ok" }, deckt: ["tor:x"], text: id,
  lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "wochenplan.karte" }], ...extra,
});

function fenster(gestenParTag) {
  const dir = mkdtempSync(join(tmpdir(), "lauf4-murs-"));
  for (const [tag, gesten] of Object.entries(gestenParTag))
    writeFileSync(join(dir, `${tag}.v3.json`), JSON.stringify({ tag, quelle: "v3", gesten }));
  try { return joursMurs({ drehbuch: dir }); } finally { rmSync(dir, { recursive: true, force: true }); }
}

describe("LAUF 4 · K9 · les jours mûrs de la porte D", () => {
  it("① un jour sans faute est mûr ; une recette à écrire le retient", () => {
    const propre = fenster({ "2026-12-10": [geste("a", "2026-12-10")] });
    expect(propre.tage[0]).toMatchObject({ tag: "2026-12-10", fehler: 0, mur: true });
    expect(propre.murs).toBe(1);

    // un geste qui ATTEND LA PORTE D (R8 : nommée et datée) ne retient pas son
    // jour : c'est le deuxième des trois états acceptés par la définition.
    // Mesuré : `praesenzVerlassen` a son gabarit au catalogue, donc il est
    // jouable et sa confrontation attend l'écran, sans faute.
    const attend = fenster({ "2026-12-10": [geste("b", "2026-12-10", { tor: "planungRepository.praesenzVerlassen", lesen: [] })] });
    expect(attend.tage[0]).toMatchObject({ fehler: 0, mur: true, wartetAufD: 1 });

    // une porte sans pas, sans famille et sans ancre : « aucune recette
    // d'écran », et c'est un gabarit qui manque — l'écran ne la ferme pas, donc
    // le jour est RETENU. (La même porte tient ④ de `ecran-probe`, pour la même
    // raison : la scène n'a rien à déclarer.)
    const retenu = fenster({ "2026-12-10": [geste("c", "2026-12-10", { tor: "planungRepository.writeWeek", lesen: [] })] });
    expect(retenu.tage[0]).toMatchObject({ mur: false });
    expect(retenu.tage[0].fehler).toBeGreaterThan(0);
    expect(retenu.tage[0].ursachen[0]).toMatchObject({ nom: "recette à écrire", bei: "CET" });
    expect(retenu.murs).toBe(0);
  });

  it("② un geste écarté par le Drehbuch, motif à l'appui, ne retient pas son jour", () => {
    const r = fenster({ "2026-12-10": [
      geste("c", "2026-12-10"),
      geste("d", "2026-12-10", { tor: "planungRepository.writeWeek", lesen: [], ecran: { spielbar: false, motif: "porte sans bouton, écartée le 14.10" } }),
    ] });
    expect(r.tage[0]).toMatchObject({ mur: true, uebersprungen: 1 });
  });

  it("③ chaque cause qui retient un jour est nommée ET attribuée à un lot", () => {
    expect(ursacheVon("aucune recette d'écran : rezept.schritte absent")).toMatchObject({ nom: "recette à écrire", bei: "CET" });
    expect(ursacheVon("essai interdit sans ancre d'action : ni rezept.schritte")).toMatchObject({ bei: "CET / ANC" });
    // la cause née de la case « à classer » le 15.10 : un gabarit qui exige des
    // `eingabe` que le geste ne porte pas. Elle porte DEUX lots, parce que la
    // mesure ne dit pas lequel a tort (sur-exigence ou sous-déclaration).
    expect(ursacheVon("katalog:tor-x (par la porte x) exige des valeurs que le geste ne porte pas : name"))
      .toMatchObject({ nom: "gabarit qui exige des valeurs absentes du geste", bei: "CET / Drehbuch" });
    // rien ne tombe dans le vide : une cause inconnue le DIT au lieu de se taire
    expect(ursacheVon("un message que personne n'a prévu")).toMatchObject({ nom: "autre (non classée)", bei: "à classer" });
    for (const u of URSACHEN) expect(String(u.bei).trim(), u.nom).not.toBe("");
  });

  it("④ les blocs sont des suites de DATES, et chaque jour d'un bloc est mûr", () => {
    const r = fenster({
      "2026-12-10": [geste("e", "2026-12-10")],
      "2026-12-11": [geste("f", "2026-12-11")],
      "2026-12-13": [geste("g", "2026-12-13")],
    });
    expect(r.blocs).toEqual([["2026-12-10", "2026-12-11"], ["2026-12-13"]]);
    const murs = new Set(r.tage.filter((t) => t.mur).map((t) => t.tag));
    for (const b of r.blocs) for (const j of b) expect(murs.has(j), j).toBe(true);
  });

  it("⑤ mesuré sur le Drehbuch du socle : des jours mûrs existent, et la carte se tient", () => {
    const r = joursMurs();
    expect(r.schema).toEqual([]);
    expect(r.murs).toBeGreaterThan(0);
    // la carte ne se contredit pas : mûr ⇔ zéro faute, et tout bloc est fait de jours mûrs
    for (const t of r.tage) expect(t.mur, t.tag).toBe(t.fehler === 0 && t.ordnung === 0);
    expect(r.blocs.flat().length).toBe(r.murs);
    // et toute cause qui retient un jour porte son lot
    for (const t of r.tage) for (const u of t.ursachen) expect(String(u.bei).trim(), `${t.tag} ${u.nom}`).not.toBe("");
  });
});
