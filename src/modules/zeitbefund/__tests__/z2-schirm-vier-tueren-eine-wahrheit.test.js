// ============================================================
//  Z2 · ÉTAGE UNITÉ — CE QUE L'ÉCRAN ZEITERFASSUNG DÉCIDE.
//  29.09.2026 · update 17, clause 226 ; clause 228 pour ce qui se voit.
//
//  POURQUOI CE BANC N'OUVRE AUCUN NAVIGATEUR, ET POURQUOI C'EST HONNÊTE.
//
//  Tout ce que cet écran DÉCIDE vit en fonctions pures (`../zeiterfassung.js`) :
//  quelles lignes il montre sous chacune des quatre portes, ce qu'un filtre
//  retient, comment il groupe, ce qu'une flèche atteint, ce qu'un geste en
//  masse va vraiment écrire, ce qui empêche de clore le mois, ce qu'il remet
//  au Nachweis et à la LNW-Vorbereitung. Ce banc joue tout cela contre un
//  MONDE INVENTÉ. Ce qu'il ne prouve pas — qu'un texte tient dans sa boîte,
//  qu'un écran est beau — reste dû à l'œil : [[banc-nest-pas-navigateur]].
//
//  LES HUIT CLAUSES QU'IL MESURE :
//   ① LES QUATRE PORTES, UNE SEULE VÉRITÉ. `sicht` change le cadrage, jamais
//     les faits ; seule la vue `sakra` est bornée — sa propre équipe, le jour
//     même — parce que la clause 226 le dit, et elle le dit à la porte.
//   ② `null` N'EST PAS `[]`. Une lecture qui n'a pas eu lieu traverse chaque
//     service et ressort en `null`. Un compteur à zéro sur un magasin muet
//     serait le n°450 une seconde fois.
//   ③ LES FILTRES, et leur cumul : deux marques resserrent, elles n'ajoutent
//     pas. Chacune compte ce qu'elle retiendrait SEULE.
//   ④ LES GROUPES : par chantier, puis par Kasten-jour ; l'absence sans
//     Schicht a son groupe nommé et aucun geste de Kasten.
//   ⑤ L'ÉCART vient de `differenz.js` et un inconnu n'est pas « ±0:00 » (P4).
//   ⑥ LE CLAVIER : flèches, Entrée, Échap, et les bords qui butent.
//   ⑦ LA CLÔTURE REFUSE EN NOMMANT (§5.2).
//   ⑧ LES GESTES EN MASSE disent ce qu'ils sautent, et pourquoi.
//   ⑨ LES DEUX SORTIES ne fabriquent aucune valeur.
//
//  DONNÉES INVENTÉES ET DITES TELLES : noms de fantaisie, chantier
//  « Z2-PRÜFSTAND », semaine du 21.09.2026. Rien de personnel n'entre ici.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { dwKey, dsKey } from "../../durchfuehrung/logic.js";
import { eKey, zeitbefundAus } from "../adapter.js";
import {
  sichtRegel, sichtHindernis, SAKRA_OHNE_TEAM, SAKRA_OHNE_TAG, SICHTEN,
  zeilenAus, filtern, zaehler, filterWerte, gruppieren, flachAusGruppen,
  FILTER_MARKE_IDS, SPALTEN, zellId, zellTeile, tastenZiel,
  kastenAnwesendAuftrag, kastenNachPlanAuftrag, kastenDurchfuehrungAuftrag,
  SPRUNG_SCHON_QUALIFIZIERT, SPRUNG_SCHON_ERFASST, SPRUNG_OHNE_PLANZEIT,
  SPRUNG_SCHON_BEFUNDET, SPRUNG_OHNE_SCHICHT,
  abschlussHindernis, abschlussSperrGrund, ABSCHLUSS_OHNE_ZIEL, ABSCHLUSS_OHNE_MONAT,
  ABSCHLUSS_UNGEMESSEN, ABSCHLUSS_NOCH_OFFEN, ABSCHLUSS_OHNE_RECHT,
  historieVon, fuerNachweis, fuerLnwVorbereitung,
  LNW_OHNE_IST, LNW_NICHT_FREIGEGEBEN,
} from "../zeiterfassung.js";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21).toISOString();
const MONTAG_ISO = "2026-09-21";
const DIENSTAG_ISO = "2026-09-22";
const BAUSTELLE = "Z2-PRÜFSTAND Gleis 7";
const ANDERE = "Z2-PRÜFSTAND Gleis 9";
const NORA = "Nora Falkenbach";
const TOMASZ = "Tomasz Wierzbicki";
const SELIN = "Selin Aydemir";
const ERFUNDEN = [NORA, TOMASZ, SELIN];

/** Une semaine inventée : DEUX Kästen (deux chantiers), lundi et mardi,
 *  trois personnes. Le second chantier sert à prouver que la vue `sakra` ne
 *  voit pas l'équipe d'un autre. */
