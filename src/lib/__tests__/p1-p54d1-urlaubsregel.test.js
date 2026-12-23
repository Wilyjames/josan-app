// ============================================================
//  P1 P54 (d1) — LA RÈGLE DU DROIT À CONGÉS EST RÉGLABLE.
//
//  Le propriétaire (16.11.2026) : « il doit y avoir un réglage où je peux
//  changer la RÈGLE ». M6 (0m0r) décide l'écran « Urlaubsregel » ; M5 (8ozg)
//  le relit en droit et le coupe en deux. Ce banc tient (d1) : la règle
//  « Feste Tage je Vertragsart » et ses trois options.
//
//  Ce banc remplace p1-p54c-urlaub-standard-parameter.test.js (P54c, remplacé
//  par P54d) : ses 24 cas sont tous repris ici, aucun n'a été perdu, et la clé
//  `lohn:urlaub_standard_parameter` est remplacée par `lohn:urlaub_regel`.
//
//  L'ORDRE DES CAS SUIT CELUI DES DÉCISIONS : l'ÉTEINT d'abord (c'est la prod),
//  puis la règle, puis chaque option une par une, puis la date, puis le point C
//  de M5 sous `verwaltung:urlaub_saisie_fest` (la prod aussi), puis l'écran.
//
//  ROUGE ATTENDU sur 8b2c35a640 avec le seul neuf greffé et le branchement de
//  `vertrag.js` NON posé : tout ce qui demande à la règle de parler.
// ============================================================
import { afterAll, afterEach, describe, it, expect, vi } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { lohnEinstellungenAnwenden } from "../lohnEinstellungenWirkung.js";
import { urlaubsAnspruchStandard, vertragsAnspruch, urlaubStandardTage, vertragsArtFuerUrlaub, istMinijob } from "../vertrag.js";
import {
  urlaubRegelAn, urlaubRegelSetzen, urlaubRegelTage, urlaubRegelGewaehlt, urlaubAufrunden, urlaubJahresAnfang,
  URLAUB_REGEL_SCHALTER, URLAUB_REGEL_SCHLUESSEL, URLAUB_VOLLZEIT_SCHLUESSEL, URLAUB_TEILZEIT_SCHLUESSEL,
  URLAUB_UNTERGRENZE_SCHLUESSEL, URLAUB_RUNDUNG_SCHLUESSEL, URLAUB_MINIJOB_SCHLUESSEL,
  URLAUB_VOLLZEIT_STANDARD, URLAUB_TEILZEIT_STANDARD, URLAUB_REGELN, URLAUB_RUNDUNGEN,
  REGEL_FESTE_TAGE, RUNDUNG_KEINE, RUNDUNG_HALBER_TAG, RUNDUNG_GANZER_TAG,
  URLAUB_UNTERGRENZE_TAGE, URLAUB_MINIMUM_WOCHEN, ZAEHLUNG_TAGE_JE_WOCHE,
} from "../urlaubRegel.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { URLAUB_SAISIE_FEST_SCHALTER, urlaubSaisieFestAn, urlaubAnspruchStandardFest, URLAUB_NICHT_ERFASST } from "../../modules/verwaltung/urlaubSaisieFest.js";
import { urlaubstageListe } from "../../modules/verwaltung/logic.js";
import { resturlaubJeName } from "../../modules/abwesenheit/resturlaub.js";
import { anspruchQuelle, anspruchHinweis } from "../../modules/verwaltung/urlaubAnspruch.js";
vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-10T10:00:00+01:00") }); afterAll(() => vi.useRealTimers());   // C2-JAHRESWECHSEL 23.12 : les dates de ce banc sont de 2026 — l'horloge aussi, sinon il devient rouge au 01.01.2027

const vollzeit = (urlaubTage = null) => ({ vertrag: "vollzeit_168", urlaubTage });
const teilzeit = (urlaubTage = null) => ({ vertrag: "teilzeit_80", urlaubTage });
const minijob = (urlaubTage = null) => ({ vertrag: "geringfuegig_36", urlaubTage });
const V = (schluessel, wert, gueltigAb = "2020-01") => ({ schluessel, wert, gueltigAb, ts: "2026-11-17T00:00:00Z" });

