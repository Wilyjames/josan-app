// ============================================================
//  07.10.2026 · Q5 — LE FIL ATTACHÉ AU FAIT DÉLÉGUÉ.
//
//  ORDRE DE LE PROPRIÉTAIRE : « quand il delegue une tache par rapport a ce quil voit
//  au niveau de entscheidungen il doit pouvoir avoir un chat avec le gerant
//  du profil concerné ».
//
//  CE QUE CE BANC GARDE, et ce sont les trois propriétés qui font du fil
//  autre chose qu'un message de plus :
//   ① il est SYMÉTRIQUE — les deux bouts calculent le même fil sans rien
//     consulter, donc la délégation ne peut pas en créer deux ;
//   ② il n'a QUE DEUX BOUTS — personne d'autre n'écrit, et le droit ne vient
//     pas de la matrice, qui dit qui planifie et non qui converse ;
//   ③ il PORTE SON FAIT — identifiant, règle et écran voyagent dans le
//     premier message, parce que c'est ce rattachement qui permet au fil de
//     se rouvrir depuis l'écran du fait et de partir avec lui dans le paquet
//     de preuves.
//
//  ET IL GARDE LA BORNE DE LA CLAUSE 287 : le fil n'ajoute AUCUN droit. Le
//  Qualitätsmanager n'ordonne pas davantage parce qu'il écrit.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  faktKonvId, istFaktFaden, faktFadenRollen, darfFaktFadenSchreiben,
  faktFadenEroeffnung, FAKT_FADEN_PRAEFIX,
} from "../faktFaden.js";
import { DISPO_ALLOW, SCHREIB_BEREICHE, darfSchreiben } from "../../../lib/roles.js";

const FAKT = { id: "ln_fehlt:3", regel: "ln_fehlt", ziel: "ln" };

describe("Q5 · le fil se nomme par le fait, et par les deux profils", () => {
  it("il est SYMÉTRIQUE : l'ordre de la délégation ne crée pas deux fils", () => {
    const a = faktKonvId(FAKT.id, "qm", "einsatzleiter");
    const b = faktKonvId(FAKT.id, "einsatzleiter", "qm");
    expect(a).toBeTruthy();
    expect(a).toBe(b);
    expect(istFaktFaden(a)).toBe(true);
    expect(a.startsWith(FAKT_FADEN_PRAEFIX)).toBe(true);
  });

  it("deux faits différents ne partagent pas un fil", () => {
    expect(faktKonvId("ln_fehlt:3", "qm", "einsatzleiter"))
      .not.toBe(faktKonvId("ln_fehlt:4", "qm", "einsatzleiter"));
  });

  it("on ne fabrique pas un fil sur un inconnu : il n'aurait pas de second bout", () => {
    expect(faktKonvId("", "qm", "einsatzleiter")).toBe(null);
    expect(faktKonvId(FAKT.id, "qm", "ceprofilnexistepas")).toBe(null);
    expect(faktKonvId(FAKT.id, "qm", "")).toBe(null);
    // Se déléguer à soi-même n'ouvre aucune conversation.
    expect(faktKonvId(FAKT.id, "qm", "qm")).toBe(null);
  });

  it("les deux profils se relisent de l'identifiant, et eux seuls", () => {
    const id = faktKonvId(FAKT.id, "qm", "einsatzleiter");
    expect(faktFadenRollen(id)).toEqual({ rollen: ["einsatzleiter", "qm"] });
    expect(faktFadenRollen("a_lohn_bertil")).toBe(null);
    expect(faktFadenRollen("")).toBe(null);
  });
});

describe("Q5 · deux bouts, et personne d'autre", () => {
  const id = faktKonvId(FAKT.id, "qm", "einsatzleiter");

  it("les deux participants écrivent", () => {
    expect(darfFaktFadenSchreiben(id, "qm")).toBe(true);
    expect(darfFaktFadenSchreiben(id, "einsatzleiter")).toBe(true);
  });

  it("personne d'autre ne s'invite, pas même l'Administrator", () => {
    for (const d of ["master", "chefin", "teamleiter", "lohn", "material", "verwaltung"]) {
      expect(darfFaktFadenSchreiben(id, d), `« ${d} » s'invite sur le fil`).toBe(false);
    }
  });

  it("une session qui ne se nomme pas n'écrit nulle part", () => {
    expect(darfFaktFadenSchreiben(id, "")).toBe(false);
    expect(darfFaktFadenSchreiben(id, null)).toBe(false);
    expect(darfFaktFadenSchreiben("", "qm")).toBe(false);
  });

  it("LA BORNE DE LA CLAUSE 287 : le fil n'ajoute AUCUN droit", () => {
    // Le Qualitätsmanagement converse avec l'Einsatzleitung, et il ne gagne
    // pas pour autant le droit d'écrire ce qu'elle écrit.
    expect(darfSchreiben("plan", "qm", null)).toBe(false);
    expect(darfSchreiben("durchfuehrung", "qm", null)).toBe(false);
    // Et le fil n'est PAS un domaine de la matrice : il n'y a rien à régler.
    expect(SCHREIB_BEREICHE.faktfaden).toBeUndefined();
    expect(SCHREIB_BEREICHE.fakt_faden).toBeUndefined();
  });
});

describe("Q5 · l'ouverture porte le fait, sinon le fil ne suit rien", () => {
  it("le premier message rattache le fil à son fait", () => {
    const o = faktFadenEroeffnung(FAKT, {
      vonRolle: "qm", anRolle: "einsatzleiter", vonName: "Der Qualitätsmanager",
      jetzt: "2026-10-07T09:00:00.000Z",
    });
    expect(o).toBeTruthy();
    expect(o.konvId).toBe(faktKonvId(FAKT.id, "qm", "einsatzleiter"));
    expect(o.msg.fakt).toEqual({ id: "ln_fehlt:3", regel: "ln_fehlt", ziel: "ln" });
    expect(o.msg.vonRolle).toBe("qm");
    expect(o.msg.anRolle).toBe("einsatzleiter");
    expect(o.msg.ts).toBe("2026-10-07T09:00:00.000Z");
  });

  it("le texte reste une CLÉ de dictionnaire : la phrase se traduit, le fait non", () => {
    const o = faktFadenEroeffnung(FAKT, { vonRolle: "qm", anRolle: "einsatzleiter" });
    // Une phrase qui porte un nombre ou un nom n'est pas une clé : celle-ci
    // n'en porte aucun, et le nom du fait voyage dans `fakt`, hors du texte.
    expect(o.msg.text).not.toMatch(/\d/);
    expect(o.msg.text).not.toContain(FAKT.id);
  });

  it("sans fait identifiable, aucune ouverture — et surtout pas un fil vide", () => {
    expect(faktFadenEroeffnung(null, { vonRolle: "qm", anRolle: "einsatzleiter" })).toBe(null);
    expect(faktFadenEroeffnung({}, { vonRolle: "qm", anRolle: "einsatzleiter" })).toBe(null);
    expect(faktFadenEroeffnung(FAKT, { vonRolle: "qm", anRolle: "" })).toBe(null);
  });

  it("le destinataire est un PROFIL que la matrice connaît, jamais une personne", () => {
    // Un nom de personne ne passe pas : le gérant d'un profil change, part en
    // congé, est remplacé ; un fil adressé à un nom trouve une absence.
    expect(faktFadenEroeffnung(FAKT, { vonRolle: "qm", anRolle: "Frau Sandra Keller" })).toBe(null);
    expect(Object.keys(DISPO_ALLOW)).toContain("einsatzleiter");
  });
});
