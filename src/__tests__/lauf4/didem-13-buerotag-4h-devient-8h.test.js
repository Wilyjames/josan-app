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
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. Wilfrid a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  **SA SIGNATURE PREND DÉSORMAIS LA CLEF** (`src/modules/lohn/buero.js:208`)
//  et la relit avant d'écrire (`:249`) : c'était la seule des treize à n'avoir
//  AUCUN chemin par lequel un appelant puisse se nommer, et c'est le coût de
//  la forme (a) que D-IDEM avait annoncé d'avance.
//
//  ⚠ `banc-doublon.test.js` MESURE LE MÊME FAIT EN L'ATTESTANT — il est VERT
//  quand le doublon existe, et son propre en-tête l'annonce : « il tombe le
//  jour où la maison le ferme — c'est alors qu'il faudra le relire ». Ce jour
//  est arrivé pour son constat ①. **Ce fichier appartient au lot qui l'a
//  écrit, pas à D-IDEM : il n'y a pas été touché**, et sa relecture est
//  signalée à la coordination dans `TABLEAU/D-IDEM.md`.
//
//  ET CE QUE LA FORME (a) N'ÉTEINT PAS TOUTE SEULE : elle est pilotée par
//  l'ÉMETTEUR, donc un envoi sans clef double encore. La clause ⑥ le MESURE.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { bueroRepository, BUERO_KEY } from "../../modules/lohn/buero.js";
import { monde, registreDitVert, journal, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "bueroRepository.eintragen";
const LIGNE = "src/modules/lohn/buero.js:249";
const AKTEUR = "VT2609 Lohn · Sabine Krug";

/** La matinée de bureau de m04, le 26.11 : 08:00-12:00. La porte ne prend
 *  AUCUNE clef d'appelant — il n'y a rien à lui donner pour qu'elle
 *  reconnaisse le second envoi. */
const SAISIE = { maId: "m04", datum: "2026-11-26", von: "08:00", bis: "12:00",
  notiz: "Büro · Lohnabrechnung vorbereiten", akteur: AKTEUR };

/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-buero-2026-11-26-m04-vormittag";

const lignes = async () => ((await sGet(BUERO_KEY, [])) || []).filter((e) => !e.geloescht);

describe(`LAUF 4 · D-IDEM ⑬ · ${PORTE} — une matinée saisie deux fois fait huit heures`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE NE DÉCLARE PLUS cette porte verte : il dit enfin ce que les clauses ci-dessous mesurent", () => {
    // 16.10.2026 · BUGS-947 · L15 — cette clause exigeait « gruen » sur les
    // deux contrôles, et c'était le constat lui-même : le registre déclarait
    // verte une porte dont ② et ③ mesurent qu'une matinée saisie deux fois
    // fait huit heures. L'écart s'est fermé du côté de l'INSTRUMENT, pas de la
    // porte : une garde d'existence n'est plus une garde de second clic, une
    // identité frappée à l'écriture n'est plus une idempotence. La porte, elle,
    // double toujours — ce que les clauses suivantes mesurent, inchangées.
    const r = registreDitVert(PORTE);
    // 17.10.2026 (train 4) — RETOURNÉE : l'instrument reconnaît désormais la
    // garde de contenu que ② et ⑦ mesurent depuis le 16.10 (gleicherInhalt =
    // ….find() puis retour de la pièce déjà écrite). La porte était déjà
    // idempotente sans clef ; le registre le dit enfin.
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
    // DOUBLE CLICK reste vert, et ce vert est FAUX : il cite le verrou de la
    // Freigabe de la paie (buero.js:222), qui rend la même chose aux deux
    // clics. On le NOMME au lieu de le taire — les trois règles essayées pour
    // l'écarter faisaient perdre des gardes réelles ailleurs (RAPPORT-L15).
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
  });

  it("② L'ID RENDU NE GARDE TOUJOURS RIEN — et c'est voulu : la clef est celle de l'ENVOI", async () => {
    // Cette porte n'a jamais eu de chemin « modification par id » : elle
    // frappe `id: rid()` à chaque appel. La correction ne lui en invente pas
    // un — elle lui donne la clef de l'ENVOI, qui est la seule chose que
    // l'émetteur peut nommer. Renvoyer l'`id` rendu ne dédoublonne donc pas,
    // et ce n'est pas le chemin qu'un double clic emprunte.
    const un = await bueroRepository.eintragen({ ...SAISIE });
    await bueroRepository.eintragen({ ...SAISIE, id: un.id });
    const l = await lignes();
    // 16.10.2026 (BUGS-947, L12) — RETOURNÉE : l'id rendu n'est toujours pas
    // une clef, mais la porte garde désormais les envois SANS clef par
    // l'égalité de contenu entière dans la minute. Le même contenu renvoyé,
    // id rendu ou pas, rend la ligne déjà écrite.
    expect(l.length, `${LIGNE} : le même contenu sans clef ne double plus`).toBe(1);
    expect(l[0].id).toBe(un.id);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE ligne de 4 heures", async () => {
    await deuxFois(bueroRepository.eintragen, { ...SAISIE, clientRequestId: RUF });
    const l = await lignes();
    expect(somme(l, "stunden"), `${PORTE} (${LIGNE}) : deux saisies de la matinée 08:00-12:00 de m04 font ${somme(l, "stunden")} heures sur ${l.length} ligne(s)`).toBe(4);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} ligne(s) de Bürotag pour une seule matinée`).toBe(1);
  });

  it("④ ET LA MESURE VA JUSQU'À LA PAIE : la matinée n'est payable qu'une fois", async () => {
    await deuxFois(bueroRepository.eintragen, { ...SAISIE, clientRequestId: RUF });
    const l = await lignes();
    for (const e of l) await bueroRepository.pruefen(e.id, AKTEUR);
    const controlees = (await lignes()).filter((e) => e.geprueft);
    // Une journée contrôlée est une journée payable. Deux lignes contrôlées
    // pour une matinée, c'est la matinée payée deux fois.
    expect(somme(controlees, "stunden"), `${PORTE} : ${somme(controlees, "stunden")} heures CONTRÔLÉES — donc payables — pour une matinée de 4 heures`).toBe(4);
  });

  it("⑤ ET LA TRACE NE DOUBLE PAS : un seul « buero_erfasst » pour une matinée", async () => {
    await deuxFois(bueroRepository.eintragen, { ...SAISIE, clientRequestId: RUF });
    const j = await journal("lohn", "buero_erfasst");
    expect(j.length, `${PORTE} : ${j.length} lignes « buero_erfasst » pour une seule matinée saisie`).toBe(1);
  });

  it("⑥ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux saisies DISTINCTES restent deux lignes", async () => {
    // Un homme peut faire deux créneaux de bureau le même jour. La forme (a)
    // ne refuse jamais rien : deux envois = deux clefs = deux lignes.
    // QCM W1D.1 (30.10.2026, Inhaber) : deux créneaux qui NE se chevauchent PAS
    // (recommandation K3-FIX-W1D, FRAGE 1) ; le même créneau est refusé.
    await bueroRepository.eintragen({ ...SAISIE, clientRequestId: `${RUF}-a` });
    await bueroRepository.eintragen({ ...SAISIE, von: "13:00", bis: "17:00", clientRequestId: `${RUF}-b` });
    const l = await lignes();
    expect(l.length, `${PORTE} : deux saisies distinctes doivent rester deux lignes`).toBe(2);
    expect(somme(l, "stunden"), `${PORTE} : ${somme(l, "stunden")} heures pour deux créneaux de 4 h`).toBe(8);
  });

  it("⑦ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // Les deux écrans émetteurs de cette porte : `BueroKalender.jsx` (libre) et
    // `BueroTab.jsx` (liste ANC, jeton attendu). Voir `TABLEAU/D-IDEM.md`.
    await deuxFois(bueroRepository.eintragen, SAISIE);
    const l = await lignes();
    // 16.10.2026 (BUGS-947, L12) — RETOURNÉE : l'avant ne subsiste plus. Sans
    // clef d'émetteur, deux saisies du même contenu dans la minute rendent la
    // même ligne (égalité de contenu entière, instants absolus, sans fuseau) ;
    // la clause ⑥ garde l'autre moitié : deux clefs restent deux lignes.
    expect(somme(l, "stunden"), `${PORTE} : sans clef d'émetteur, le même contenu ne double plus`).toBe(4);
  });
});
