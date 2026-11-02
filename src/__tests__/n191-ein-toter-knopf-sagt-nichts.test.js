// ============================================================
//  16.08 · TEST 26 · DÉFAUT n°191 — LA DEMANDE DE CONFIRMATION SURVIVAIT
//  À SA SCHICHT, DERRIÈRE UN BOUTON QUI NE FAISAIT RIEN.
//
//  Le TEST 26, mot pour mot : « Confirme une Schicht **après** son heure.
//  Vérifie ce que l'application permet, ce qu'elle refuse, et ce qu'elle dit. »
//
//  Mesuré en production sur `T14-MA-B`, Schicht du **06.08.26**
//  (`T14-BAU-PRAESENZ`, KW 32), passée et marquée NICHT DURCHGEFÜHRT :
//
//    · CE QU'ELLE PERMET — rien, et c'est juste. La carte du plan n'offre
//      aucune action : ni Bestätigen, ni Ablehnen, ni LN.
//    · CE QU'ELLE DIT — très bien, dans la notification dédiée : « wurde als
//      nicht durchgeführt erfasst. Grund: Nicht erschienen (ohne Abmeldung).
//      Sie wird nicht vergütet — melde dich bitte, wenn das nicht stimmt. »
//    · LE DÉFAUT — juste en dessous, dans la MÊME boîte :
//          Neue Schicht zugewiesen
//          T14-BAU-PRAESENZ — bitte bestätigen.   2 Tg.
//          [✓ Bestätigen] [✕ Ablehnen] [⏰ Erinnerung]
//      comptée dans « ZU ERLEDIGEN 7 ».
//
//  MESURE DU CLIC (P5) : Verlauf **381 entrées avant, 381 après**, aucun
//  changement d'état, la notification reste. L'app refusait donc bien la
//  confirmation tardive — mais EN SILENCE, derrière un bouton d'apparence
//  active. Une tâche que le Mitarbeiter ne pouvait jamais finir.
//
//  CAUSE, famille (iii) — un déclencheur manquant. `aktionenFuer(n)` décidait
//  à partir du SEUL type (`AKTIONEN_REGISTRY[n.typ]`) et ne savait rien de
//  l'échéance. La règle, elle, existait à DEUX endroits : la carte du plan
//  retire ses boutons, et `relanceStufe` rend `stufe:"keine"` dès que
//  `stundenBisStart < 0` — avec la phrase exacte que l'écran `Bestätigungen`
//  montre au planificateur. Deux lecteurs du même fait, un seul servi : le
//  planificateur était prévenu, le Mitarbeiter gardait un bouton mort.
//
//  DÉCISION — on GARDE la notification et son texte, on retire les seules
//  actions devenues impossibles, et on DIT pourquoi. Retirer la notification
//  entière reste réservé à l'ANNULATION (`VERALTET_BEI_STORNO`) : une Schicht
//  annulée n'a plus lieu d'être, une Schicht passée a bel et bien existé.
//  Aucune chaîne nouvelle : la phrase est celle de `relanceStufe`, déjà
//  traduite en 5 langues (I6 satisfait sans travail).
//
//  LE DÉTOUR QUI A COÛTÉ LE PLUS, et pourquoi il valait la peine : la
//  notification ne porte pas de date, seulement `weekTag` + `tag`. Il fallait
//  donc l'inverse de `weekTagFor` — qui n'existait pas. Écrit dans
//  `lib/dates.js` (la maison des dates) et NON chez l'appelant, parce qu'un
//  weekTag porte l'année du DIMANCHE : sur « 28.12-03.01.27 » le lundi tombe
//  en 2026. C'est le piège de date payé au n°188 ; il est mesuré ici en ⑤.
// ============================================================
import { describe, it, expect } from "vitest";
import { aktionenFuer, schichtVergangen, FRIST_TYPEN } from "../modules/notifications/logic.js";
import { schichtZuweisungNotif, schichtAenderungNotif } from "../modules/notifications/ereignisse.js";
import { montagVonWeekTag, weekTagFor, isoDay } from "../lib/dates.js";
import { relanceStufe } from "../modules/bestaetigung/versionierung.js";

/** Le « maintenant » de la mesure : dimanche 16.08.2026. */
const HEUTE = new Date(2026, 7, 16);
/** La notification mesurée : KW 32, jeudi (tag 3) = 06.08.26, déjà passé. */
const VERGANGEN = { weekTag: "03.08-09.08.26", block: 1, tag: 3, wi: 0 };
/** La même semaine, mais un jour à venir depuis le 16.08 : KW 34, jeudi 20.08. */
const KUENFTIG = { weekTag: "17.08-23.08.26", block: 2, tag: 3, wi: 2 };