//  Les DEUX interrupteurs : celui du magasin des réglages (`lohn:einstellungen`,
//  « ein ») et celui de la règle. L'un éteint, et c'est 24 / 12.
const LES_DEUX = () => schalterLeserSetzen(() => ({ "lohn:einstellungen": "ein", [URLAUB_REGEL_SCHALTER]: "an" }));
const POSER = (...versionen) => lohnEinstellungenAnwenden(versionen);
//  L'interrupteur de la PROD : `verwaltung:urlaub_saisie_fest` est « ein ».
const SAISIE_FEST_EIN = () => _readFromFuerBank({ [URLAUB_SAISIE_FEST_SCHALTER]: "ein" });

afterEach(() => { urlaubRegelSetzen(null); schalterLeserSetzen(null); lohnEinstellungenAnwenden([]); _readFromFuerBank(null); });

describe("P1 P54 (d1) · ① ÉTEINT (la prod) : 24 et 12, à l'octet", () => {
  it("sans carte, la clé est ÉTEINTE", () => {
    expect(urlaubRegelAn()).toBe(false);
  });
  it("les deux défauts sont ceux d'aujourd'hui, et le code les porte", () => {
    expect(URLAUB_VOLLZEIT_STANDARD).toBe(24);
    expect(URLAUB_TEILZEIT_STANDARD).toBe(12);
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
    expect(urlaubsAnspruchStandard(minijob()), "un Minijob n'a pas de droit par défaut").toBe(null);
  });
  it("ÉTEINT, des réglages posés ne changent RIEN", () => {
    POSER(V(URLAUB_VOLLZEIT_SCHLUESSEL, 26), V(URLAUB_TEILZEIT_SCHLUESSEL, 15),
      V(URLAUB_UNTERGRENZE_SCHLUESSEL, true), V(URLAUB_MINIJOB_SCHLUESSEL, true));
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
    expect(urlaubsAnspruchStandard(minijob())).toBe(null);
    expect(urlaubRegelTage("teilzeit"), "la règle se tait").toBe(null);
  });
  it("le magasin allumé mais PAS la règle : toujours rien", () => {
    schalterLeserSetzen(() => ({ "lohn:einstellungen": "ein" })); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 15));
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("la règle allumée mais PAS le magasin : toujours rien", () => {
    schalterLeserSetzen(() => ({ [URLAUB_REGEL_SCHALTER]: "an" })); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 15));
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("la SAISIE de la personne passe avant, éteint comme allumé", () => {
    expect(urlaubsAnspruchStandard(teilzeit(25))).toBe(25);
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 15));
    expect(urlaubsAnspruchStandard(teilzeit(25))).toBe(25);
  });
  it("le décompte d'une semaine de congé reste lundi–vendredi, à l'octet", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 15), V(URLAUB_MINIJOB_SCHLUESSEL, true));
    expect(urlaubstageListe("2026-11-16", "2026-11-22"), "ce lot ne touche pas le décompte").toEqual(
      ["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"]);
  });
});

