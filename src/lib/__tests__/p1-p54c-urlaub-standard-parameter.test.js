// ============================================================
//  P1 P54 (c) — LE DROIT À CONGÉS PAR DÉFAUT EST UN PARAMÈTRE.
//
//  Réponse du propriétaire (16.11.2026, 23:20Z) : « je pense 12 jours, mais ça
//  doit être réglable dans les paramètres ». M6 (VERDICT kpoy) : P54(b), le
//  plancher à 20 jours, est ABANDONNÉ ; les deux défauts (Vollzeit 24,
//  Teilzeit 12) deviennent des réglages Lohn datés, derrière une clé ÉTEINTE.
//
//  Ce banc tient les deux moitiés, l'ÉTEINTE d'abord, et il dit aussi les deux
//  choses qu'un paramètre ne doit jamais faire : écraser la saisie d'une
//  personne, et inventer un droit à un contrat qui n'en a pas.
//
//  ROUGE ATTENDU sur 8b2c35a640 avec le seul neuf greffé (la l.60-61 NON
//  posée) : ③ et ⑦ — `urlaubsAnspruchStandard` n'y lit pas encore le réglage.
// ============================================================
import { afterEach, describe, it, expect } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { lohnEinstellungenAnwenden } from "../lohnEinstellungenWirkung.js";
import {
  urlaubsAnspruchStandard, vertragsAnspruch,
  urlaubStandardTage, urlaubStandardParameterAn, urlaubStandardParameterSetzen, urlaubJahresAnfang,
  URLAUB_VOLLZEIT_STANDARD, URLAUB_TEILZEIT_STANDARD,
  URLAUB_VOLLZEIT_SCHLUESSEL, URLAUB_TEILZEIT_SCHLUESSEL, URLAUB_STANDARD_SCHALTER,
} from "../vertrag.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { URLAUB_SAISIE_FEST_SCHALTER, urlaubSaisieFestAn, urlaubAnspruchStandardFest, urlaubAnspruchVorschlag, URLAUB_NICHT_ERFASST } from "../../modules/verwaltung/urlaubSaisieFest.js";

const vollzeit = (urlaubTage = null) => ({ vertrag: "vollzeit_168", urlaubTage });
const teilzeit = (urlaubTage = null) => ({ vertrag: "teilzeit_80", urlaubTage });
const minijob = (urlaubTage = null) => ({ vertrag: "geringfuegig_36", urlaubTage });
const V = (schluessel, wert, gueltigAb = "2020-01") => ({ schluessel, wert, gueltigAb, ts: "2026-11-17T00:00:00Z" });

//  Les DEUX interrupteurs : celui du magasin des réglages (`lohn:einstellungen`,
//  « ein ») et celui de ce réglage-ci. L'un éteint, et c'est 24 / 12.
const LES_DEUX = () => schalterLeserSetzen(() => ({ "lohn:einstellungen": "ein", [URLAUB_STANDARD_SCHALTER]: "an" }));
const POSER = () => lohnEinstellungenAnwenden([V(URLAUB_VOLLZEIT_SCHLUESSEL, 26), V(URLAUB_TEILZEIT_SCHLUESSEL, 15)]);

//  L'interrupteur de la PROD : `verwaltung:urlaub_saisie_fest` est « ein » en
//  prod depuis le train 34. Sous lui, une personne sans saisie reste
//  « nicht erfasst » — c'est la règle du 12.11, et ce lot n'y touche pas.
const SAISIE_FEST_EIN = () => _readFromFuerBank({ [URLAUB_SAISIE_FEST_SCHALTER]: "ein" });

afterEach(() => { urlaubStandardParameterSetzen(null); schalterLeserSetzen(null); lohnEinstellungenAnwenden([]); _readFromFuerBank(null); });