function woche() {
  const a = emptyBlock();
  a.titles[0] = BAUSTELLE; a.titles[1] = BAUSTELLE;
  a.days[0] = { ...a.days[0], uhrzeit: "06:00-14:00", kunde: "Prüfkunde", anr: "A-0007" };
  a.days[1] = { ...a.days[1], uhrzeit: "06:00-14:00", kunde: "Prüfkunde", anr: "A-0007" };
  a.pers = ERFUNDEN.map((nom) => ({
    perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d <= 1 ? "150 SA" : "",
      gemeldet: d <= 1 ? nom : "", abgerechnet: "", auto: "" })),
  }));
  const b = emptyBlock();
  b.titles[0] = ANDERE;
  b.days[0] = { ...b.days[0], uhrzeit: "20:00-04:00", kunde: "Prüfkunde", anr: "A-0009" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) =>
    ({ funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? SELIN : "",
      abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [a, b] };
}

const W = woche();

/** Les quatre magasins, remplis à la main. Chaque cas de figure est voulu :
 *  une présence avec écart, une absence QUALIFIÉE, une absence SANS motif,
 *  un magasin MUET, un Urlaub approuvé qui déborde hors des Schichten. */
function magazine() {
  return {
    anwesen: {
      // Nora, lundi : présente, et ses heures débordent de 40 minutes.
      [eKey(TAG, 0, 0, 0)]: { st: "anwesend", ts: "2026-09-21T06:02:00.000Z", name: NORA },
      // Tomasz, lundi : absent AVEC son motif — l'Einsatzleitung a tranché.
      [eKey(TAG, 0, 0, 1)]: { st: "abwesend", grund: "Krank (AU)",
        ts: "2026-09-21T09:34:00.000Z", name: TOMASZ },
      // Nora, mardi : absente SANS motif — S05, ce n'est pas un constat.
      [eKey(TAG, 0, 1, 0)]: { st: "abwesend", ts: "2026-09-22T06:10:00.000Z", name: NORA },
      // Selin, lundi, sur l'AUTRE chantier : présente.
      [eKey(TAG, 1, 0, 0)]: { st: "anwesend", ts: "2026-09-21T20:05:00.000Z", name: SELIN },
      // Selin sur le premier chantier, lundi : RIEN. Le magasin se tait.
    },
    ist: {
      [eKey(TAG, 0, 0, 0)]: { von: "06:00", bis: "14:40", st: "ok",
        ts: "2026-09-21T14:45:00.000Z", plan: 480 },
      // Un relevé SANS marque de libération : la LNW retombera sur le plan.
      [eKey(TAG, 1, 0, 0)]: { von: "20:00", bis: "04:00", st: "offen",
        ts: "2026-09-22T04:10:00.000Z", plan: 480 },
    },
    durchfuehrung: {
      [dwKey(TAG, TOMASZ)]: { ts: "2026-09-21T18:00:00.000Z", schichten: {
        [dsKey({ block: 0, tag: 0, pi: 1 })]: { st: "nicht_durchgefuehrt",
          ts: "2026-09-21T18:00:00.000Z", akteur: "Einsatzleitung (erfunden)",
          grundId: "krank", notiz: "AU liegt vor", maId: "ma-erfunden-2" } } },
    },
    conf: {},
    antraege: [
      // Un Urlaub approuvé qui couvre le mardi (Schicht) et le mercredi (pas
      // de Schicht) : la seconde moitié du Zeitbefund, par JOUR.
      { id: "antrag-erfunden-7", name: SELIN, typ: "urlaub",
        von: "2026-09-22", bis: "2026-09-23", status: "genehmigt" },
    ],
  };
}

const KLAERUNGEN = [
  // Un fil OUVERT sur le Kasten du lundi, premier chantier.
  { id: "kl-1", ref: { weekTag: TAG, bi: 0, tag: 0 }, status: "offen",
    frage: "Ist-Zeit nachreichen? (erfunden)", von: "LN-Management (erfunden)" },
  // Un fil RÉPONDU sur le même Kasten, et écrit avec des index en CHAÎNE :
  // « 0 » et 0 désignent le même Kasten, et il ne compte pas comme ouvert.
  { id: "kl-2", ref: { weekTag: TAG, bi: "0", tag: "0" }, status: "beantwortet",
    frage: "Pause? (erfunden)", antwort: "45 Minuten (erfunden)",
    antwortVon: "Einsatzleitung (erfunden)" },
  // Un fil CLOS : il n'attend plus rien non plus. Le compter par la négative
  // (« tout ce qui n'est pas répondu ») le ferait entrer dans les questions
  // en attente, et l'écran réclamerait une réponse à une affaire finie.
  { id: "kl-3", ref: { weekTag: TAG, bi: 0, tag: 0 }, status: "abgeschlossen",
    frage: "Fahrzeug? (erfunden)" },
];

const befunde = () => zeitbefundAus({ ...magazine(), week: W });
const zeilen = (opt = {}) => zeilenAus({ zeitbefunde: befunde(), klaerungen: KLAERUNGEN,
  sicht: "durchfuehrung", ...opt });
const ligne = (liste, nom, tag) =>
  (liste || []).find((z) => z.person.name === nom && z.tag === tag) || null;