describe("P1 P54 (d1) · ② la règle a : « Feste Tage je Vertragsart »", () => {
  it("ALLUMÉ sans aucun réglage saisi : 24 et 12, comme avant", () => {
    LES_DEUX();
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("ALLUMÉ avec 26 et 15 : 26 et 15", () => {
    LES_DEUX(); POSER(V(URLAUB_VOLLZEIT_SCHLUESSEL, 26), V(URLAUB_TEILZEIT_SCHLUESSEL, 15));
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(26);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(15);
    expect(vertragsAnspruch(teilzeit(25)), "le gris du champ dit le droit du CONTRAT").toBe(15);
  });
  it("une valeur illisible ou négative retombe sur le défaut du code", () => {
    LES_DEUX(); POSER(V(URLAUB_VOLLZEIT_SCHLUESSEL, "viel"), V(URLAUB_TEILZEIT_SCHLUESSEL, -3));
    expect(urlaubsAnspruchStandard(vollzeit())).toBe(24);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("la sorte de contrat se nomme, et un Minijob est un Minijob", () => {
    expect(vertragsArtFuerUrlaub(vollzeit())).toBe("vollzeit");
    expect(vertragsArtFuerUrlaub(teilzeit())).toBe("teilzeit");
    expect(vertragsArtFuerUrlaub(minijob())).toBe("minijob");
    expect(vertragsArtFuerUrlaub({}), "pas de contrat : la règle n'a rien à dire").toBe(null);
    expect(istMinijob(minijob())).toBe(true);
  });
  it("les règles b et c ne sont PAS proposées en (d1) — et c'est voulu", () => {
    expect(URLAUB_REGELN, "sans les jours de la personne, elles seraient fausses (M5 B)").toEqual([REGEL_FESTE_TAGE]);
    LES_DEUX(); POSER(V(URLAUB_REGEL_SCHLUESSEL, "anteilig"));
    expect(urlaubRegelGewaehlt(), "une règle inconnue retombe sur celle d'aujourd'hui").toBe(REGEL_FESTE_TAGE);
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
});

describe("P1 P54 (d1) · ③ option « Minijob einbeziehen »", () => {
  it("DÉCOCHÉE (le défaut) : le Minijob n'a pas de droit, comme aujourd'hui", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 15));
    expect(urlaubsAnspruchStandard(minijob())).toBe(null);
  });
  it("COCHÉE : le Minijob prend la ligne Teilzeit", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 15), V(URLAUB_MINIJOB_SCHLUESSEL, true));
    expect(urlaubsAnspruchStandard(minijob())).toBe(15);
  });
  it("COCHÉE, la saisie du Minijob passe quand même avant", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 15), V(URLAUB_MINIJOB_SCHLUESSEL, true));
    expect(urlaubsAnspruchStandard(minijob(8))).toBe(8);
  });
  it("un contrat inconnu reste sans droit, la case cochée ou non", () => {
    LES_DEUX(); POSER(V(URLAUB_MINIJOB_SCHLUESSEL, true));
    expect(urlaubsAnspruchStandard({ vertrag: "" })).toBe(null);
  });
});

describe("P1 P54 (d1) · ④ option « Gesetzliches Minimum als Untergrenze »", () => {
  it("le minimum est en SEMAINES, et se dit dans l'unité du décompte", () => {
    expect(URLAUB_MINIMUM_WOCHEN).toBe(4);
    expect(ZAEHLUNG_TAGE_JE_WOCHE, "en (d1) le décompte est lundi–vendredi, pour tout le monde").toBe(5);
    expect(URLAUB_UNTERGRENZE_TAGE).toBe(20);
  });
  it("AUS (le défaut) : 12 reste 12", () => {
    LES_DEUX();
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12);
  });
  it("AN : le Teilzeit monte à 20, le Vollzeit ne bouge pas", () => {
    LES_DEUX(); POSER(V(URLAUB_UNTERGRENZE_SCHLUESSEL, true));
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(20);
    expect(urlaubsAnspruchStandard(vollzeit()), "24 est déjà au-dessus").toBe(24);
  });
  it("AN, un droit plus haut reste plus haut — l'Untergrenze ne prend jamais rien", () => {
    LES_DEUX(); POSER(V(URLAUB_UNTERGRENZE_SCHLUESSEL, true), V(URLAUB_TEILZEIT_SCHLUESSEL, 30));
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(30);
  });
  it("AN, elle ne crée pas de droit là où il n'y en a pas", () => {
    LES_DEUX(); POSER(V(URLAUB_UNTERGRENZE_SCHLUESSEL, true));
    expect(urlaubsAnspruchStandard(minijob()), "la case Minijob est décochée").toBe(null);
  });
});

