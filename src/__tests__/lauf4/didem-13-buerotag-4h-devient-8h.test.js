// ============================================================
//  LAUF 4 · D-IDEM ⑬ · PORTE `bueroRepository.eintragen`
//  AUCUNE GARDE : `src/modules/lohn/buero.js:227`
//  CE QUE LE SECOND GESTE DOUBLE : 2 lignes de Bürotag, **8 heures payables
//  au lieu de 4**, et 2 lignes `buero_erfasst` au Verlauf.
//  LE GESTE QUI LES DOUBLE : la même matinée de bureau saisie deux fois —
//  double clic sur « eintragen » de la Lohn, F5 pendant l'envoi, rejeu de la
//  file hors-ligne à la reconnexion.
//
//  CETTE PORTE EST LA TREIZIÈME, ET SA CAUSE N'EST PAS CELLE DES DOUZE
//  AUTRES : les douze ont une garde armée par l'`id`, inerte sur une
//  création. Celle-ci n'a **AUCUNE GARDE**. Elle frappe `id: rid()` à chaque
//  appel (l.227) et ne relit RIEN : ni clef d'appelant — elle n'en prend pas
//  dans sa signature (l.208) —, ni le couple (homme, jour, heures) déjà
//  saisi. Deux appels identiques posent donc deux lignes payables pour la
//  même journée.
//
//  CE QUE LE DOUBLON COÛTE ICI, ET CE BANC LE MÈNE JUSQU'À LA PAIE : les deux
//  lignes se laissent CONTRÔLER (`pruefen`), et une journée contrôlée est une
//  journée payable. Quatre heures de bureau deviennent huit heures payées.
//  M4 l'a rangé en classe (A), défaut d'app, avec `modus: "adaptateur"` : le
//  banc avait bâti un argument complet et correct, l'instrument est hors de
//  cause (`M4-IDEMPOTENCE.md` ④, 15 cas).
//
//  CE BANC N'EST PAS LE PREMIER À VOIR LE FAIT. `banc-doublon.test.js` le
//  tient depuis le 12.10 et le mesure jusqu'à la paie — mais il le mesure en
//  l'ATTESTANT (il est VERT quand le doublon existe, et c'est ce que son
//  en-tête annonce : « il tombe le jour où la maison le ferme »). Celui-ci
//  est l'autre banc, celui que la doctrine réclame avant une correction : il
//  énonce le comportement VOULU — une saisie, une ligne, 4 heures — et il est
//  donc **ROUGE PAR DESSEIN**. Il passe au vert avec la forme d'idempotence
//  retenue par Wilfrid (§6 point 2 ; recommandation (a), une clef d'appelant
//  `clientRequestId` que cette signature devra prendre).
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { bueroRepository, BUERO_KEY } from "../../modules/lohn/buero.js";
import { monde, registreDitVert, journal, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "bueroRepository.eintragen";
const LIGNE = "src/modules/lohn/buero.js:227";
const AKTEUR = "VT2609 Lohn · Sabine Krug";

/** La matinée de bureau de m04, le 26.11 : 08:00-12:00. La porte ne prend
 *  AUCUNE clef d'appelant — il n'y a rien à lui donner pour qu'elle
 *  reconnaisse le second envoi. */
const SAISIE = { maId: "m04", datum: "2026-11-26", von: "08:00", bis: "12:00",
  notiz: "Büro · Lohnabrechnung vorbereiten", akteur: AKTEUR };

const lignes = async () => ((await sGet(BUERO_KEY, [])) || []).filter((e) => !e.geloescht);

describe(`LAUF 4 · D-IDEM ⑬ · ${PORTE} — une matinée saisie deux fois fait huit heures`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA PORTE NE PREND AUCUNE CLEF D'APPELANT — il n'y a pas de témoin contraire à donner", async () => {
    // Les douze autres portes de ce lot ont au moins un chemin gardé (celui
    // qui porte un `id`). Celle-ci n'en a aucun : même en lui renvoyant l'`id`
    // qu'elle vient de rendre, elle pose une seconde ligne. C'est la mesure,
    // et c'est pourquoi elle est la treizième et non la douzième.
    const un = await bueroRepository.eintragen({ ...SAISIE });
    await bueroRepository.eintragen({ ...SAISIE, id: un.id });
    const l = await lignes();
    expect(l.length, `${LIGNE} : la porte frappe id: rid() et ne relit rien — ${l.length} lignes même avec l'id rendu`).toBe(2);
    expect(l[0].id).not.toBe(l[1].id);
  });

  it("③ LE COMPORTEMENT VOULU : la même matinée saisie deux fois n'est QU'UNE ligne de 4 heures", async () => {
    await deuxFois(bueroRepository.eintragen, SAISIE);
    const l = await lignes();
    expect(somme(l, "stunden"), `${PORTE} (${LIGNE}) : deux saisies de la matinée 08:00-12:00 de m04 font ${somme(l, "stunden")} heures sur ${l.length} ligne(s)`).toBe(4);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} ligne(s) de Bürotag pour une seule matinée`).toBe(1);
  });

  it("④ ET LA MESURE VA JUSQU'À LA PAIE : les deux lignes se laissent contrôler", async () => {
    await deuxFois(bueroRepository.eintragen, SAISIE);
    const l = await lignes();
    for (const e of l) await bueroRepository.pruefen(e.id, AKTEUR);
    const controlees = (await lignes()).filter((e) => e.geprueft);
    // Une journée contrôlée est une journée payable. Deux lignes contrôlées
    // pour une matinée, c'est la matinée payée deux fois.
    expect(somme(controlees, "stunden"), `${PORTE} : ${somme(controlees, "stunden")} heures CONTRÔLÉES — donc payables — pour une matinée de 4 heures`).toBe(4);
  });

  it("⑤ ET LE JOURNAL PORTE LE DOUBLON : deux « buero_erfasst » pour une matinée", async () => {
    await deuxFois(bueroRepository.eintragen, SAISIE);
    const j = await journal("lohn", "buero_erfasst");
    expect(j.length, `${PORTE} : ${j.length} lignes « buero_erfasst » pour une seule matinée saisie`).toBe(1);
  });
});