// ============================================================
//  ① LES QUATRE PORTES, UNE SEULE VÉRITÉ.
// ============================================================
describe("Z2 ① la même donnée sous quatre portes, et la seule borne est celle du Sakra", () => {
  it("les quatre vues existent et chacune dit son canal d'écriture", () => {
    expect(SICHTEN).toEqual(["durchfuehrung", "ln", "lohn", "sakra"]);
    expect(sichtRegel("durchfuehrung").kanal).toBe("einsatzleiter");
    expect(sichtRegel("ln").kanal).toBe("lnb");
    expect(sichtRegel("lohn").kanal).toBe("lohn");
    expect(sichtRegel("sakra").kanal).toBe("sakra");
    // Une vue inconnue ne fabrique pas une cinquième porte : elle retombe sur
    // celle de la Durchführung, nommée.
    expect(sichtRegel("erfunden")).toBe(sichtRegel("durchfuehrung"));
  });

  it("durchfuehrung, ln et lohn voient EXACTEMENT les mêmes lignes", () => {
    const d = zeilen({ sicht: "durchfuehrung" });
    for (const s of ["ln", "lohn"]) {
      const autre = zeilen({ sicht: s });
      expect(autre.map((z) => z.id), s).toEqual(d.map((z) => z.id));
      // …et les mêmes FAITS, pas seulement les mêmes identités.
      expect(autre.map((z) => z.praesenz.status), s).toEqual(d.map((z) => z.praesenz.status));
      expect(autre.map((z) => (z.ist ? z.ist.von : null)), s)
        .toEqual(d.map((z) => (z.ist ? z.ist.von : null)));
    }
  });

  it("la vue sakra ne montre que SON équipe et SON jour", () => {
    const s = zeilen({ sicht: "sakra", heute: MONTAG_ISO, eigenesTeam: BAUSTELLE });
    expect(s.length, "trois personnes, un seul jour, un seul chantier").toBe(3);
    for (const z of s) {
      expect(z.baustelle, "jamais l'équipe d'un autre chantier").toBe(BAUSTELLE);
      expect(z.tag, "jamais un autre jour").toBe(MONTAG_ISO);
    }
    // Selin est sur les DEUX chantiers ce lundi : la vue n'en retient qu'un.
    expect(s.filter((z) => z.person.name === SELIN).length).toBe(1);
  });

  it("sans équipe ou sans jour connus, la vue sakra SE TAIT, et dit pourquoi", () => {
    expect(sichtHindernis({ sicht: "sakra", heute: MONTAG_ISO, eigenesTeam: "" }))
      .toBe(SAKRA_OHNE_TEAM);
    expect(sichtHindernis({ sicht: "sakra", heute: "", eigenesTeam: BAUSTELLE }))
      .toBe(SAKRA_OHNE_TAG);
    // Elle se tait : elle ne montre PAS tout le monde par défaut.
    expect(zeilen({ sicht: "sakra", heute: MONTAG_ISO, eigenesTeam: "" })).toEqual([]);
    // …et les trois autres portes n'ont aucun obstacle.
    for (const s of ["durchfuehrung", "ln", "lohn"])
      expect(sichtHindernis({ sicht: s }), s).toBe("");
  });
});

// ============================================================
//  ② `null` N'EST PAS `[]` — DE BOUT EN BOUT.
// ============================================================
describe("Z2 ② une lecture qui n'a pas eu lieu ne se lit jamais « aucune »", () => {
  it("chaque service rend null pour null, et jamais une liste vide", () => {
    expect(zeilenAus({ zeitbefunde: null })).toBeNull();
    expect(filtern(null, {})).toBeNull();
    expect(zaehler(null)).toBeNull();
    expect(filterWerte(null)).toBeNull();
    expect(gruppieren(null)).toBeNull();
    expect(flachAusGruppen(null)).toBeNull();
    expect(abschlussHindernis({ zeitbefunde: null })).toBeNull();
    expect(fuerNachweis(null)).toBeNull();
    expect(fuerLnwVorbereitung(null)).toBeNull();
    // Le témoin positif : une liste VIDE est bien une liste, et elle compte 0.
    expect(zeilenAus({ zeitbefunde: [] })).toEqual([]);
    expect(zaehler([])).toMatchObject({ gesamt: 0 });
  });

  it("des Klärungen non lues se disent « pas mesuré », jamais « zéro »", () => {
    const sans = zeilenAus({ zeitbefunde: befunde(), klaerungen: null });
    for (const z of sans) {
      expect(z.klaerung, "aucun compte inventé").toBeNull();
      expect(z.klaerungUnbekannt).toBe(true);
    }
    // …et le filtre « en Klärung » ne range pas cet inconnu du côté du « non
    // ouvert » : il ne le retient simplement pas, ce qui se voit au compteur.
    expect(zaehler(sans).klaerung).toBe(0);
    expect(zaehler(zeilen()).klaerung, "avec la liste lue, le fil OUVERT compte")
      .toBeGreaterThan(0);
  });

  it("une ligne sans Schicht n'a pas de fil possible — et ce n'est pas zéro", () => {
    const mittwoch = ligne(zeilen(), SELIN, "2026-09-23");
    expect(mittwoch, "le jour d'Urlaub hors Schicht existe").toBeTruthy();
    expect(mittwoch.ort, "aucune case dans les trois clés d'hier").toBeNull();
    expect(mittwoch.klaerung, "pas de fil possible : null, pas 0").toBeNull();
  });

  it("un magasin MUET rend « offen », jamais « anwesend »", () => {
    const selinMontag = zeilen().find((z) => z.person.name === SELIN
      && z.tag === MONTAG_ISO && z.baustelle === BAUSTELLE);
    expect(selinMontag.praesenz.status).toBe("offen");
    expect(selinMontag.praesenz.chip).toBe("slate");
    expect(selinMontag.ist, "pas d'heures inventées").toBeNull();
  });
});