describe("P1 P54 (d1) · ⑤ option « Rundung » — jamais vers le bas", () => {
  it("les trois choix existent, et « keine » est le défaut", () => {
    expect(URLAUB_RUNDUNGEN).toEqual([RUNDUNG_KEINE, RUNDUNG_HALBER_TAG, RUNDUNG_GANZER_TAG]);
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 12.5));
    expect(urlaubsAnspruchStandard(teilzeit()), "sans réglage : rien n'est arrondi").toBe(12.5);
  });
  it("« halber Tag » monte au demi supérieur", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 12.2), V(URLAUB_RUNDUNG_SCHLUESSEL, RUNDUNG_HALBER_TAG));
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(12.5);
  });
  it("« ganzer Tag » monte au jour supérieur", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 12.2), V(URLAUB_RUNDUNG_SCHLUESSEL, RUNDUNG_GANZER_TAG));
    expect(urlaubsAnspruchStandard(teilzeit())).toBe(13);
  });
  it("JAMAIS vers le bas — aucun mode ne retire un jour commencé", () => {
    for (const modus of URLAUB_RUNDUNGEN) expect(urlaubAufrunden(12.9, modus), modus).toBeGreaterThanOrEqual(12.9);
    expect(urlaubAufrunden(12, RUNDUNG_GANZER_TAG), "un entier reste lui-même").toBe(12);
    expect(urlaubAufrunden(12.5, RUNDUNG_HALBER_TAG)).toBe(12.5);
  });
  it("⑥ l'arrondi d'abord, l'Untergrenze ensuite : le minimum a le dernier mot", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 19.2), V(URLAUB_RUNDUNG_SCHLUESSEL, RUNDUNG_GANZER_TAG), V(URLAUB_UNTERGRENZE_SCHLUESSEL, true));
    expect(urlaubsAnspruchStandard(teilzeit()), "19,2 → 20 par l'arrondi, et 20 est déjà le minimum").toBe(20);
  });
});

describe("P1 P54 (d1) · ⑦ la DATE : au 1er janvier de l'année du compte", () => {
  it("une version « gültig ab 2027-01 » ne change pas 2026", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14, "2027-01"));
    expect(urlaubJahresAnfang("2026-07-15"), "la date du compte, c'est son 1er janvier").toBe("2026-01-01");
    expect(urlaubStandardTage("teilzeit", "2026-12-31")).toBe(12);
    expect(urlaubStandardTage("teilzeit", "2027-01-01")).toBe(14);
    expect(urlaubStandardTage("teilzeit", "2027-08-09"), "et en août 2027, toujours le droit du 1er janvier").toBe(14);
  });
  it("un réglage posé EN COURS d'année ne réécrit pas l'année en cours", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14, "2026-06"));
    expect(urlaubStandardTage("teilzeit", "2026-11-17"), "posé en juin 2026, lu au 01.01.2026 : pas encore").toBe(12);
    expect(urlaubStandardTage("teilzeit", "2027-01-01"), "l'année d'après, il s'applique").toBe(14);
  });
  it("la règle elle-même est datée", () => {
    LES_DEUX(); POSER(V(URLAUB_REGEL_SCHLUESSEL, REGEL_FESTE_TAGE, "2027-01"));
    expect(urlaubRegelGewaehlt("2026-05-01")).toBe(REGEL_FESTE_TAGE);
  });
});

describe("P1 P54 (d1) · ⑧ point C (M5) sous `verwaltung:urlaub_saisie_fest` EIN", () => {
  it("l'interrupteur de la prod est bien celui qu'on croit", () => {
    expect(urlaubSaisieFestAn(), "AUS par défaut au banc").toBe(false);
    SAISIE_FEST_EIN();
    expect(urlaubSaisieFestAn()).toBe(true);
  });
  it("règle ÉTEINTE : sans saisie, « nicht erfasst » — la prod d'aujourd'hui", () => {
    SAISIE_FEST_EIN(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(urlaubAnspruchStandardFest(teilzeit())).toBe(null);
    expect(urlaubAnspruchStandardFest(vollzeit())).toBe(null);
  });
  it("règle ALLUMÉE : le droit d'une personne sans saisie EST le résultat de la règle", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(urlaubAnspruchStandardFest(teilzeit()), "une règle écrite n'est pas une devinette").toBe(14);
    expect(urlaubAnspruchStandardFest(vollzeit())).toBe(24);
  });
  it("ALLUMÉE mais sans de quoi répondre : « nicht erfasst » reste", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(urlaubAnspruchStandardFest(minijob()), "la case Minijob est décochée : la règle se tait").toBe(null);
  });
  it("la SAISIE reste au-dessus de tout, sous EIN comme sous AUS", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(urlaubAnspruchStandardFest(teilzeit(25)), "AUS").toBe(25);
    SAISIE_FEST_EIN();
    expect(urlaubAnspruchStandardFest(teilzeit(25)), "EIN").toBe(25);
  });
});

