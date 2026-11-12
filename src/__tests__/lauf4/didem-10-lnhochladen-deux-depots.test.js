// ============================================================
//  LAUF 4 · D-IDEM ⑩ · PORTE `lnManagementRepository.lnHochladen`
//  GARDE INERTE : `src/modules/ln/managementRepository.js:742`
//  CE QUE LE SECOND GESTE DOUBLE : **2 lignes `ln_hochgeladen` au Verlauf au
//  lieu d'une**, et un bloc `ersetzt` né de rien — la pièce se déclare
//  remplaçante d'elle-même.
//  LE GESTE QUI LES DOUBLE : le même dépôt de Nachweis envoyé deux fois —
//  double clic sur « hochladen », F5 pendant l'envoi, rejeu hors-ligne.
//
//  CETTE PORTE A UNE FORME PARTICULIÈRE, ET CE BANC LA DIT SANS L'ARRONDIR.
//  Sa garde n'est pas armée par un `id` mais par le `fileId` (l.742) :
//      if (alt && alt.fileId && alt.fileId === fileId && alt.st === "hochgeladen")
//        return { ln: ln0, rec: alt };
//  Elle ferme donc le second clic QUAND le dépôt nomme son fichier. Un dépôt
//  SANS `fileId` — le chemin que le Drehbuch emprunte, et que la mesure de K2
//  nomme `state:ln.undefined.ersetzt : absent → {…}` — la laisse inerte :
//  `alt.fileId` vaut `null`, la condition tombe, et la porte réécrit.
//
//  CE QUE CE BANC NE PRÉTEND PAS : que l'enregistrement double. Il ne double
//  pas — le magasin `state:ln` est rangé par `key`, et le second dépôt écrase
//  le premier. Ce qui double, c'est la TRACE (deux arrivées pour un dépôt) et
//  ce qui s'invente, c'est l'`ersetzt`. Le témoin contraire est dans ce banc.
//
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  **SA SIGNATURE PREND DÉSORMAIS LA CLEF** (`:723`) et la relit à côté de la
//  garde du `fileId` (`:751`) : la clef de l'envoi ferme ce cas-là SANS
//  dépendre d'un `fileId`, qui est précisément ce qui manquait au chemin du
//  Drehbuch. La garde du `fileId` est GARDÉE ENTIÈRE — on ne remplace pas un
//  verrou qui marche, on comble le chemin qu'il ne voyait pas.
//
//  ET CE QUE LA FORME (a) N'ÉTEINT PAS TOUTE SEULE : elle est pilotée par
//  l'ÉMETTEUR, donc un dépôt sans clef ET sans `fileId` double encore. La
//  clause ⑤ le MESURE au lieu de le taire.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { lnManagementRepository } from "../../modules/ln/managementRepository.js";
import { LN_KEY } from "../../modules/ln/repository.js";
import { monde, registreDitVert, journalTous, deuxFois } from "./_didem-banc.js";

const PORTE = "lnManagementRepository.lnHochladen";
const LIGNE = "src/modules/ln/managementRepository.js:751";
const KEY = "B05|2026-11-26";

/** Le dépôt du Nachweis de B05, SANS `fileId` : le chemin du Drehbuch. */
const DEPOT = { key: KEY, fname: "LN-B05-KW48.pdf", akteur: "VT2609 LN-Management · Dana Roth",
  baustelle: "VT2609-B05 Darmstadt", von: "2026-11-23", bis: "2026-11-29" };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-ln-2026-11-26-b05-kw48";

const rec = async () => ((await sGet(LN_KEY, {}))[KEY]) || {};

describe(`LAUF 4 · D-IDEM ⑩ · ${PORTE} — un dépôt sans fileId se dédouble au journal`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT QUAND LE DÉPÔT NOMME SON FICHIER — le témoin contraire", async () => {
    const avec = { ...DEPOT, fileId: "f-1764150000" };
    await lnManagementRepository.lnHochladen({ ...avec });
    await lnManagementRepository.lnHochladen({ ...avec });
    const j = await journalTous("ln_hochgeladen");
    expect(j.length, `${LIGNE} : avec son fileId, le même dépôt ne s'écrit qu'une fois`).toBe(1);
    expect((await rec()).ersetzt, `${LIGNE} : et la pièce ne se déclare pas remplaçante d'elle-même`).toBeUndefined();
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE arrivée au journal", async () => {
    await deuxFois(lnManagementRepository.lnHochladen, { ...DEPOT, clientRequestId: RUF });
    const j = await journalTous("ln_hochgeladen");
    expect(j.length, `${PORTE} (${LIGNE}) : deux envois du même dépôt de « LN-B05-KW48.pdf » ont posé ${j.length} ligne(s) « ln_hochgeladen » pour un seul Nachweis`).toBe(1);
  });

  it("④ ET LA PIÈCE NE SE DÉCLARE PLUS REMPLAÇANTE D'ELLE-MÊME", async () => {
    await deuxFois(lnManagementRepository.lnHochladen, { ...DEPOT, clientRequestId: RUF });
    const r = await rec();
    // `ersetzt` dit « ce dépôt a pris la place d'un autre ». Ici il n'y en
    // avait pas d'autre : c'est le premier clic du même geste.
    expect(r.ersetzt, `${PORTE} : le second envoi du même dépôt a écrit un bloc « ersetzt » qu'aucun remplacement ne justifie`).toBeUndefined();
  });

  it("⑤ L'AVANT SUBSISTE POUR UN DÉPÔT SANS CLEF NI fileId — mesuré, pas supposé", async () => {
    // L'émetteur de cette porte est `BaustellenPostfach.jsx` (liste ANC, jeton
    // attendu — voir `TABLEAU/D-IDEM.md`). Tant qu'il ne frappe pas sa clef, et
    // sur le chemin qui ne nomme pas son fichier, les deux gardes restent
    // aveugles — c'est le reste que la forme (a) ne peut pas combler seule.
    await deuxFois(lnManagementRepository.lnHochladen, DEPOT);
    const j = await journalTous("ln_hochgeladen");
    expect(j.length, `${PORTE} : sans clef d'émetteur ni fileId, deux envois écrivent encore ${j.length} lignes`).toBe(2);
  });
});
