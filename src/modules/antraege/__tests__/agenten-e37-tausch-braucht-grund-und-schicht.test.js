// ============================================================
//  DÉCISION 37 du 06.09.2026 (ENTSCHEIDUNGEN-26-2026-09-05.md, § « Décisions
//  32 à 44 ») — mot pour mot :
//
//    « 37 | Schichttausch déposé sans Schicht nommée (S29) | LE DÉPÔT EXIGE
//      GRUND ET SCHICHT — la porte `antragFehler` s'aligne sur
//      `tauschUmsetzbarFehler` ; les deux <select> refusent le vide. »
//
//  CE QUI ÉTAIT MESURÉ (S29, confirmation KONF2 du 05.09 au soir). Deux
//  portes de la même maison, deux sévérités :
//   · au DÉPÔT, `antragFehler` lisait un OU — un motif SEUL suffisait, et la
//     demande naissait sans qu'aucune case du plan ne soit visée ;
//   · à l'EXÉCUTION, `tauschUmsetzbarFehler` refuse d'écrire quoi que ce soit
//     sans Schicht nommée ni collègue nommé.
//  L'homme apprenait donc des jours plus tard, après l'accord de son
//  collègue et celui de l'Einsatzleitung, que sa demande ne pouvait rien
//  produire. La sonde de la voie 5 s'y est prise elle-même : elle tapait le
//  motif et cliquait « Antrag senden » sans toucher au <select> « Welche
//  Schicht », l'Antrag partait avec `schichtRef: null`, et aucun storno ne
//  pouvait le faire tomber.
//
//  CE QUE CE BANC MESURE. Les QUATRE combinaisons de (Grund × Schicht) sur
//  la règle pure ET par la porte réelle du magasin : une seule passe. Puis
//  les deux <select> de l'écran du Mitarbeiter, qui n'offrent plus le vide,
//  et le refus qui se lit à côté du bouton (n°124).
//
//  Aucun réseau : magasin en mémoire (MEM/DEMO de lib/storage.js).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay, dateLabel } from "../../../lib/dates.js";
import { gleicherName } from "../../../lib/format.js";

// Les cloches sont enveloppées : ce banc ne les compte pas, il ne veut pas
// qu'elles parlent au réseau.
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => n, zurueckziehen: async () => {} } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { planungRepository } = await import("../../../data/repositories/planung.js");
const { antragFehler, schichtBenannt, schichtFindetStatt } = await import("../logic.js");
const { tauschUmsetzbarFehler } = await import("../timeline.js");

const ECRAN = readFileSync(new URL("../components/MaSonstigeAntraege.jsx", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");

const TAG = "P-E37-WOCHE";
const DO = 3;
const MA_ID = "p-e37-ma1";
const MA_NAME = "P-E37-MA1";
const KOLLEGE_ID = "p-e37-ma2";
const GRUND = "Arzttermin — Entscheidung 37";

const heute = new Date();
const montag = new Date(heute);
montag.setHours(0, 0, 0, 0);
montag.setDate(montag.getDate() - ((montag.getDay() + 6) % 7));

function woche() {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  b.titles[DO] = "P-E37-BAU";
  b.days[DO].uhrzeit = "08:00-16:00";
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SI", gemeldet: "", abgerechnet: "" })) }];
  b.pers[0].perDay[DO].gemeldet = MA_NAME;
  return { tag: TAG, monday: isoDay(montag), blocks: [b] };
}

/** La référence telle que l'écran du Mitarbeiter la construit
 *  (`MaSonstigeAntraege.jsx#meineSchichten`) : jamais fabriquée à la main. */
function refWieDerBildschirm(week) {
  const [e] = weekEinsaetze(week)
    .filter((x) => gleicherName(x.name, MA_NAME) && schichtFindetStatt(x));
  if (!e) return null;
  const dd = dayDate(week.monday, e.tag);
  return { key: `${e.block}:${e.tag}:${e.pi}`,
    weekTag: week.tag, block: e.block, tag: e.tag, pi: e.pi,
    datum: dd ? isoDay(dd) : null, baustelle: e.baustelle || "",
    uhrzeit: e.uhrzeit || "",
    label: `${dd ? dateLabel(dd) : "—"} · ${e.baustelle || "—"}` };
}

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await planungRepository.writeWeek(TAG, woche());
});