// ============================================================
//  ③ LES FILTRES — LES QUATRE MARQUES ET LES TROIS VALEURS.
// ============================================================
describe("Z2 ③ les filtres retiennent ce qu'ils nomment, et se cumulent", () => {
  it("les quatre marques sont celles de la mission", () => {
    expect(FILTER_MARKE_IDS)
      .toEqual(["vor_abschluss", "ohne_befund", "abweichung", "klaerung"]);
  });

  it("« absent sans constat » ne retient QUE l'absence sans motif", () => {
    const r = filtern(zeilen(), { marken: ["ohne_befund"] });
    expect(r.map((z) => `${z.person.name}|${z.tag}`)).toEqual([`${NORA}|${DIENSTAG_ISO}`]);
    // Tomasz est absent AVEC motif : il n'y est pas.
    expect(r.some((z) => z.person.name === TOMASZ)).toBe(false);
  });

  it("« écart » ne retient qu'une différence MESURÉE et non nulle", () => {
    const r = filtern(zeilen(), { marken: ["abweichung"] });
    expect(r.length).toBe(1);
    expect(r[0].person.name).toBe(NORA);
    expect(r[0].abweichung.text, "en clair, le signe avant le chiffre").toBe("+0:40");
    // Selin, sur l'AUTRE chantier, a fait 20:00–04:00 pour un plan identique :
    // l'écart est ±0:00, donc il n'est PAS un écart. (Elle porte DEUX lignes ce
    // lundi, une par chantier : on nomme celle qu'on mesure, on ne prend pas
    // « la première qui vient ».)
    const autre = zeilen().find((z) => z.person.name === SELIN
      && z.tag === MONTAG_ISO && z.baustelle === ANDERE);
    expect(autre.abweichung.minuten).toBe(0);
    expect(r.some((z) => z.person.name === SELIN)).toBe(false);
  });

  it("deux marques RESSERRENT au lieu d'ajouter", () => {
    const a = filtern(zeilen(), { marken: ["vor_abschluss"] });
    const b = filtern(zeilen(), { marken: ["abweichung"] });
    const ensemble = filtern(zeilen(), { marken: ["vor_abschluss", "abweichung"] });
    expect(ensemble.length).toBeLessThanOrEqual(Math.min(a.length, b.length));
    for (const z of ensemble) {
      expect(a.some((x) => x.id === z.id)).toBe(true);
      expect(b.some((x) => x.id === z.id)).toBe(true);
    }
  });

  it("les trois valeurs filtrent par chantier, par personne et par canal de saisie", () => {
    expect(filtern(zeilen(), { baustelle: ANDERE }).every((z) => z.baustelle === ANDERE)).toBe(true);
    expect(filtern(zeilen(), { person: TOMASZ }).every((z) => z.person.name === TOMASZ)).toBe(true);
    // Sans provenance dans le sidecar, aucune ligne ne porte de canal — et le
    // filtre le dit en ne rendant rien, au lieu de tout rendre.
    expect(filtern(zeilen(), { kanal: "sakra" })).toEqual([]);
  });

  it("les valeurs proposées viennent des lignes — jamais un chantier absent de l'écran", () => {
    const w = filterWerte(zeilen());
    expect(w.baustellen).toEqual([BAUSTELLE, ANDERE].sort((a, b) => a.localeCompare(b)));
    expect(w.personen).toEqual([...ERFUNDEN].sort((a, b) => a.localeCompare(b)));
    expect(w.kanaele, "aucune provenance dans ce monde").toEqual([]);
  });

  it("chaque marque compte ce qu'elle retiendrait SEULE", () => {
    const z = zaehler(zeilen());
    for (const id of FILTER_MARKE_IDS)
      expect(z[id], id).toBe(filtern(zeilen(), { marken: [id] }).length);
    expect(z.gesamt).toBe(zeilen().length);
  });
});

