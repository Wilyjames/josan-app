// ============================================================
//  BUGS-947 / L11 · trois LOW des cloches, mesures ensemble parce qu'ils
//  disent la meme chose sous trois formes : UNE CLEF, UN JOUR ET UN NUMERO
//  NE SONT PAS DES CHAINES DE CARACTERES.
//
//  S180-6 (notifications/ereignisse.js) — la clef de la reponse du
//    Mitarbeiter se frappait sur le NOM : deux homonymes qui repondent la
//    meme Schicht avec le meme statut n'avaient qu'une cloche, la seconde
//    reponse remplacant la premiere.
//  S180-8 (notifications/logic.js) — `Number(null)` et `Number("")` valent
//    ZERO, un entier dans [0..6] : un avis sans jour cible etait traite comme
//    le LUNDI de sa semaine et perdait Bestaetigen/Ablehnen des le mardi.
//  S181-2 (notifications/logic.js) — « ordre des blocs » se lisait en
//    alphabet : le onzieme Kasten s'affichait entre le premier et le
//    troisieme.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  zuweisungStatusId, zuweisungStatusNotif, ZUWEISUNG_STATUS_PRAEFIX,
} from "../../../modules/notifications/ereignisse.js";
import {
  schichtVergangen, hinweiseZuNotifications, aktionenFuer,
} from "../../../modules/notifications/logic.js";

const SCHICHT = { tag: "24.8-30.8.26", schichtKey: "b2:t1", status: "bestaetigt" };

describe("BUGS-947 L11 · S180-6 — un nom n'est pas une personne, meme dans une clef", () => {
  it("deux homonymes sur la MEME Schicht et le MEME statut ont deux clefs", () => {
    const a = zuweisungStatusId({ name: "Jonas Weber", maId: "ma-117", ...SCHICHT });
    const b = zuweisungStatusId({ name: "Jonas Weber", maId: "ma-412", ...SCHICHT });
    expect(a).toBeTruthy();
    expect(b).toBeTruthy();
    expect(b, "la seconde reponse ecrasait la premiere").not.toBe(a);
  });

  it("et leurs deux avis portent donc deux ids distincts", () => {
    const mk = (maId, grund) => zuweisungStatusNotif({
      name: "Jonas Weber", maId, status: "abgelehnt", baustelle: "Bf Bruchsal",
      tag: SCHICHT.tag, schichtKey: SCHICHT.schichtKey, grund });
    const a = mk("ma-117", "krank");
    const b = mk("ma-412", "Auto kaputt");
    expect(a.id).toBeTruthy();
    expect(a.id).not.toBe(b.id);
  });

  it("sans `maId`, la clef est EXACTEMENT celle d'hier (rien n'est dedouble)", () => {
    // Les cloches deja posees en production portent la forme au nom : si ce
    // correctif changeait leur id, chacune reviendrait une seconde fois.
    expect(zuweisungStatusId({ name: "Jonas Weber", ...SCHICHT }))
      .toBe(`${ZUWEISUNG_STATUS_PRAEFIX}Jonas Weber:24.8-30.8.26:b2:t1:bestaetigt`);
    expect(zuweisungStatusId({ name: "Jonas Weber", maId: null, ...SCHICHT }))
      .toBe(zuweisungStatusId({ name: "Jonas Weber", ...SCHICHT }));
  });

  it("le ciblage incomplet garde le refus d'hier, `maId` ou non", () => {
    expect(zuweisungStatusId({ name: "Jonas Weber", maId: "ma-117", tag: "", schichtKey: "b2:t1", status: "bestaetigt" })).toBe(null);
    expect(zuweisungStatusId({ name: "", maId: "ma-117", ...SCHICHT }), "le nom reste exige").toBe(null);
    expect(zuweisungStatusNotif({ name: "X", maId: "ma-1", status: "bestaetigt" }).id).toBeUndefined();
  });
});