// ============================================================
//  ① LES QUATRE COMBINAISONS — UNE SEULE PASSE.
// ============================================================
describe("décision 37 ① — Grund × Schicht : quatre combinaisons, une seule passe", () => {
  it("la règle pure ne laisse passer que « Grund ET Schicht »", async () => {
    const week = await planungRepository.readWeek(TAG);
    const ref = refWieDerBildschirm(week);
    expect(ref, "l'écran doit offrir la case du jeudi").toBeTruthy();

    const basis = { typ: "tausch", mitarbeiterId: MA_ID, zielMitarbeiterId: KOLLEGE_ID };
    const combinaisons = [
      { nom: "ni Grund ni Schicht", a: { ...basis }, passe: false },
      { nom: "Grund seul", a: { ...basis, grund: GRUND }, passe: false },
      { nom: "Schicht seule", a: { ...basis, schichtRef: { ...ref } }, passe: false },
      { nom: "Grund ET Schicht", a: { ...basis, grund: GRUND, schichtRef: { ...ref } }, passe: true },
    ];
    for (const c of combinaisons) {
      const fehler = antragFehler(c.a);
      if (c.passe) expect(fehler, `« ${c.nom} » doit passer`).toBeNull();
      else expect(fehler, `« ${c.nom} » doit être refusé`).toBe("Grund und Schicht angeben");
    }
    // …et une seule des quatre passe : le compte, pas seulement chaque ligne.
    expect(combinaisons.filter((c) => antragFehler(c.a) === null)).toHaveLength(1);
  });

  it("le MAGASIN dit la même chose que la règle — les trois refus n'écrivent rien", async () => {
    const week = await planungRepository.readWeek(TAG);
    const ref = refWieDerBildschirm(week);
    const depot = (extra) => repo.antragStellen({ mitarbeiterId: MA_ID, name: MA_NAME,
      typ: "tausch", zielMitarbeiterId: KOLLEGE_ID, ...extra });

    await expect(depot({}), "ni Grund ni Schicht").rejects.toThrow(/Grund und Schicht/);
    await expect(depot({ grund: GRUND }), "Grund seul").rejects.toThrow(/Grund und Schicht/);
    await expect(depot({ schichtRef: { ...ref } }), "Schicht seule").rejects.toThrow(/Grund und Schicht/);
    expect((await repo.uebersicht()).antraege, "aucun refus n'a laissé de ligne").toHaveLength(0);

    const a = await depot({ grund: GRUND, schichtRef: { ...ref } });
    expect(a.status, "un Tausch qui nomme son collègue attend sa Zusage").toBe("kollege");
    expect((await repo.uebersicht()).antraege).toHaveLength(1);
  });
});