const kinds = (n, now = HEUTE) => aktionenFuer(n, { now }).map((a) => a.kind);

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle d'échéance, seule.
// ------------------------------------------------------------
describe("n°191 · UNIT — quand le geste tombe", () => {
  it("① le défaut d'origine, REJOUÉ : sans échéance, le bouton reste", () => {
    // L'ancien comportement = le registre seul. Sans cette reproduction, le
    // banc ne mesurerait rien.
    const n = schichtZuweisungNotif("m1", "T14-BAU-PRAESENZ", VERGANGEN);
    const ausRegistry = aktionenFuer({ ...n, ziel: { tab: "plan" } }, { now: HEUTE });
    expect(ausRegistry.map((a) => a.kind), "un ciblage sans jour ne désarme rien")
      .toContain("bestaetigen");
  });

  it("② ⭐ jour révolu : plus de bestaetigen ni d'ablehnen", () => {
    const n = schichtZuweisungNotif("m1", "T14-BAU-PRAESENZ", VERGANGEN);
    expect(schichtVergangen(n, HEUTE)).toBe(true);
    expect(kinds(n)).not.toContain("bestaetigen");
    expect(kinds(n)).not.toContain("ablehnen");
  });

  it("③ ⭐ jour à venir : rien ne change — on n'a pas désarmé le présent", () => {
    const n = schichtZuweisungNotif("m1", "P-TEST17-STORNO", KUENFTIG);
    expect(schichtVergangen(n, HEUTE)).toBe(false);
    expect(kinds(n)).toContain("bestaetigen");
    expect(kinds(n)).toContain("ablehnen");
  });

  it("④ ⭐ le jour MÊME reste ouvert — la Schicht peut commencer plus tard", () => {
    // Le 16.08 est un dimanche : tag 6 de KW 33.
    const n = schichtZuweisungNotif("m1", "X", { weekTag: "10.08-16.08.26", block: 0, tag: 6 });
    expect(schichtVergangen(n, HEUTE), "jamais désarmer le jour courant").toBe(false);
  });

  it("⑤ ⭐ LE PIÈGE DE DATE : un weekTag porte l'année du DIMANCHE", () => {
    // « 28.12-03.01.27 » → le lundi est en 20**26**. Lire 2027 décalerait la
    // semaine d'un an, en silence. C'est le piège payé au n°188.
    expect(isoDay(montagVonWeekTag("28.12-03.01.27"))).toBe("2026-12-28");
    expect(isoDay(montagVonWeekTag("17.08-23.08.26"))).toBe("2026-08-17");
    // et l'aller-retour avec la fonction d'origine se referme exactement
    expect(weekTagFor(montagVonWeekTag("28.12-03.01.27"))).toBe("28.12-03.01.27");
    expect(weekTagFor(montagVonWeekTag("03.08-09.08.26"))).toBe("03.08-09.08.26");
  });

  it("⑥ un weekTag illisible ne désarme RIEN — jamais sur une supposition", () => {
    expect(montagVonWeekTag("n'importe quoi")).toBe(null);
    expect(montagVonWeekTag("")).toBe(null);
    expect(montagVonWeekTag(null)).toBe(null);
    expect(montagVonWeekTag("32.13-99.99.26"), "un 32 janvier n'existe pas").toBe(null);
    const n = schichtZuweisungNotif("m1", "X", { weekTag: "kaputt", tag: 3 });
    expect(schichtVergangen(n, HEUTE)).toBe(false);
    expect(kinds(n)).toContain("bestaetigen");
  });

  it("⑦ un ciblage SANS jour ne désarme rien non plus", () => {
    for (const ziel of [{ weekTag: "03.08-09.08.26" }, { weekTag: "03.08-09.08.26", tag: 9 }, {}]) {
      const n = schichtZuweisungNotif("m1", "X", ziel);
      expect(schichtVergangen(n, HEUTE), `ziel : ${JSON.stringify(ziel)}`).toBe(false);
    }
  });

  it("⑧ un type SANS échéance n'est jamais touché", () => {
    // « Baustelle storniert » reste à accuser, même longtemps après.
    const n = { typ: "baustelle_storniert", an: "ma:m1", ziel: VERGANGEN };
    expect(schichtVergangen(n, HEUTE)).toBe(false);
    expect(kinds(n)).toContain("bestaetigen");
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : les vrais payloads, la vraie règle voisine, l'écran.
//  Sens 1 (émission → actions) : ce que les producteurs fabriquent réellement
//    doit être reconnu par la règle d'échéance — pas un payload inventé ici
//    (le piège du n°187, payé une fois).
//  Sens 2 (règle → phrase montrée) : le moment où le geste tombe doit être le
//    MÊME que celui où `relanceStufe` bascule en « keine », et la phrase
//    affichée au Mitarbeiter doit être exactement la sienne.
// ------------------------------------------------------------
describe("n°191 · KETTE — la boîte du Mitarbeiter et la règle du planificateur", () => {
  const zuweisung = schichtZuweisungNotif("74mhuf0", "T14-BAU-PRAESENZ", VERGANGEN);
  const aenderung = schichtAenderungNotif("74mhuf0", "T14-BAU-PRAESENZ", VERGANGEN);

  it("⑨ ⭐ le vrai payload d'attribution est reconnu — pas un ziel inventé", () => {
    expect(zuweisung.typ).toBe("schicht_zuweisung");
    expect(zuweisung.ziel.weekTag).toBe("03.08-09.08.26");
    expect(zuweisung.ziel.tag).toBe(3);
    expect(schichtVergangen(zuweisung, HEUTE)).toBe(true);
    expect(kinds(zuweisung)).not.toContain("bestaetigen");
  });

  it("⑩ ⭐ « Schicht geändert — neu bestätigen » tombe aussi — mais son ACCUSÉ "
    + "de lecture reste : `bestaetigen` recouvre DEUX gestes différents", () => {
    // Écrit d'abord « aucun bestaetigen », ce banc est parti au rouge — et il
    // avait tort, pas le code. `schicht_aenderung` est `prioritaet:"kritisch"`,
    // donc la règle §5 réinstalle l'accusé de lecture APRÈS le filtre. Le
    // `kind` est le même mot pour deux actes : se prononcer sur une Schicht
    // (qui doit tomber) et accuser réception d'un message (qui ne le doit
    // jamais). On mesure donc les CLÉS, pas le kind.
    expect(FRIST_TYPEN).toContain(aenderung.typ);
    const keys = aktionenFuer(aenderung, { now: HEUTE }).map((a) => a.key);
    // Les clés RÉELLES du registre — relues dans le source, pas devinées :
    // { key:"best", label:"Neu bestätigen" } et { key:"ab", label:"Ablehnen" }.
    // Écrit « ok » de mémoire, ce test passait sans rien mesurer.
    expect(keys, "le geste du registre — se prononcer — a disparu").not.toContain("best");
    expect(keys, "et le refus aussi").not.toContain("ab");
    expect(keys, "mais l'accusé §5 d'une notif kritisch survit").toContain("ack");
    // et sans le correctif il serait là : la preuve que ⑩ mesure vraiment
    expect(aktionenFuer(aenderung, { now: new Date(2026, 7, 1) }).map((a) => a.key),
      "avant le jour de la Schicht, le geste existe bel et bien").toContain("best");
  });

  it("⑪ ⭐ LE MÊME INSTANT que le planificateur : là où `relanceStufe` dit "
    + "« keine », la boîte du Mitarbeiter n'offre plus le geste", () => {
    // Le planificateur bascule à stundenBisStart < 0. Le Mitarbeiter doit
    // basculer au même fait, sinon les deux écrans se contredisent.
    const passe = relanceStufe({ stundenBisStart: -1, bestaetigt: false });
    expect(passe.stufe).toBe("keine");
    expect(passe.aktion, "plus aucune action côté planificateur").toBe(null);
    expect(passe.text).toContain("Vergangenheit");
    expect(kinds(zuweisung), "et plus aucun geste côté Mitarbeiter")
      .not.toContain("bestaetigen");
    // et à l'inverse, tant qu'il reste des heures, les deux gardent la main
    expect(relanceStufe({ stundenBisStart: 12, bestaetigt: false }).stufe).not.toBe("keine");
    expect(kinds(schichtZuweisungNotif("m1", "X", KUENFTIG))).toContain("bestaetigen");
  });

  it("⑫ ⭐ la phrase affichée est CELLE du planificateur, mot pour mot", () => {
    // L'écran la reprend telle quelle — donc déjà traduite, aucune chaîne neuve.
    expect(relanceStufe({ stundenBisStart: -1 }).text)
      .toBe("Schicht liegt in der Vergangenheit — nur der Einsatzleiter kann noch nachtragen");
  });

  it("⑬ ⭐ on DÉSARME sans ENFERMER : la notification garde une porte", () => {
    // Le repli « Öffnen » s'applique après le filtre : le Mitarbeiter peut
    // toujours aller voir sa Schicht, il ne peut simplement plus se prononcer.
    const mitZiel = { ...zuweisung, ziel: { ...zuweisung.ziel, tab: "plan" } };
    const a = aktionenFuer(mitZiel, { now: HEUTE });
    expect(a.map((x) => x.kind)).not.toContain("bestaetigen");
    expect(a.length, "jamais une notification muette et sans issue").toBeGreaterThan(0);
  });

  it("⑭ ⭐ l'accusé §5 d'une notif kritisch survit — accuser ≠ confirmer", () => {
    // Invariant hérité : une notif kritisch non accusée porte TOUJOURS son
    // accusé de lecture. Le désarmement ne doit pas l'emporter avec lui.
    const k = { ...zuweisung, prioritaet: "kritisch", bestaetigt_am: null };
    expect(aktionenFuer(k, { now: HEUTE }).some((a) => a.key === "ack"),
      "l'accusé de lecture obligatoire n'est jamais perdu").toBe(true);
  });
});