describe("P1 P54 (d1) · ⑨ l'écran : six lignes, AUCUN droit neuf", () => {
  it("les six lignes sont au catalogue, branchées, expliquées et gardées", async () => {
    const { LOHN_EINSTELLUNGEN } = await import("../../modules/lohn/einstellungen/katalog.js");
    const ids = ["H0-urlaub-regel", "H1-urlaub-vollzeit", "H1-urlaub-teilzeit", "H2-urlaub-untergrenze", "H3-urlaub-rundung", "H4-urlaub-minijob"];
    for (const id of ids) {
      const e = LOHN_EINSTELLUNGEN.find((x) => x.id === id);
      expect(e, id).toBeTruthy();
      expect(e.angebunden, id).toBe(true);
      expect(e.bestaetigen, id).toBe(true);
      expect(String(e.erklaerung || "").length, id).toBeGreaterThan(40);
      expect(String(e.garde || "").length, id + " — la garde légale est écrite").toBeGreaterThan(20);
    }
    const regel = LOHN_EINSTELLUNGEN.find((x) => x.id === "H0-urlaub-regel");
    expect(regel.typ).toBe("liste");
    expect(regel.optionen).toEqual(URLAUB_REGELN);
    expect(LOHN_EINSTELLUNGEN.find((x) => x.id === "H4-urlaub-minijob").wert, "livrée DÉCOCHÉE").toBe(false);
    expect(LOHN_EINSTELLUNGEN.find((x) => x.id === "H2-urlaub-untergrenze").wert, "livrée AUS").toBe(false);
    expect(LOHN_EINSTELLUNGEN.find((x) => x.id === "H3-urlaub-rundung").wert).toBe(RUNDUNG_KEINE);
  });
  it("le champ n'est pas modifiable sans le droit des réglages Lohn, qui existe déjà", async () => {
    const { darfLohnEinstellungen } = await import("../../modules/lohn/einstellungen/repository.js");
    expect(darfLohnEinstellungen("lohn"), "le Lohnmanager").toBe(true);
    expect(darfLohnEinstellungen("master"), "l'administrateur").toBe(true);
    expect(darfLohnEinstellungen("verwaltung"), "la Verwaltung ne règle pas la paie").toBe(false);
    expect(darfLohnEinstellungen("teamleiter"), "aucun droit neuf n'est né").toBe(false);
    expect(darfLohnEinstellungen(undefined)).toBe(false);
  });
  it("roles.js n'est pas touché : aucune clé de droit neuve", async () => {
    const { readFileSync } = await import("node:fs");
    const roles = readFileSync("src/lib/roles.js", "utf8");
    expect(roles).not.toContain("urlaub_regel");
    expect(roles).not.toContain("urlaub.tageVollzeit");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});

// ------------------------------------------------------------
//  Ⓣ DELTA M5 (verdict 2xnd) — ce que la relecture de paie a exigé AVANT
//  tout allumage : l'année du compte doit arriver jusqu'aux lecteurs, et
//  l'écran doit NOMMER la règle au lieu de dire « nicht erfasst ».
// ------------------------------------------------------------
describe("P1 P54 (d1) · Ⓣ delta M5 (1) : l'ANNÉE DU COMPTE arrive aux lecteurs", () => {
  it("la porte « nicht erfasst » transmet l'année", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14, "2027-01"));
    expect(urlaubAnspruchStandardFest(teilzeit(), 2026), "le compte 2026 garde le droit de 2026").toBe(12);
    expect(urlaubAnspruchStandardFest(teilzeit(), 2027), "le compte 2027 prend la version 2027").toBe(14);
    expect(urlaubAnspruchStandardFest(teilzeit()), "sans année : l'année d'aujourd'hui, comme avant").toBe(12);
  });
  it("EN JANVIER 2027, le Resturlaub de 2026 se calcule avec la version 2026", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14, "2027-01"));
    const ma = { id: "ma-1", name: "MA-Test", vertrag: "teilzeit_80", urlaubTage: null };
    const rest = (jahr) => resturlaubJeName({ mitarbeiter: [ma], now: new Date("2027-01-15T12:00:00Z"),
      urlaubKonto: { "ma-1": { jahr, anspruch: "", genommen: 0, uebertrag: 0 } } }).get("MA-Test");
    expect(rest(2026).wert, "le compte de 2026, lu en 2027 : douze, pas quatorze").toBe(12);
    expect(rest(2027).wert, "le compte de 2027 : quatorze").toBe(14);
  });
  it("CORRECTION M5 (1gag) : la liste des absences garde la LIGNE D'HIER sous la clé éteinte", () => {
    //  `verwaltung:urlaub_saisie_fest` vaut « ein » en PROD. Si ce lecteur
    //  passait à `…Fest` sans clé, la colonne « reste de congés » changerait
    //  DÈS LE DÉPLOIEMENT, la clé du lot éteinte. Tout comportement neuf est
    //  derrière une clé AUS : l'écart d'hier (liste des absences ≠ Verwaltung)
    //  reste donc, et il est nommé au DIAG — il n'est pas corrigé sous AUS.
    SAISIE_FEST_EIN();
    const ma = { id: "ma-1", name: "MA-Test", vertrag: "teilzeit_80", urlaubTage: null };
    const rest = (n = new Date("2026-11-17T12:00:00Z")) => resturlaubJeName({ mitarbeiter: [ma], now: n,
      urlaubKonto: { "ma-1": { jahr: 2026, anspruch: "", genommen: 0, uebertrag: 0 } } }).get("MA-Test");
    expect(rest().wert, "ÉTEINT : le défaut du contrat, comme hier — PAS « nicht erfasst »").toBe(12);
    LES_DEUX();
    expect(rest().wert, "ALLUMÉ : la porte …Fest, comme les huit autres lecteurs").toBe(12);
    lohnEinstellungenAnwenden([V(URLAUB_TEILZEIT_SCHLUESSEL, 14)]);
    expect(rest().wert, "et la règle s'applique").toBe(14);
  });
  it("sous la clé ÉTEINTE, l'année ne change rien", () => {
    SAISIE_FEST_EIN(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14, "2027-01"));
    expect(urlaubAnspruchStandardFest(teilzeit(), 2027), "« nicht erfasst », comme la prod d'aujourd'hui").toBe(null);
    expect(urlaubAnspruchStandardFest(teilzeit(), 2026)).toBe(null);
  });
});