describe("P1 P54 (c) · ① ÉTEINT (le défaut) : 24 et 12, à l'octet", () => {
  it("sans carte, la clé est ÉTEINTE", () => {
    expect(urlaubStandardParameterAn()).toBe(false);
  });
  it("les deux défauts sont ceux d'aujourd'hui, et le code les porte", () => {
    expect(URLAUB_VOLLZEIT_STANDARD).toBe(24);
    expect(URLAUB_TEILZEIT_STANDARD).toBe(12);
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("ÉTEINT, des paramètres posés ne changent RIEN", () => {
    POSER();
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("le magasin allumé mais PAS cette clé : toujours rien", () => {
    schalterLeserSetzen(() => ({ "lohn:einstellungen": "ein" })); POSER();
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("cette clé allumée mais PAS le magasin : toujours rien", () => {
    schalterLeserSetzen(() => ({ [URLAUB_STANDARD_SCHALTER]: "an" })); POSER();
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
});

describe("P1 P54 (c) · ALLUMÉ : les paramètres sont lus", () => {
  it("② ALLUMÉ sans aucun paramètre saisi : 24 et 12, comme avant", () => {
    LES_DEUX();
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("③ ALLUMÉ avec 26 et 15 : 26 et 15", () => {
    LES_DEUX(); POSER();
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(26);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(15);
  });
  it("④ la SAISIE de la personne passe toujours avant — 25 reste 25", () => {
    LES_DEUX(); POSER();
    expect(urlaubsAnspruchStandard(teilzeit(25))).toBe(25);
    expect(urlaubsAnspruchStandard(vollzeit(25))).toBe(25);
    expect(urlaubsAnspruchStandard(teilzeit(5)), "même au-dessous du paramètre").toBe(5);
  });
  it("⑤ Minijob : null reste null — un paramètre n'invente pas un droit", () => {
    LES_DEUX(); POSER();
    expect(urlaubsAnspruchStandard(minijob())).toBe(null);
    expect(urlaubsAnspruchStandard(null)).toBe(null);
  });
  it("⑥ une valeur illisible ou négative retombe sur le défaut du code", () => {
    LES_DEUX();
    lohnEinstellungenAnwenden([V(URLAUB_VOLLZEIT_SCHLUESSEL, "viel"), V(URLAUB_TEILZEIT_SCHLUESSEL, -3)]);
    expect(urlaubStandardTage(true)).toBe(24);
    expect(urlaubStandardTage(false)).toBe(12);
  });
  it("⑦ le gris du champ (`vertragsAnspruch`) dit le droit réel", () => {
    expect(vertragsAnspruch(teilzeit(25))).toBe(12);
    LES_DEUX(); POSER();
    expect(vertragsAnspruch(teilzeit(25))).toBe(15);
    expect(vertragsAnspruch(vollzeit())).toBe(26);
  });
  it("⑧ le droit se lit au 1er JANVIER de l'année du compte (règle M5 a)", () => {
    LES_DEUX();
    lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14, "2027-01")]);
    expect(urlaubJahresAnfang("2026-07-15"), "la date du compte, c'est son 1er janvier").toBe("2026-01-01");
    expect(urlaubStandardTage(false, "2026-12-31"), "une version « gültig ab 2027-01 » ne change pas 2026").toBe(12);
    expect(urlaubStandardTage(false, "2027-01-01"), "2027, oui").toBe(14);
    expect(urlaubStandardTage(false, "2027-08-09"), "et en août 2027 c'est toujours le droit du 1er janvier").toBe(14);
  });
  it("⑧bis un paramètre posé EN COURS d'année ne réécrit pas l'année en cours", () => {
    LES_DEUX();
    lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14, "2026-06")]);
    expect(urlaubStandardTage(false, "2026-11-17"), "posé en juin 2026, lu au 01.01.2026 : pas encore").toBe(12);
    expect(urlaubStandardTage(false, "2027-01-01"), "l'année d'après, il s'applique").toBe(14);
  });
});

// ------------------------------------------------------------
//  Ⓛ LA PROD : `verwaltung:urlaub_saisie_fest` EIN. Le paramètre ne
//  s'applique PAS en silence (règle M5 c). Il PROPOSE, et rien de plus.
// ------------------------------------------------------------
describe("P1 P54 (c) · sous saisie_fest EIN (la prod) : un VORSCHLAG, pas un droit", () => {
  it("⓪ l'interrupteur de la prod est bien celui qu'on croit", () => {
    expect(urlaubSaisieFestAn(), "AUS par défaut au banc").toBe(false);
    SAISIE_FEST_EIN();
    expect(urlaubSaisieFestAn()).toBe(true);
  });
  it("Ⓜ saisie_fest AUS + paramètre 14 : le Teilzeit a bien 14 (règle M5 f)", () => {
    LES_DEUX(); lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14)]);
    expect(urlaubSaisieFestAn()).toBe(false);
    expect(urlaubAnspruchStandardFest(teilzeit())).toBe(14);
  });
  it("Ⓝ saisie_fest EIN + paramètre 14 : sans saisie, la personne reste SANS DROIT", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14)]);
    expect(urlaubAnspruchStandardFest(teilzeit()), "« nicht erfasst » — le contrat ne devine pas (12.11)").toBe(null);
    expect(urlaubAnspruchStandardFest(vollzeit()), "idem Vollzeit").toBe(null);
  });
  it("Ⓞ et le VORSCHLAG, lui, vaut 14 — ce que le gris du champ devra dire", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14)]);
    expect(urlaubAnspruchVorschlag(teilzeit())).toBe(14);
    expect(urlaubAnspruchVorschlag(vollzeit()), "le Vollzeit garde son 24 du code").toBe(24);
  });
  it("Ⓟ la SAISIE reste au-dessus de tout : 25 saisi → 25, sous EIN comme sous AUS", () => {
    LES_DEUX(); lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14)]);
    expect(urlaubAnspruchStandardFest(teilzeit(25)), "AUS").toBe(25);
    SAISIE_FEST_EIN();
    expect(urlaubAnspruchStandardFest(teilzeit(25)), "EIN").toBe(25);
  });
  it("Ⓠ ÉTEINT, l'écran est celui d'aujourd'hui : AUCUN Vorschlag", () => {
    SAISIE_FEST_EIN(); lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14)]);
    expect(urlaubAnspruchVorschlag(teilzeit()), "clé éteinte → null → le gris dit « " + URLAUB_NICHT_ERFASST + " »").toBe(null);
    expect(urlaubAnspruchVorschlag(vollzeit())).toBe(null);
  });
  it("Ⓡ un Minijob n'a rien à proposer — même allumé", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER();
    expect(urlaubAnspruchVorschlag(minijob())).toBe(null);
  });
  it("Ⓢ le Vorschlag n'entre dans AUCUN calcul : la source du compte reste vide", async () => {
    SAISIE_FEST_EIN(); LES_DEUX(); lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14)]);
    const { anspruchQuelle } = await import("../../modules/verwaltung/urlaubAnspruch.js");
    expect(anspruchQuelle(teilzeit()), "ni valeur ni source — inchangé par ce lot").toEqual({ wert: null, quelle: null });
  });
});