// ============================================================
//  ④ LES GROUPES — PAR CHANTIER, PUIS PAR KASTEN-JOUR.
// ============================================================
describe("Z2 ④ la grille se lit par chantier puis par Kasten-jour", () => {
  it("chaque chantier a son groupe, et l'absence sans Schicht le sien, nommé", () => {
    const g = gruppieren(zeilen());
    const noms = g.map((x) => (x.ohneBaustelle ? "__ohne__" : x.baustelle));
    expect(noms).toContain(BAUSTELLE);
    expect(noms).toContain(ANDERE);
    expect(noms[noms.length - 1], "les journées sans chantier en dernier").toBe("__ohne__");
    const sans = g.find((x) => x.ohneBaustelle);
    expect(sans.zeilen.every((z) => z.ort === null), "aucune case de Kasten").toBe(true);
  });

  it("un Kasten-jour rassemble les personnes d'un même chantier et d'un même jour", () => {
    const g = gruppieren(zeilen()).find((x) => x.baustelle === BAUSTELLE);
    const lundi = g.kaesten.find((k) => k.tag === MONTAG_ISO);
    expect(lundi.zeilen.map((z) => z.person.name).sort()).toEqual([...ERFUNDEN].sort());
    expect(lundi.kasten, "le Kasten porte ses coordonnées").toBe(`${TAG}|0|0`);
    // Et le mardi est un AUTRE Kasten, pas la suite du même.
    const mardi = g.kaesten.find((k) => k.tag === DIENSTAG_ISO);
    expect(mardi.id).not.toBe(lundi.id);
  });

  it("l'ordre à plat est celui que les flèches suivent", () => {
    const g = gruppieren(zeilen());
    const plat = flachAusGruppen(g);
    expect(plat.length).toBe(zeilen().length);
    let i = 0;
    for (const gr of g) for (const k of gr.kaesten) for (const z of k.zeilen) {
      expect(plat[i].id, `position ${i}`).toBe(z.id);
      i += 1;
    }
  });
});

// ============================================================
//  ⑤ L'ÉCART EN CLAIR — ET L'INCONNU QUI N'EST PAS ZÉRO.
// ============================================================
describe("Z2 ⑤ l'écart se dit en clair, et un inconnu ne vaut pas « ±0:00 »", () => {
  it("le calcul vient de differenz.js, signe compris", () => {
    const nora = ligne(zeilen(), NORA, MONTAG_ISO);
    expect(nora.abweichung).toMatchObject({ minuten: 40, art: "mehr", text: "+0:40" });
  });

  it("sans heures réelles, l'écart est null — pas « ±0:00 »", () => {
    const tomasz = ligne(zeilen(), TOMASZ, MONTAG_ISO);
    expect(tomasz.ist, "personne n'a saisi ses heures").toBeNull();
    expect(tomasz.abweichung, "on ne dit pas « égal » de ce que personne n'a mesuré")
      .toBeNull();
  });

  it("un statut se lit dans sa pastille, et la pastille porte sa teinte", () => {
    const nora = ligne(zeilen(), NORA, MONTAG_ISO);
    expect(nora.praesenz).toMatchObject({ status: "anwesend", chip: "green" });
    const tomasz = ligne(zeilen(), TOMASZ, MONTAG_ISO);
    expect(tomasz.praesenz).toMatchObject({ status: "abwesend", chip: "red" });
    expect(tomasz.durchfuehrung).toMatchObject({ status: "nicht_durchgefuehrt", chip: "red" });
    const selin = zeilen().find((z) => z.person.name === SELIN && z.tag === MONTAG_ISO
      && z.baustelle === BAUSTELLE);
    expect(selin.praesenz.chip, "un magasin muet est neutre, pas vert").toBe("slate");
  });
});

// ============================================================
//  ⑥ LE CLAVIER.
// ============================================================
describe("Z2 ⑥ les flèches, Entrée et Échap", () => {
  const plat = () => flachAusGruppen(gruppieren(zeilen()));

  it("trois colonnes se saisissent, et leur identifiant se relit", () => {
    expect(SPALTEN).toEqual(["praesenz", "ist", "durchfuehrung"]);
    const id = zellId("s:abc|p:nora", "ist");
    expect(zellTeile(id)).toEqual({ zeileId: "s:abc|p:nora", spalte: "ist" });
    expect(zellTeile("n'importe quoi"), "aucune case inventée").toBeNull();
  });

  it("sans case active, la première flèche pose le regard sur la première case", () => {
    const l = plat();
    expect(tastenZiel({ zeilen: l, aktuell: "", taste: "ArrowDown" }))
      .toEqual({ art: "gehe", ziel: zellId(l[0].id, "praesenz") });
  });

  it("les flèches verticales suivent l'ordre où l'œil lit", () => {
    const l = plat();
    const depart = zellId(l[0].id, "ist");
    expect(tastenZiel({ zeilen: l, aktuell: depart, taste: "ArrowDown" }))
      .toEqual({ art: "gehe", ziel: zellId(l[1].id, "ist") });
    expect(tastenZiel({ zeilen: l, aktuell: zellId(l[1].id, "ist"), taste: "ArrowUp" }))
      .toEqual({ art: "gehe", ziel: zellId(l[0].id, "ist") });
  });

  it("les flèches horizontales restent DANS la ligne et butent aux bords", () => {
    const l = plat();
    expect(tastenZiel({ zeilen: l, aktuell: zellId(l[0].id, "praesenz"), taste: "ArrowRight" }))
      .toEqual({ art: "gehe", ziel: zellId(l[0].id, "ist") });
    // Au bord gauche, rien ne bouge : on ne saute pas à la ligne d'avant.
    expect(tastenZiel({ zeilen: l, aktuell: zellId(l[0].id, "praesenz"), taste: "ArrowLeft" }))
      .toBeNull();
    // Au bord droit non plus.
    expect(tastenZiel({ zeilen: l, aktuell: zellId(l[0].id, "durchfuehrung"), taste: "ArrowRight" }))
      .toBeNull();
    // …et au bord haut, ni au bord bas.
    expect(tastenZiel({ zeilen: l, aktuell: zellId(l[0].id, "ist"), taste: "ArrowUp" })).toBeNull();
    expect(tastenZiel({ zeilen: l, aktuell: zellId(l[l.length - 1].id, "ist"), taste: "ArrowDown" }))
      .toBeNull();
  });

  it("Entrée déplie, Échap replie — même sans case active", () => {
    const l = plat();
    const c = zellId(l[0].id, "praesenz");
    expect(tastenZiel({ zeilen: l, aktuell: c, taste: "Enter" }))
      .toMatchObject({ art: "oeffnen", ziel: c, spalte: "praesenz" });
    expect(tastenZiel({ zeilen: l, aktuell: c, taste: "Escape" })).toEqual({ art: "schliessen" });
    expect(tastenZiel({ zeilen: [], aktuell: "", taste: "Escape" }), "Échap sort toujours")
      .toEqual({ art: "schliessen" });
    expect(tastenZiel({ zeilen: l, aktuell: c, taste: "x" }), "une touche inconnue ne fait rien")
      .toBeNull();
  });

  it("Home et End vont aux deux bords de la ligne", () => {
    const l = plat();
    expect(tastenZiel({ zeilen: l, aktuell: zellId(l[0].id, "ist"), taste: "Home" }))
      .toEqual({ art: "gehe", ziel: zellId(l[0].id, "praesenz") });
    expect(tastenZiel({ zeilen: l, aktuell: zellId(l[0].id, "ist"), taste: "End" }))
      .toEqual({ art: "gehe", ziel: zellId(l[0].id, "durchfuehrung") });
  });
});