describe("P1 P54 (d1) · Ⓣ delta M5 (3) : l'écran NOMME la règle", () => {
  it("sous la règle, la source est la Urlaubsregel — plus « nicht erfasst »", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(anspruchQuelle(teilzeit())).toEqual({ wert: 14, quelle: "der Urlaubsregel" });
    expect(anspruchHinweis(teilzeit())).toBe("Leer = aus der Urlaubsregel (14)");
  });
  it("la saisie de la personne reste la source nommée en premier", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(anspruchQuelle(teilzeit(25))).toEqual({ wert: 25, quelle: "Stammdaten „Urlaub/J.“" });
  });
  it("quand la règle n'a rien à dire, « nicht erfasst » revient", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(anspruchQuelle(minijob()), "la case Minijob est décochée").toEqual({ wert: null, quelle: null });
    expect(anspruchHinweis(minijob())).toBe(`Leer = ${URLAUB_NICHT_ERFASST} (kein Wert aus dem Vertrag)`);
  });
  it("RÈGLE ÉTEINTE : la ligne d'hier, mot pour mot", () => {
    SAISIE_FEST_EIN(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(anspruchQuelle(teilzeit())).toEqual({ wert: null, quelle: null });
    expect(anspruchHinweis(teilzeit())).toBe(`Leer = ${URLAUB_NICHT_ERFASST} (kein Wert aus dem Vertrag)`);
  });
  it("saisie_fest AUS : le Vertrag reste le Vertrag, règle allumée ou non", () => {
    LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(anspruchQuelle(teilzeit())).toEqual({ wert: 14, quelle: "Vertrag" });
    expect(anspruchHinweis(teilzeit())).toBe("Leer oder 14 = aus Vertrag");
  });
  it("l'année passe aussi par le hinweis", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14, "2027-01"));
    expect(anspruchHinweis(teilzeit(), 2026)).toBe("Leer = aus der Urlaubsregel (12)");
    expect(anspruchHinweis(teilzeit(), 2027)).toBe("Leer = aus der Urlaubsregel (14)");
  });
});