// ============================================================
//  ② LA PORTE DU DÉPÔT S'ALIGNE SUR CELLE DE L'EXÉCUTION.
// ============================================================
describe("décision 37 ② — `antragFehler` s'aligne sur `tauschUmsetzbarFehler`", () => {
  it("ce que l'exécution refuse d'écrire, le dépôt refuse de recevoir", async () => {
    const week = await planungRepository.readWeek(TAG);
    const ref = refWieDerBildschirm(week);
    // Les deux manques que l'exécution nomme, jugés au dépôt sur le MÊME état.
    const ohneSchicht = { typ: "tausch", status: "genehmigt", grund: GRUND,
      mitarbeiterId: MA_ID, zielMitarbeiterId: KOLLEGE_ID, schichtRef: null };
    const ohneKollegen = { typ: "tausch", status: "genehmigt", grund: GRUND,
      mitarbeiterId: MA_ID, zielMitarbeiterId: "", schichtRef: { ...ref } };
    expect(tauschUmsetzbarFehler(ohneSchicht)).toBeTruthy();
    expect(antragFehler(ohneSchicht), "le dépôt ne l'accepte plus non plus").toBeTruthy();
    expect(tauschUmsetzbarFehler(ohneKollegen)).toBeTruthy();
    expect(antragFehler(ohneKollegen), "le « — egal — » ne se dépose plus").toBeTruthy();
    // …et le complet passe des deux côtés.
    const komplett = { ...ohneSchicht, schichtRef: { ...ref } };
    expect(tauschUmsetzbarFehler(komplett)).toBeNull();
    expect(antragFehler(komplett)).toBeNull();
  });

  it("« la Schicht est-elle nommée ? » n'a qu'UNE lecture pour les deux portes", () => {
    // Une seule autorité : si elle bouge, les deux portes bougent ensemble.
    expect(schichtBenannt(null)).toBe(false);
    expect(schichtBenannt("z1"), "une chaîne ne désigne aucune case").toBe(false);
    expect(schichtBenannt({ weekTag: "2026-W37" })).toBe(false);
    expect(schichtBenannt({ weekTag: "2026-W37", block: 0 })).toBe(false);
    expect(schichtBenannt({ weekTag: "2026-W37", block: 0, tag: 0 }),
      "le lundi vaut 0 : `!r.tag` l'aurait refusé").toBe(true);
    // Les deux portes, sur cette forme incomplète, disent chacune leur mot.
    const halb = { typ: "tausch", status: "genehmigt", grund: GRUND,
      mitarbeiterId: MA_ID, zielMitarbeiterId: KOLLEGE_ID,
      schichtRef: { weekTag: "2026-W37", block: 0 } };
    expect(tauschUmsetzbarFehler(halb)).toMatch(/benannte Schicht/);
    expect(antragFehler(halb)).toBe("Grund und Schicht angeben");
  });

  it("le Tausch avec soi-même garde SON motif — il nomme une erreur de sens", () => {
    // La décision 37 ajoute des champs manquants ; elle n'écrase pas le refus
    // du 02.09, qui doit rester lisible même quand la Schicht manque aussi.
    expect(antragFehler({ typ: "tausch", mitarbeiterId: "m1", zielMitarbeiterId: "m1",
      grund: GRUND })).toMatch(/sich selbst/);
  });

  it("le Vorschuss n'est pas touché : ni Schicht ni collègue ne lui sont demandés", () => {
    expect(antragFehler({ typ: "vorschuss", betrag: 300 })).toBeNull();
    expect(antragFehler({ typ: "vorschuss", betrag: 0 })).toBe("Betrag angeben");
  });
});

// ============================================================
//  ③ LES DEUX <select> DE L'ÉCRAN, ET LE REFUS QUI SE LIT.
// ============================================================
describe("décision 37 ③ — les deux <select> refusent le vide", () => {
  it("« Welche Schicht » n'offre plus de réponse vide", () => {
    expect(ECRAN).toMatch(/<option value="" disabled>\{tt\("— Schicht wählen —"\)\}<\/option>/);
  });

  it("« Tausch mit » n'offre plus de réponse vide", () => {
    expect(ECRAN).toMatch(/<option value="" disabled>\{tt\("— Kollegen wählen —"\)\}<\/option>/);
  });

  it("les deux invites sont les SEULES options à valeur vide du formulaire", () => {
    const vides = ECRAN.match(/<option value=""[^>]*>/g) || [];
    expect(vides).toHaveLength(2);
    for (const o of vides) expect(o, `option choisissable : ${o}`).toContain("disabled");
  });

  it("le refus se lit dans le formulaire, à côté du bouton (n°124)", () => {
    // La règle est jugée AVANT le clic, avec la `schichtRef` de l'écran…
    // ma-audit-fix-1208 (revue, réserve 1) : la même règle reçoit aussi le jour (`{ heute }`, garde des dates passées, B2) — banc adapté sur son motif.
    expect(ECRAN).toMatch(/const fehler = antragFehler\(\{ \.\.\.f, mitarbeiterId: me\.id, schichtRef: gewaehlt \}(, \{ heute: heuteIso\(\) \})?\);/);
    // …elle ferme le bouton…
    expect(ECRAN).toMatch(/disabled=\{!!fehler \|\| nurLesen \|\| sendet\}/);
    // …et elle se DIT, traduite, juste à côté de lui.
    expect(ECRAN).toMatch(/\{fehler && <span className="fns neg">\{tt\(fehler\)\}<\/span>\}/);
  });
});