// ============================================================
//  ⑦ LA CLÔTURE REFUSE EN NOMMANT.
// ============================================================
describe("Z2 ⑦ la clôture du mois nomme les personnes encore offen", () => {
  it("elle refuse, et la liste des noms est triée et sans doublon", () => {
    const h = abschlussHindernis({ zeitbefunde: befunde(), monat: "2026-09" });
    expect(h.erlaubt).toBe(false);
    expect(h.namen.length, "des noms, pas un booléen nu").toBeGreaterThan(0);
    expect([...h.namen].sort((a, b) => a.localeCompare(b)), "triés").toEqual(h.namen);
    expect(new Set(h.namen).size, "sans doublon").toBe(h.namen.length);
    expect(h.namen).toContain(SELIN);   // sa journée du lundi est encore muette
  });

  it("un mois SANS rien d'ouvert autorise, et le dit", () => {
    const h = abschlussHindernis({ zeitbefunde: [], monat: "2026-09" });
    expect(h).toMatchObject({ erlaubt: true, namen: [], anzahl: 0, monat: "2026-09" });
  });

  it("un autre mois ne compte pas les journées de celui-ci", () => {
    const h = abschlussHindernis({ zeitbefunde: befunde(), monat: "2026-10" });
    expect(h).toMatchObject({ erlaubt: true, namen: [] });
  });

  it("le refus du bouton a QUATRE causes, et jamais un « non » nu", () => {
    const ok = { hatZiel: true, darf: true, monat: "2026-09",
      hindernis: { erlaubt: true, namen: [] } };
    const g = (x) => abschlussSperrGrund(x).grund;
    // ① pas de destination ② pas de droit ③ pas de mois ④ rien de mesuré
    expect(g({ ...ok, hatZiel: false })).toBe(ABSCHLUSS_OHNE_ZIEL);
    expect(g({ ...ok, darf: false, refus: "Profil X darf nicht" })).toBe("Profil X darf nicht");
    expect(g({ ...ok, darf: false }), "sans texte de refus, un motif quand même")
      .toBe(ABSCHLUSS_OHNE_RECHT);
    expect(g({ ...ok, monat: "" })).toBe(ABSCHLUSS_OHNE_MONAT);
    expect(g({ ...ok, monat: "2026" }), "un mois mal formé n'est pas un mois")
      .toBe(ABSCHLUSS_OHNE_MONAT);
    expect(g({ ...ok, hindernis: null })).toBe(ABSCHLUSS_UNGEMESSEN);
    // ⑤ et, en dernier, les personnes — nommées À CÔTÉ de la clé, jamais
    //   dedans : une clé qui porte un nom ne se traduit pas (S74).
    const offen = abschlussSperrGrund({ ...ok,
      hindernis: { erlaubt: false, namen: [NORA, SELIN] } });
    expect(offen.grund).toBe(ABSCHLUSS_NOCH_OFFEN);
    expect(offen.namen).toEqual([NORA, SELIN]);
    for (const cause of [ABSCHLUSS_OHNE_ZIEL, ABSCHLUSS_OHNE_MONAT,
      ABSCHLUSS_UNGEMESSEN, ABSCHLUSS_NOCH_OFFEN, ABSCHLUSS_OHNE_RECHT, ABSCHLUSS_OHNE_RECHT])
      expect(cause, "aucune clé ne porte de nom ni de nombre").not.toMatch(/\d|:/);
    // Rien ne s'y oppose : "" — et c'est la seule valeur qui ouvre le bouton.
    expect(abschlussSperrGrund(ok)).toEqual({ grund: "", namen: [] });
    // Un appel SANS rien ne rend jamais "" : le défaut est le refus.
    expect(g()).toBe(ABSCHLUSS_OHNE_ZIEL);
  });
});