// ------------------------------------------------------------
//  Ⓣ M5 (jmxz) — LA LISTE DES ABSENCES, EN COMPORTEMENT.
//
//  M5 : « la branche AN de `resturlaub.js` n'est tenue que par la garde de
//  source ». C'est exact, et je dis pourquoi elle ne peut pas être tenue
//  autrement AUJOURD'HUI, parce que c'est une mesure, pas une excuse :
//
//    urlaubAnspruchStandardFest(ma, jahr)
//      · saisie_fest AUS            → urlaubsAnspruchStandard(ma, jahr)
//      · saisie_fest EIN + règle AN → urlaubsAnspruchStandard(ma, jahr)
//      · saisie_fest EIN + règle AUS→ urlaubsAnspruchStandard({ urlaubTage })
//
//  Sous la règle ALLUMÉE, les deux côtés du ternaire de `resturlaub.js:30`
//  rendent donc **la même chose**, à l'octet. Une mutation du côté AN ne peut
//  pas mordre : il n'y a rien à distinguer. Le ternaire n'est pas inutile pour
//  autant — c'est son côté ÉTEINT qui porte tout le poids (correction 1gag :
//  sans lui, la colonne changerait DÈS LE DÉPLOIEMENT, la clé du lot éteinte),
//  et ce côté-là, lui, est tenu par un banc qui mord.
//
//  Ces cas-ci sont donc des cas de COMPORTEMENT, pas des gardes : ils disent ce
//  que la colonne « reste de congés » montre vraiment sous la règle, par le
//  vrai lecteur, pour que le jour où `…Fest` gagnera une branche propre à la
//  règle, l'écart se voie ici et pas en production.
// ------------------------------------------------------------
describe("P1 P54 (d1) · Ⓣ M5 (jmxz) : la liste des absences sous la règle", () => {
  const fiche = (vertrag, urlaubTage = null) => ({ id: "ma-1", name: "MA-Test", vertrag, urlaubTage });
  const rest = (m) => resturlaubJeName({ mitarbeiter: [m], now: new Date("2026-11-17T12:00:00Z"),
    urlaubKonto: { "ma-1": { jahr: 2026, anspruch: "", genommen: 0, uebertrag: 0 } } }).get("MA-Test");

  it("clé AN + saisie_fest EIN, personne SANS saisie : la colonne montre la valeur de la RÈGLE", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14), V(URLAUB_VOLLZEIT_SCHLUESSEL, 26));
    const t = rest(fiche("teilzeit_80"));
    expect(t.wert, "la ligne Teilzeit de la règle").toBe(14);
    expect(t.unbekannt, "PAS « nicht erfasst » : la règle a répondu").toBe(false);
    expect(rest(fiche("vollzeit_168")).wert, "la ligne Vollzeit").toBe(26);
  });

  it("un MINIJOB sans la case « Minijob einbeziehen » reste « nicht erfasst »", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14), V(URLAUB_VOLLZEIT_SCHLUESSEL, 26));
    expect(rest(fiche("geringfuegig_36")).unbekannt, "la règle se tait, et la colonne ne devine pas").toBe(true);
    expect(URLAUB_NICHT_ERFASST, "le mot que l'écran montre alors").toBe("nicht erfasst");
  });

  it("la case cochée, le même Minijob prend la ligne Teilzeit — réserve légale de M5 (8ozg)", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14), V(URLAUB_MINIJOB_SCHLUESSEL, true));
    const r = rest(fiche("geringfuegig_36"));
    expect(r.wert).toBe(14);
    expect(r.unbekannt).toBe(false);
  });

  it("la SAISIE de la personne passe avant la règle, ici aussi", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    expect(rest(fiche("teilzeit_80", 25)).wert, "le `??` de vertrag.js, vu depuis la liste").toBe(25);
  });

  it("et la MESURE qui explique le reste : sous la règle, les deux côtés du ternaire sont égaux", () => {
    SAISIE_FEST_EIN(); LES_DEUX(); POSER(V(URLAUB_TEILZEIT_SCHLUESSEL, 14));
    for (const m of [fiche("teilzeit_80"), fiche("vollzeit_168"), fiche("geringfuegig_36"), fiche("teilzeit_80", 25)]) {
      expect(urlaubAnspruchStandardFest(m, 2026), m.vertrag + " — identiques sous AN, c'est pour cela qu'aucune mutation ne mord de ce côté")
        .toBe(urlaubsAnspruchStandard(m, 2026));
    }
  });
});
