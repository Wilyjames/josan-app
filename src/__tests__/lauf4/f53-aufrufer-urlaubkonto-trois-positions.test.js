// ============================================================
//  FEHLER 53 · LA PORTE DU COMPTE DE CONGÉS RECEVAIT UN OBJET LÀ OÙ ELLE
//  VEUT TROIS POSITIONS (31.10.2026).
//
//  `verwaltungRepository.urlaubSpeichern(maId, konto, akteur)` — trois
//  positions (src/modules/verwaltung/repository.js:2000, exposée l.3529).
//  Sept des huit gestes du Drehbuch nomment `maId` ; le huitième
//  (2026-12-15|lohn|urlaubskonto-refus|M16#woche3) nomme son homme
//  « mitarbeiter », comme l'écran le montre.
//
//  LE DÉFAUT, ET IL EST DANS L'OUTIL : cette porte n'avait aucun adaptateur.
//  `argumenteNachSignatur` exige que CHAQUE nom de paramètre se remplisse ;
//  `maId` manquait, le repli « objet » prenait la main, et la porte recevait
//  UN objet en PREMIER argument — donc `konto === undefined`, et elle levait
//  sur `konto.jahr` (repository.js:2033). Le synonyme existait pourtant
//  déjà, mais trop tard : la table `IDENTITAET` (aufrufer.mjs:976, « l'homme :
//  mitarbeiter → son id ») n'est appliquée que par `mitSitzung`, c'est-à-dire
//  sur les chemins « objet » et « sondage », JAMAIS avant la lecture de la
//  signature.
//
//  POURQUOI C'EST SORTI MAINTENANT : la garde refusait d'abord, et un refus
//  n'atteint jamais le corps. Le QCM B7 b (Inhaber 30.10.2026) a donné à la
//  Lohn le domaine `urlaubkonto` (src/lib/roles.js:1746 ; carte `je`,
//  repository.js:3608) ; la garde laisse passer, et l'appel mal formé est
//  arrivé au corps pour la PREMIÈRE fois. Le droit est juste, il n'est pas
//  touché : c'est l'appel qui était faux.
//
//  CE BANC EST ROUGE SUR `ext/train-r363.4s` ET VERT SUR LE CORRECTIF, et il
//  mesure les trois faits séparément : la FORME de l'appel, son EFFET par la
//  vraie porte, et ce que le banc dit d'un homme que le monde ne porte pas.
//  Ce dernier point compte autant que les deux autres : le monde VT2609 ne
//  construit pas la fiche de M16 (ses dix autres gestes des 14 et 15.12 sont
//  MONDE, « aucun Mitarbeiter … dans le monde »), et un adaptateur qui
//  écrirait quand même un compte sous une clef inventée rendrait un vert que
//  personne n'a joué.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltJ0 } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { argumenteBauen } from "../../../scripts/v10/lauf4/banc/aufrufer.mjs";
import { akteurVonDrole, alsSitzung } from "../../../scripts/v10/lauf4/banc/akteure.mjs";
import { maVon } from "../vt2609/welt/welt.js";
import { SCHREIB_BEREICHE, schreibRollen } from "../../lib/roles.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";

const TOR = "verwaltungRepository.urlaubSpeichern";
const MA = "m15";
const KONTO = Object.freeze({ jahr: 2026, anspruch: 30, uebertrag: 1 });
// La forme EXACTE du geste de la ligne 64 : l'homme sous « mitarbeiter », un
// `grund` que la porte ne prend pas, et la `basis` de l'essai.
const eingabeDuGeste = (nom) => ({
  mitarbeiter: nom,
  konto: { ...KONTO },
  grund: "Eintritt 14.12",
  basis: { art: "rest", tabelle: "app_state", methode: "PATCH", filter: { key: "state:verwaltung" } },
});

let J0 = null; let ctx = null; let akteur = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 15, 11, 15), toFake: ["Date"] });
  J0 = await weltJ0();
  await zustandSetzen(J0);
  // Le geste est joué par la Lohn, comme sur la ligne 64 : un profil de
  // bureau, sans fiche de Mitarbeiter — rien ne peut donc se replier en
  // silence sur « l'homme de la session ».
  akteur = akteurVonDrole("lohn");
  ctx = { akteur, tag: "2026-12-15", geste: { id: "banc-f53", eingabe: null }, tor: null };
}, 300000);
afterAll(() => vi.useRealTimers());

