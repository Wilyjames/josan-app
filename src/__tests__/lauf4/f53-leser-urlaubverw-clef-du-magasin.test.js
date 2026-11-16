// ============================================================
//  FEHLER 53 · LE LECTEUR DU COMPTE DE CONGÉS LISAIT UNE CLEF QUE LA MAISON
//  N'ÉCRIT PAS (31.10.2026).
//
//  Cas : `verwaltungRepository.urlaubSpeichern`, critère GOOD ACTOR, preuve
//  BEWEIS-BANC-2026-12-15.jsonl ligne 64. Le QCM B7 b de l'Inhaber
//  (30.10.2026) a donné à la Lohn le domaine `urlaubkonto` (roles.js:1746) et
//  l'écran `urlaubverw` ; une ligne de preuve qui échouait depuis la base de
//  prod est donc entrée pour la première fois dans la COMPÉTENCE de cette
//  porte pour ce profil, et la colonne `banc` de gate-sweep est passée de
//  49 à 50 échecs. Le droit n'est pas en cause, et il n'est pas touché.
//
//  LA CAUSE, ET ELLE EST À NOUS : `LESER.urlaubverw` cherchait
//  `u.urlaubskonten`, puis `u.urlaub`. Le magasin porte `urlaubKonto`
//  (défaut de `LEER`, src/modules/verwaltung/repository.js:351 ; écrit
//  l.2119 et l.2842 ; rendu tel quel par `uebersicht()` l.529, qui passe par
//  `zusammenfuehren` l.502 et y étale `...S`). Aucun des deux noms cherchés
//  n'existe ailleurs dans src/ ni dans scripts/ : la liste valait `{}` à
//  CHAQUE appel, et la relecture ne pouvait trouver aucune ligne — jamais,
//  pour aucun homme, pour aucune année.
//
//  CE QUI REND CE ROUGE MESURABLE, et pourquoi il a vécu si longtemps : sur
//  les 28 jours de preuves committées, les 79 lectures de l'écran
//  `urlaubverw` se partagent en 60 qui ne chiffrent rien (« rien à chiffrer
//  au banc », elles ne touchent pas cette liste) et 19 qui chiffrent un
//  `wert` ou un `zustand`. Les 19 ont échoué, sur huit jours différents,
//  chacune avec `gelesen: null` et le motif « 0 ligne(s) au comptes de
//  congés ». 19 sur 19 : ce n'est pas un monde qui manque, c'est une clef.
//  Le voisin `schulungen`, vingt lignes plus bas dans le même fichier, lit
//  `u.schulungen` de la MÊME `uebersicht()` et compte 48 vertes.
//
//  CE BANC EST ROUGE SUR `ext/train-r363.4s` ET VERT SUR LE CORRECTIF. Il ne
//  passe par aucun chiffre de registre : il écrit un compte par la porte de
//  la maison, puis le relit par le lecteur du banc. Les deux assertions de
//  tête nomment la clef des DEUX côtés, pour qu'un renommage futur du
//  magasin fasse tomber ce banc et non la mesure de quelqu'un d'autre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltJ0 } from "../../../scripts/v10/lauf4/banc/spieler.mjs";
import { zustandSetzen } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { leserVon } from "../../../scripts/v10/lauf4/banc/leser.mjs";
import { akteurVonDrole, alsSitzung } from "../../../scripts/v10/lauf4/banc/akteure.mjs";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";

//  DEUX HOMMES, LE MÊME ANSPRUCH, ET LE VOISIN ÉCRIT LE PREMIER. Première
//  version de ce banc : un seul compte au monde. Une mutation qui RETIRE le
//  filtre par homme (`x.maId === z.maId`) restait alors verte — avec une
//  seule ligne, viser le bon homme ne se mesure pas. Les deux comptes
//  portent donc le même `anspruch` : la valeur ne départage plus, seul
//  l'homme le fait, et le voisin est écrit d'abord pour qu'un lecteur sans
//  filtre tombe sur LUI.
const MA = "m15";
const VOISIN = "m14";
const ANSPRUCH = 30;
const JAHR = 2026;
const ANKER = "verwaltung-urlaubskonto-bearbeiten";