describe("P1 P54 (c) · l'écran : deux réglages, AUCUN droit neuf", () => {
  it("⑨ les deux lignes sont au catalogue, branchées, et lisent le défaut du CODE", async () => {
    const { LOHN_EINSTELLUNGEN, eintragFuer, LOHN_EINSTELLUNGEN_RECHT } = await import("../../modules/lohn/einstellungen/katalog.js");
    for (const [schluessel, standard] of [[URLAUB_VOLLZEIT_SCHLUESSEL, 24], [URLAUB_TEILZEIT_SCHLUESSEL, 12]]) {
      const e = eintragFuer(schluessel);
      expect(e, schluessel).toBeTruthy();
      expect(e.art).toBe("einstellung");
      expect(e.angebunden, "la rubrique est BRANCHÉE : un enregistrement agit").toBe(true);
      expect(e.wert, "le défaut vient du code, il n'est pas recopié").toBe(standard);
      expect(e.bestaetigen, "ça touche à de l'argent : on confirme").toBe(true);
      expect(String(e.erklaerung || "").length, "chaque réglage est expliqué (obligation 3.7)").toBeGreaterThan(20);
    }
    expect(LOHN_EINSTELLUNGEN.filter((e) => e.schluessel === URLAUB_VOLLZEIT_SCHLUESSEL)).toHaveLength(1);
    expect(LOHN_EINSTELLUNGEN_RECHT, "le droit EXISTANT des réglages Lohn, pas un neuf").toBe("lohn.einstellungen_pflegen");
  });
  it("⑩ le champ n'est pas modifiable sans le droit des réglages Lohn", async () => {
    const { darfLohnEinstellungen } = await import("../../modules/lohn/einstellungen/repository.js");
    expect(darfLohnEinstellungen("lohn"), "le Lohnmanager").toBe(true);
    expect(darfLohnEinstellungen("master"), "l'administrateur").toBe(true);
    expect(darfLohnEinstellungen("verwaltung"), "la Verwaltung ne règle pas la paie").toBe(false);
    expect(darfLohnEinstellungen("teamleiter")).toBe(false);
    expect(darfLohnEinstellungen(undefined)).toBe(false);
  });
  it("⑪ roles.js n'est pas touché : aucun droit neuf n'est né", async () => {
    const { readFileSync } = await import("node:fs");
    const roles = readFileSync("src/lib/roles.js", "utf8");
    expect(roles).not.toContain("urlaub_standard_parameter");
    expect(roles).not.toContain("urlaub.tageVollzeit");
  });
});