// ============================================================
//  ⑧ LES GESTES EN MASSE — CE QU'ILS ÉCRIRAIENT, ET CE QU'ILS SAUTENT.
// ============================================================
describe("Z2 ⑧ un geste en masse dit ce qu'il saute, et pourquoi", () => {
  const kastenMontag = () => gruppieren(zeilen())
    .find((g) => g.baustelle === BAUSTELLE).kaesten.find((k) => k.tag === MONTAG_ISO);

  it("« tous présents » ne touche QUE les lignes encore offen", () => {
    const { auftraege, uebersprungen } = kastenAnwesendAuftrag(kastenMontag(),
      { akteur: "EL (erfunden)", rolle: "einsatzleiter", kanal: "einsatzleiter" });
    expect(auftraege.map((a) => a.person.name), "seule la ligne muette").toEqual([SELIN]);
    expect(auftraege[0]).toMatchObject({ status: "anwesend", kanal: "einsatzleiter" });
    // Nora (présente) et Tomasz (absent qualifié) sont NOMMÉS comme sautés.
    expect(uebersprungen.map((u) => u.name).sort()).toEqual([NORA, TOMASZ].sort());
    for (const u of uebersprungen) expect(u.grund).toBe(SPRUNG_SCHON_QUALIFIZIERT);
  });

  it("« heures du plan » n'écrase aucune mesure, et le dit ligne par ligne", () => {
    const { eintraege, uebersprungen } = kastenNachPlanAuftrag(kastenMontag());
    // Nora a déjà ses heures : elle est sautée, avec son motif.
    const nora = uebersprungen.find((u) => u.name === NORA);
    expect(nora.grund).toBe(SPRUNG_SCHON_ERFASST);
    // Tomasz et Selin n'en ont pas : le plan de 06:00–14:00 leur est proposé.
    expect(eintraege.map((e) => e.person.name).sort()).toEqual([SELIN, TOMASZ].sort());
    for (const e of eintraege) expect(e).toMatchObject({ von: "06:00", bis: "14:00" });
  });

  it("une ligne SANS heure de plan est sautée, elle n'entre pas à blanc", () => {
    const faux = { zeilen: [{ person: { name: "Ohne Plan (erfunden)" },
      ort: { weekTag: TAG, bi: 0, d: 0, pi: 9 }, plan: { von: "", bis: "" },
      ist: null, sid: "x", tag: MONTAG_ISO }] };
    const r = kastenNachPlanAuftrag(faux);
    expect(r.eintraege).toEqual([]);
    expect(r.uebersprungen[0].grund).toBe(SPRUNG_OHNE_PLANZEIT);
  });

  it("une journée SANS Schicht n'a aucune case de Kasten, et le geste le nomme", () => {
    const sans = gruppieren(zeilen()).find((g) => g.ohneBaustelle).kaesten[0];
    for (const r of [kastenAnwesendAuftrag(sans, {}), kastenDurchfuehrungAuftrag(sans, {})]) {
      const liste = r.auftraege || r.eintraege;
      expect(liste).toEqual([]);
      expect(r.uebersprungen[0].grund).toBe(SPRUNG_OHNE_SCHICHT);
    }
    expect(kastenNachPlanAuftrag(sans).uebersprungen[0].grund).toBe(SPRUNG_OHNE_SCHICHT);
  });

  it("« Kasten durchgeführt » ne réécrit pas un constat déjà posé", () => {
    const { auftraege, uebersprungen } = kastenDurchfuehrungAuftrag(kastenMontag(),
      { status: "durchgefuehrt", akteur: "EL (erfunden)", rolle: "einsatzleiter" });
    // Tomasz porte « nicht_durchgefuehrt » avec son motif : on n'y touche pas.
    expect(uebersprungen.find((u) => u.name === TOMASZ).grund).toBe(SPRUNG_SCHON_BEFUNDET);
    expect(auftraege.map((a) => a.person.name).sort()).toEqual([NORA, SELIN].sort());
    for (const a of auftraege)
      expect(a).toMatchObject({ status: "durchgefuehrt", baustelle: BAUSTELLE });
  });
});