describe("BUGS-947 L11 · S180-8 — ce qui n'est pas un jour ne le devient pas par `Number`", () => {
  const NOW = new Date("2026-08-28T09:00:00.000Z"); // vendredi de la semaine visee
  const avis = (tag) => ({ id: "s180-8", typ: "schicht_zuweisung", prioritaet: "kritisch",
    bestaetigt_am: null, gelesen_am: null,
    ziel: { view: "plan", weekTag: "24.8-30.8.26", ...(tag === undefined ? {} : { tag }) } });

  it("un ciblage SANS jour ne desarme rien — meme ecrit `null`, `\"\"` ou `false`", () => {
    for (const tag of [null, "", false]) {
      expect(schichtVergangen(avis(tag), NOW),
        `tag ${JSON.stringify(tag)} a ete lu comme le lundi`).toBe(false);
    }
  });

  it("…et les deux gestes a echeance restent offerts", () => {
    const kinds = aktionenFuer(avis(null), { now: NOW }).map((a) => a.kind);
    expect(kinds, "Bestaetigen avait disparu").toContain("bestaetigen");
    expect(kinds, "Ablehnen avait disparu").toContain("ablehnen");
  });

  it("les formes deja correctes ne bougent pas : lundi vrai, jour futur, mot", () => {
    expect(schichtVergangen(avis(0), NOW), "le vrai lundi est bien passe").toBe(true);
    expect(schichtVergangen(avis("0"), NOW), "un lundi ecrit en texte aussi").toBe(true);
    expect(schichtVergangen(avis(6), NOW), "le dimanche n'est pas passe").toBe(false);
    expect(schichtVergangen(avis(undefined), NOW)).toBe(false);
    expect(schichtVergangen(avis("Montag"), NOW)).toBe(false);
  });
});

describe("BUGS-947 L11 · S181-2 — un numero de Kasten se compare en nombre", () => {
  const titel = (n) => ({ titles: [`Kasten ${n}`, "", "", "", "", "", ""], addr: `A${n}` });
  const weeks = [{ monday: "2026-07-13T00:00:00.000Z",
    blocks: Array.from({ length: 12 }, (_, i) => titel(i)) }];

  it("le bloc 2 passe AVANT le bloc 10", () => {
    const out = hinweiseZuNotifications({ "0_10": "Zufahrt gesperrt.", "0_2": "Tor 3 nutzen." }, weeks);
    expect(out.map((n) => n.id)).toEqual(["hinweis:0_2", "hinweis:0_10"]);
  });

  it("et dix blocs sortent dans l'ordre des Kaesten, pas dans l'ordre du dictionnaire", () => {
    const h = {};
    for (const i of [11, 1, 10, 2, 9, 3, 0]) h[`0_${i}`] = `Hinweis ${i}`;
    const out = hinweiseZuNotifications(h, weeks);
    expect(out.map((n) => n.id)).toEqual(
      [0, 1, 2, 3, 9, 10, 11].map((i) => `hinweis:0_${i}`));
  });

  it("la semaine la plus recente reste d'abord — l'ordre des blocs ne la double pas", () => {
    const zwei = [
      { monday: "2026-07-06T00:00:00.000Z", blocks: [titel(0), titel(1), titel(2)] },
      { monday: "2026-07-13T00:00:00.000Z", blocks: [titel(0), titel(1), titel(2)] },
    ];
    const out = hinweiseZuNotifications({ "0_2": "alt", "1_0": "neu" }, zwei);
    expect(out.map((n) => n.id)).toEqual(["hinweis:1_0", "hinweis:0_2"]);
  });

  it("une clef illisible garde un ordre STABLE au lieu de flotter", () => {
    // `created_at` est `null` des deux cotes (aucune semaine ne porte la clef) :
    // sans repli, deux appels pouvaient rendre deux ordres.
    const h = { "9_1": "a", "9_0": "b" };
    const un = hinweiseZuNotifications(h, weeks).map((n) => n.id);
    const deux = hinweiseZuNotifications(h, weeks).map((n) => n.id);
    expect(un).toEqual(deux);
    expect(un).toEqual(["hinweis:9_0", "hinweis:9_1"]);
  });
});