// ------------------------------------------------------------
//  LA QUESTION DU PRÜFER, RÉPONDUE PAR UNE MESURE (VORBEFUND #36 6536781170)
// ------------------------------------------------------------
//  K3-PRÜFER-XY demande, avec raison, si la Lohn a le droit d'ÉCRIRE un
//  compte de congés — et prévient que rendre la cellule verte en OFFRANT ce
//  droit serait un cadeau que l'Inhaber n'a pas fait. L'avertissement est
//  juste, et le présent correctif n'offre rien : il ne touche aucune liste de
//  droits. Mais la prémisse de la question se mesure, et elle ne tient pas :
//  `urlaubkonto` EST une clef de `SCHREIB_BEREICHE` (roles.js:1746, et
//  l'objet court de l.1095 à l.1752 — voir le commentaire de l.1608, « SCHREIB
//  _BEREICHE finit l.1752 »), et `lohn` y est. La porte n'est plus jugée sur
//  `verwaltung` : la carte `je` de verwaltung/repository.js:3608 y route
//  `urlaubSpeichern`, et torwache.js:66 fait gagner la carte —
//  `const b = (je && je[porte]) || bereich`.
//  Le mot de l'Inhaber est cité en entier à roles.js:1746 : « la paie voit les
//  jours des congés ET PEUT LIRE ET ÉCRIRE » (QCM B7 b, 30.10.2026, migration
//  20261031138100). Ce banc fige la mesure pour que la question ne se repose
//  pas sur une lecture de ligne.
describe("FEHLER 53 · le droit d'écrire un compte de congés, mesuré", () => {
  it("« urlaubkonto » est un domaine d'ÉCRITURE, et lohn y est — sans rien toucher ici", () => {
    expect(Object.keys(SCHREIB_BEREICHE)).toContain("urlaubkonto");
    expect(schreibRollen("urlaubkonto")).toEqual(["master", "chefin", "verwaltung", "lohn"]);
    // Et le domaine « verwaltung », lui, ne l'a PAS : l'écriture du registre y
    // reste à [master, chefin, verwaltung]. Les deux faits cohabitent, et
    // c'est exactement pourquoi la carte `je` existe.
    expect(schreibRollen("verwaltung")).not.toContain("lohn");
  });
});

describe("FEHLER 53 · l'appel de urlaubSpeichern", () => {
  it("un homme que le monde porte : trois positions, l'homme résolu en son id", async () => {
    const nom = maVon(MA).name;
    const e = eingabeDuGeste(nom);
    const built = await alsSitzung(akteur, () => argumenteBauen(TOR, e, { ...ctx, geste: { ...ctx.geste, eingabe: e } }));
    expect(built.monde ?? null).toBe(null);
    expect(built.unspielbar ?? null).toBe(null);
    // LE CŒUR DU ROUGE : la forme de l'appel. Avant, `modus` valait « objet »
    // et `args` une seule case.
    expect(built.modus).toBe("adaptateur");
    expect(built.args).toHaveLength(3);
    expect(built.args[0]).toBe(MA);
    expect(built.args[1]).toMatchObject({ jahr: KONTO.jahr, anspruch: KONTO.anspruch });
    expect(built.args[2]).toBe(akteur.name);
  });

  // Le geste est joué par la LOHN d'un bout à l'autre de ce fichier
  // (`akteurVonDrole("lohn")`), donc l'assertion qui suit est aussi la réponse
  // la plus dure à la question du Prüfer : la garde laisse passer la Lohn, et
  // ce n'est pas une liste que j'ai changée — c'est la carte `je` du 30.10.
  it("et la vraie porte, appelée avec ces positions, écrit le compte sans lever", async () => {
    const nom = maVon(MA).name;
    const e = eingabeDuGeste(nom);
    const built = await alsSitzung(akteur, () => argumenteBauen(TOR, e, { ...ctx, geste: { ...ctx.geste, eingabe: e } }));
    // Avant : « Cannot read properties of undefined (reading 'jahr') », parce
    // que la porte recevait l'objet du geste en premier argument.
    await expect(alsSitzung(akteur, () => verwaltungRepository.urlaubSpeichern(...built.args))).resolves.toBeDefined();
    const u = await verwaltungRepository.uebersicht();
    expect(Object.keys(u.urlaubKonto || {})).toContain(MA);
    expect(u.urlaubKonto[MA].anspruch).toBe(KONTO.anspruch);
    expect(u.urlaubKonto[MA].jahr).toBe(KONTO.jahr);
  });

  // 31.10.2026 · K1-M16-BAU — l'exemple change, pas la clause : « Nadia Schäfer » (M16) est
  //  désormais un homme du monde (woche3.einstellung, m16-kette-wurzel ②). L'homme que le monde ne
  //  porte pas est donc un nom qu'aucun geste ni aucun sol ne connaît.
  it("un homme que le monde NE porte pas : un « monde » nommé, et aucun compte écrit", async () => {
    const e = eingabeDuGeste("Niemand Unbekannt (M99)");
    const built = await alsSitzung(akteur, () => argumenteBauen(TOR, e, { ...ctx, geste: { ...ctx.geste, eingabe: e } }));
    expect(String(built.monde || "")).toMatch(/aucun Mitarbeiter « Niemand Unbekannt \(M99\) » dans le monde/);
    expect(built.args ?? null).toBe(null);
    // Et rien n'a été posé sous une clef inventée : ni le nom, ni « m99 ».
    const u = await verwaltungRepository.uebersicht();
    expect(Object.keys(u.urlaubKonto || {})).not.toContain("Niemand Unbekannt (M99)");
    expect(Object.keys(u.urlaubKonto || {})).not.toContain("m99");
  });
});