// ============================================================
//  ⑨ LES DEUX SORTIES — AUCUNE VALEUR FABRIQUÉE.
// ============================================================
describe("Z2 ⑨ ce que l'écran remet au Nachweis et à la LNW-Vorbereitung", () => {
  it("la LNW reçoit la carte `ist` par la clé que lit lnwZeile, et rien d'inventé", () => {
    const r = fuerLnwVorbereitung(befunde());
    expect(Object.keys(r.ist), "une entrée par relevé existant")
      .toEqual(expect.arrayContaining([eKey(TAG, 0, 0, 0), eKey(TAG, 1, 0, 0)]));
    expect(r.ist[eKey(TAG, 0, 0, 0)]).toMatchObject({ von: "06:00", bis: "14:40", st: "ok" });
    // Les journées SANS relevé sont nommées, jamais remplies par le plan ici.
    expect(r.offen.length).toBeGreaterThan(0);
    for (const o of r.offen) expect(o.grund).toBe(LNW_OHNE_IST);
    expect(r.offen.some((o) => o.name === TOMASZ)).toBe(true);
  });

  it("un relevé NON libéré est nommé — sinon la LNW retomberait sur le plan en silence", () => {
    const r = fuerLnwVorbereitung(befunde());
    const selin = r.nichtFreigegeben.find((x) => x.name === SELIN);
    expect(selin, "le relevé 20:00–04:00 porte st « offen », pas « ok »").toBeTruthy();
    expect(selin.grund).toBe(LNW_NICHT_FREIGEGEBEN);
    // Nora, elle, est libérée : elle n'est pas dans cette liste.
    expect(r.nichtFreigegeben.some((x) => x.name === NORA)).toBe(false);
  });

  it("le Nachweis reçoit par personne ses journées ET ce qui lui manque", () => {
    const r = fuerNachweis(befunde(), { monat: "2026-09" });
    expect(r.monat).toBe("2026-09");
    expect(r.personen.map((p) => p.name)).toEqual([...ERFUNDEN].sort((a, b) => a.localeCompare(b)));
    const nora = r.personen.find((p) => p.name === NORA);
    expect(nora.tage.find((t) => t.tag === MONTAG_ISO))
      .toMatchObject({ praesenz: "anwesend", ist: { von: "06:00", bis: "14:40" } });
    // Le mardi de Nora : absente SANS motif — le manque est nommé, pas comblé.
    const manque = nora.fehlt.find((f) => f.tag === DIENSTAG_ISO);
    expect(manque.was).toContain("abwesenheitsgrund");
    expect(r.vollstaendig, "il reste des trous, et on le dit").toBe(false);
  });

  it("un mois sans journée rend une liste vide ET la dit complète — pas null", () => {
    const r = fuerNachweis(befunde(), { monat: "2026-10" });
    expect(r.personen).toEqual([]);
    expect(r.vollstaendig).toBe(true);
    expect(r.ist).toEqual({});
  });
});

// ============================================================
//  ⑩ L'HISTORIQUE D'UNE CASE.
// ============================================================
describe("Z2 ⑩ l'historique d'une case dit ce qu'il n'a pas lu", () => {
  it("sans journal lu, il le dit — et ne rend pas « aucune ligne »", () => {
    const h = historieVon(ligne(zeilen(), NORA, MONTAG_ISO), null);
    expect(h.verlauf).toBeNull();
    expect(h.verlaufUnbekannt).toBe(true);
    expect(h.quellen, "aucune provenance dans ce monde : une liste VIDE, pas null")
      .toEqual([]);
  });

  it("avec un journal lu, il ne garde que les lignes de CETTE case, les plus récentes d'abord", () => {
    const z = ligne(zeilen(), NORA, MONTAG_ISO);
    const journal = [
      { ts: "2026-09-21T06:02:00.000Z", aktion: "zeitbefund_qualifiziert", ref: { id: z.id } },
      { ts: "2026-09-21T14:45:00.000Z", aktion: "zeitbefund_ist_gesetzt", ref: { id: z.id } },
      { ts: "2026-09-21T18:00:00.000Z", aktion: "zeitbefund_qualifiziert", ref: { id: "autre" } },
    ];
    const h = historieVon(z, journal);
    expect(h.verlauf.map((e) => e.aktion))
      .toEqual(["zeitbefund_ist_gesetzt", "zeitbefund_qualifiziert"]);
  });

  it("une case qui n'existe plus se dit, elle ne se fabrique pas", () => {
    expect(historieVon(null, [])).toBeNull();
  });

  it("le fil de Klärung est MONTRÉ, avec son statut tel que son module l'écrit", () => {
    const z = ligne(zeilen(), NORA, MONTAG_ISO);
    // Trois fils sur ce Kasten, un seul OUVERT : « clos » n'attend plus rien.
    expect(z.klaerung.anzahl).toBe(3);
    expect(z.klaerung.offen, "seul « offen » est une question en attente").toBe(1);
    const h = historieVon(z, null);
    expect(h.klaerung.fils.map((f) => f.status))
      .toEqual(["offen", "beantwortet", "abgeschlossen"]);
    // La question et la réponse viennent du module, mot pour mot.
    expect(h.klaerung.fils[0].frage).toBe("Ist-Zeit nachreichen? (erfunden)");
    expect(h.klaerung.fils[1].antwort).toBe("45 Minuten (erfunden)");
  });

  it("sans liste de Klärung, le panneau le DIT — il ne montre pas « aucune »", () => {
    const sans = zeilenAus({ zeitbefunde: befunde(), klaerungen: null });
    const h = historieVon(ligne(sans, NORA, MONTAG_ISO), null);
    expect(h.klaerungUnbekannt).toBe(true);
    expect(h.klaerung).toBeNull();
  });
});