let J0 = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 10, 27, 10), toFake: ["Date"] });
  J0 = await weltJ0();
}, 300000);
afterAll(() => vi.useRealTimers());

describe("FEHLER 53 · le lecteur « urlaubverw » lit la clef que la Verwaltung écrit", () => {
  let u = null; let gelesen = null;

  beforeAll(async () => {
    await zustandSetzen(J0);
    const vw = akteurVonDrole("verwaltung");
    // La porte de la maison, pas un magasin posé à la main : c'est elle qui
    // décide SOUS QUELLE CLEF le compte vit. Le voisin d'abord.
    await alsSitzung(vw, () => verwaltungRepository.urlaubSpeichern(
      VOISIN, { jahr: JAHR, anspruch: ANSPRUCH, genommen: 2, uebertrag: 0 }, "Petra Sommer"));
    await alsSitzung(vw, () => verwaltungRepository.urlaubSpeichern(
      MA, { jahr: JAHR, anspruch: ANSPRUCH, genommen: 6, uebertrag: 1 }, "Petra Sommer"));
    u = await verwaltungRepository.uebersicht();
    gelesen = await leserVon("urlaubverw")(
      { profil: "verwaltung", schirm: "urlaubverw", anker: ANKER, wert: ANSPRUCH },
      { geste: { eingabe: { maId: MA } }, akteur: vw, tag: "2026-11-27" });
  }, 300000);

  it("la maison écrit le compte sous « urlaubKonto », et sous aucun autre nom", () => {
    expect(Object.keys(u.urlaubKonto || {})).toContain(MA);
    expect(Object.keys(u.urlaubKonto || {})).toContain(VOISIN);
    expect(u.urlaubKonto[MA].anspruch).toBe(ANSPRUCH);
    // Les deux noms que le lecteur cherchait : la maison n'en écrit ni l'un
    // ni l'autre. C'est la moitié du défaut qu'aucune mesure ne disait.
    expect(u.urlaubskonten).toBeUndefined();
    expect(u.urlaub).toBeUndefined();
  });

  it("le lecteur du banc trouve la ligne du compte, et ne rend plus « 0 ligne(s) »", () => {
    // Le motif d'avant, mot pour mot, est celui de la ligne 64 : il ne doit
    // plus pouvoir naître d'un compte qui EXISTE.
    expect(String(gelesen.motif || "")).not.toMatch(/0 ligne\(s\) au comptes de congés/);
    expect(gelesen.gefunden).toBe(true);
    expect(gelesen.wert).toBe(ANSPRUCH);
    expect(gelesen.felder.jahr).toBe(JAHR);
  });

  it("l'état de la ligne est l'ANNÉE du compte — le seul état qu'un compte porte", () => {
    // Nommé pour ce qu'il est : une ligne de compte de congés n'a pas de
    // statut, et ce lecteur projette donc son année. C'est ce que
    // `zustandGleich` (leser.mjs:71) compare, au mot près — un `zustand`
    // écrit en prose dans un Drehbuch ne peut donc PAS être jugé ici. La
    // remarque est portée au rapport ; ce banc tient le contrat actuel.
    expect(gelesen.zustand.code).toBe(JAHR);
    expect(gelesen.zustand.label).toBe(String(JAHR));
  });

  it("et c'est la ligne de L'HOMME que le geste nomme, pas celle du voisin", () => {
    // Les deux comptes portent le même Anspruch : seul le filtre par homme
    // peut rendre cette assertion vraie, et le voisin est écrit d'abord.
    expect(gelesen.felder.maId).toBe(MA);
    expect(gelesen.felder.genommen).toBe(6);
  });
});
