// ============================================================
//  05.09.2026 · S33, bord (2) — « PANNE RÉSEAU EN PLEINE CASCADE : AU RETOUR,
//  LA CASCADE EST SOIT ENTIÈRE SOIT NULLE, JAMAIS À MOITIÉ ».
//
//  CE QUI EXISTAIT. Les grandes cascades de la maison — le retrait d'un homme
//  (`verwaltung/repository.js#mitarbeiterEntfernt`), la suppression d'un
//  chantier (`lib/baustelleCascade.js#baustelleSidecarsLoeschen`) — sont des
//  suites de BRANCHES best-effort et SÉQUENTIELLES : chacune écrit dans son
//  magasin, chacune enveloppée d'un `try/catch` pour qu'un module injoignable
//  ne fasse pas échouer le geste entier. C'est la bonne doctrine pour l'homme
//  qui clique. Ce n'en est pas une pour la DONNÉE : une coupure entre la
//  deuxième et la troisième branche laisse trois branches faites, deux non
//  faites, et PERSONNE ne le sait — ni l'écran, ni le disque, ni le prochain
//  démarrage. Le geste est perdu au milieu, et rien ne le rejouera jamais.
//
//  CE QUE CE FICHIER POSE, et rien de plus : un JOURNAL D'INTENTIONS.
//   ① AVANT la première branche, l'intention s'écrit : QUOI (l'art), QUI
//     (l'acteur et son droit), SUR QUOI (les cibles), et QUELLES BRANCHES.
//   ② Chaque branche marque SON achèvement, une par une.
//   ③ Une branche qui tombe RETIRE sa marque d'achèvement — un demi-succès
//     d'une tentative précédente ne doit pas passer pour un succès.
//   ④ Quand toutes les branches sont là, l'intention SE FERME.
//   ⑤ Au démarrage suivant, ou au retour du réseau, une reprise rejoue les
//     branches non achevées, UNE SEULE FOIS — l'idempotence tient à
//     l'IDENTIFIANT DE CASCADE, qui est DÉTERMINISTE (art + cibles) : deux
//     tentatives du même geste écrivent dans la MÊME entrée, jamais deux.
//
//  POURQUOI LE JOURNAL LUI-MÊME EST BEST-EFFORT, et pourquoi c'est SÛR : une
//  marque d'achèvement qui n'a pas pu s'écrire laisse la branche « non
//  achevée ». La reprise la rejouera donc — une fois de trop, jamais une fois
//  de moins. Le journal ne peut se tromper QUE du côté du travail refait, et
//  les branches d'une cascade sont écrites pour être rejouables. Un journal
//  qui ferait échouer une suppression parce qu'il n'a pas pu noter serait la
//  faute inverse, et bien pire.
//
//  CE QUE CE FICHIER NE FAIT PAS. Il ne rejoue rien tout seul : il ne connaît
//  aucune cascade. `kaskadenWiederaufnahme(art, laeufer)` reçoit le rejoueur
//  du module concerné — la règle de chaque cascade reste chez elle.
// ============================================================
import { sGet, sSet, sSeriell } from "./storage.js";
import { leseFehlerFuer } from "./leseFehler.js";   // l-revue-b (11.11.2026) : la lecture tombée, notée par sGet
import { clean, slug } from "./format.js";

export const KASKADE_JOURNAL_KEY = "state:kaskade_journal";

/** Combien d'intentions FERMÉES le journal garde derrière lui. Le journal est
 *  la liste de ce qui reste À FAIRE ; les fermées ne sont là que pour se
 *  relire après coup, et un journal qui grossit sans fin est un magasin qui
 *  finit par ne plus s'écrire. */
export const KASKADE_JOURNAL_ARCHIV = 20;

// ============================================================
//  24.09.2026 — « LA REPRISE REPARTAIT À CHAQUE OUVERTURE DE PAGE ».
//
//  CE QUI EST MESURÉ, en production, par lecture SQL du magasin partagé :
//  quatre intentions OUVERTES depuis les 13 et 17.09, cinq branches sur six
//  faites, la seule branche `tabellen` tombée — et REJOUÉES JUSQU'À 46 FOIS.
//  `state:baustelle_delete_audit` portait 109 lignes dont 99 de rejeu, soit
//  131 Ko pour un geste que personne n'avait reposé. Sur le staging, où les
//  cinq intentions sont pourtant CLOSES, l'audit portait 308 lignes de rejeu
//  (421 Ko). Le poste S1 de la garde de chargement constatait les deux clefs
//  sous des profils qui n'avaient rien supprimé.
//
//  LA CAUSE : une intention qu'une session NE PEUT PAS finir. La branche
//  `tabellen` ouvre un Löschlauf que le serveur refuse à tout rôle sans
//  `config.write` ; la branche retombe à chaque passage, l'intention reste
//  ouverte, et la reprise est armée au MONTAGE du bandeau
//  (`components/OfflineLeiste.jsx`) ainsi qu'à chaque retour du réseau.
//
//  CE QUI EST POSÉ, et rien de plus : un ABKLINGZEIT sur les REPRISES. La
//  PREMIÈRE reprise part tout de suite — c'est elle qui répare le cas
//  fondateur du S33 (coupure réseau, F5 en pleine cascade), et la loi
//  « entière ou nulle » n'est pas touchée. C'est la DEUXIÈME QUI N'A RIEN
//  FAIT AVANCER qui attend : ce qu'elle rejoue est idempotent, différer ne
//  perd rien, marteler abîme. On ne renonce JAMAIS : passé l'Abklingzeit,
//  elle repart d'elle-même, et rien n'est fermé de force.
//
//  ON COMPTE LES REPRISES STÉRILES, ET C'EST LE POINT DÉLICAT — deux pièges
//  ont été mesurés au banc avant d'écrire ces lignes :
//   ① PAS `versuche`. Ce compteur monte AUSSI quand un humain reclique
//     « Löschen » : s'en servir ici gèlerait six heures le filet qui existe
//     précisément pour la personne qui montre qu'elle y tient. Le compteur du
//     rejeu automatique est donc à part, et c'est LA REPRISE qui le tient.
//   ② PAS DANS `absichtSchreiben`. Les deux sorties les plus muettes de la
//     cascade — le refus de droit, et l'intention sans cible — jettent ou
//     rendent AVANT que le rejoueur n'écrive son intention : un compteur posé
//     là ne bougerait jamais et la borne ne mordrait pas. Il est donc marqué
//     ICI, par `kaskadenWiederaufnahme`, AVANT d'appeler le rejoueur : le seul
//     endroit qui voit tous les tours, quoi qu'il advienne ensuite.
//
//  ET UNE REPRISE QUI TRAVAILLE N'EST JAMAIS ESPACÉE : toute branche
//  NOUVELLEMENT marquée `erledigt` remet le compteur à zéro (voir
//  `zweigErledigt`). Une cascade porte six branches ; une reprise qui en
//  rattrape une par passage doit pouvoir aller au bout sans attendre.
//  La nuance qui fait tout : REMARQUER une branche déjà faite n'est pas un
//  progrès — sans elle, les cinq branches que la cascade refait à chaque tour
//  remettraient le compteur à zéro à chaque tour et rien ne s'espacerait.
//
//  CE QUE CE N'EST PAS : un moyen de faire taire la garde de chargement. Le
//  constat qui reste — au plus une reprise par fenêtre — est JUSTE et doit
//  rester visible : une suppression inachevée est un fait, pas un bruit.
// ============================================================
export const KASKADE_ABKLINGZEIT_MS = 6 * 60 * 60 * 1000;

/** Cette intention doit-elle être REJOUÉE MAINTENANT ? Décision PURE — ni
 *  horloge ni magasin, le banc la joue sans monde.
 *  Une horloge qui RECULE (les recettes posent `uhrSetzen` ; un poste peut
 *  être à l'heure d'hier) ne doit pas geler la reprise pour des semaines :
 *  une date postérieure à maintenant vaut « dû ». */
export function wiederaufnahmeFaellig(eintrag, jetzt = Date.now(),
  abklingzeit = KASKADE_ABKLINGZEIT_MS) {
  if (!eintrag || !eintrag.offen) return false;
  // Jamais encore rejouée automatiquement — ou revenue à zéro parce qu'une
  // branche est réellement tombée du bon côté : elle part tout de suite.
  if (!((+eintrag.wiederaufnahmen || 0) > 0)) return true;
  const t = Date.parse(eintrag.letzteWiederaufnahmeAm || "");
  if (!Number.isFinite(t)) return true;   // sans date lisible, on reprend
  if (t > jetzt) return true;             // horloge reculée : on ne gèle pas
  return (jetzt - t) >= abklingzeit;
}

/** L'identifiant d'une cascade est DÉTERMINISTE : le même geste sur les mêmes
 *  cibles rend le même identifiant, à la reprise comme au premier essai.
 *  C'est toute l'idempotence — deux tentatives ne peuvent pas fabriquer deux
 *  intentions, donc la reprise ne peut pas rejouer deux fois.
 *
 *  La cible passe par `slug()` — la normalisation de la maison (minuscules,
 *  diacritiques retirés). C'est la MÊME règle, appliquée deux fois, qui rend
 *  le même résultat : un nom brut (« Köln Hbf ») et sa forme déjà normalisée
 *  par la cascade (« koln hbf ») donnent tous deux `koln-hbf`. Sans cela, un
 *  seul geste ouvrirait DEUX intentions et la reprise en oublierait une. */
export function kaskadeId(art, ziele = []) {
  const teile = [...new Set((Array.isArray(ziele) ? ziele : [ziele])
    .map(slug).filter(Boolean))].sort();
  return `${clean(art) || "kaskade"}:${teile.join("+") || "alles"}`;
}

const journalListe = async () => {
  const roh = await sGet(KASKADE_JOURNAL_KEY, []);
  return Array.isArray(roh) ? roh : [];
};

/** Une écriture du journal, sérialisée sur SA clef — deux branches qui
 *  marquent leur achèvement en même temps ne s'effacent pas l'une l'autre.
 *  `wandeln(alt)` rend `[liste, resultat]` ; rendre `null` en liste n'écrit
 *  rien. */
async function journalSchreiben(wandeln) {
  return sSeriell(KASKADE_JOURNAL_KEY, async () => {
    const alt = await journalListe();
    // l-revue-b (11.11.2026) : une lecture TOMBÉE (hors ligne, 503) rend le repli
    // `[]` sans lever ; l'écriture qui suivait remplaçait le journal du serveur
    // et effaçait les intentions ouvertes. On ne réécrit pas ce qu'on n'a pas lu
    // (les appelants de la cascade attrapent : `journalGefuehrt = false`).
    if (leseFehlerFuer(KASKADE_JOURNAL_KEY)) throw new Error("Kaskaden-Journal gerade nicht lesbar — nichts geschrieben");
    const [neu, ergebnis] = wandeln(alt);
    if (neu) await sSet(KASKADE_JOURNAL_KEY, neu);
    return ergebnis;
  });
}

/** Range la liste : les ouvertes d'abord (elles sont le sujet), puis les
 *  KASKADE_JOURNAL_ARCHIV dernières fermées. */
const beschneiden = (liste) => {
  const offen = liste.filter((e) => e && (e.offen || e.sperrt));   // 23.12 : `sperrt` garde la borne contre un second décalage (absichtBeilegen, fin du fichier)
  // S066-4 — « LES VINGT DERNIERES » SE COMPTAIT PAR POSITION, PAS PAR DATE.
  // `absichtSchliessen` remplace l'entree EN PLACE (l.275) : une intention
  // ouverte depuis longtemps, puis fermee, reste a sa vieille place et tombe
  // du bord au premier rangement — pendant que vingt fermetures plus anciennes
  // restent. L'archive se range donc par instant de FERMETURE ; ce qui n'en a
  // pas garde l'ordre d'arrivee, derriere.
  const zu = liste.filter((e) => e && !e.offen && !e.sperrt)
    .map((e, i) => [e, i])
    .sort((a, b) => {
      const ta = Date.parse((a[0] && a[0].beendetAm) || "") , tb = Date.parse((b[0] && b[0].beendetAm) || "");
      const va = Number.isFinite(ta), vb = Number.isFinite(tb);
      if (va && vb) return ta - tb || nachAnlage(a, b);   // K1-UMZUG-U3 Delta 2 : Gleichstand nach begonnenAm statt Position, nur EIN (Dateiende)
      if (va !== vb) return va ? 1 : -1;   // sans date : plus vieux que tout ce qui est date
      return nachAnlage(a, b);
    })
    .map(([e]) => e);
  return [...offen, ...zu.slice(-KASKADE_JOURNAL_ARCHIV)];
};

/** ① L'INTENTION, écrite AVANT la première branche.
 *  Une intention ouverte portant le même identifiant n'est jamais doublée :
 *  la seconde tentative REJOINT la première (`versuche` +1) et garde ses
 *  marques d'achèvement — les branches déjà faites le restent tant qu'aucune
 *  ne se déclare tombée. */
export async function absichtSchreiben({ id = null, art = null, wer = null, drole = null,
  grund = null, ziele = [], zweige = [], details = null, planAbdruck = null } = {}) {
  const kid = clean(id) || kaskadeId(art, ziele);
  const zw = [...new Set((Array.isArray(zweige) ? zweige : []).map(clean).filter(Boolean))];
  const zl = [...new Set((Array.isArray(ziele) ? ziele : [ziele]).map(clean).filter(Boolean))];
  const jetzt = new Date().toISOString();
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    const eintrag = vorhanden
      ? { ...vorhanden,
        zweige: [...new Set([...(vorhanden.zweige || []), ...zw])],
        ziele: [...new Set([...(vorhanden.ziele || []), ...zl])],
        wer: wer ?? vorhanden.wer, drole: drole ?? vorhanden.drole,
        grund: grund ?? vorhanden.grund,
        // HOTFIX 06.11.2026 : un nouveau geste humain pose l'empreinte de SON plan ;
        //  une reprise (`null`) garde celle qui est là (lib/baustelleCascade.js).
        planAbdruck: planAbdruck ?? vorhanden.planAbdruck ?? null,
        versuche: (vorhanden.versuche || 1) + 1, letzterVersuchAm: jetzt }
      : { id: kid, art: clean(art) || null, wer: wer ?? null, drole: drole ?? null,
        grund: grund ?? null, ziele: zl, zweige: zw, erledigt: {}, fehler: {},
        offen: true, versuche: 1, begonnenAm: jetzt, letzterVersuchAm: jetzt,
        // 24.09.2026 — LE REJEU AUTOMATIQUE SE COMPTE À PART DE L'ESSAI
        // HUMAIN, et le champ est DÉCLARÉ dès la naissance : un `undefined`
        // se lirait « on ne sait pas » là où la vérité est « aucun rejeu ».
        // Ni cette porte ni un second clic ne le touchent ensuite — seule la
        // reprise le monte (`wiederaufnahmeVermerken`) et seule une branche
        // nouvellement faite le remet à zéro (`zweigErledigt`).
        wiederaufnahmen: 0, letzteWiederaufnahmeAm: null,
        details: details ?? null,
        // HOTFIX 06.11.2026 (incident staging) — UN CHAMP AJOUTÉ, rien de retiré :
        //  l'empreinte du plan à l'ouverture. La reprise explicite refuse un plan
        //  recalculé qui ne la porte plus, et une entrée qui n'en a pas.
        planAbdruck: planAbdruck ?? null };
    return [beschneiden([...archivEindeutig(alt.filter((e) => !(e && e.id === kid && e.offen)), kid), eintrag]), eintrag];
  });
}

/** Hotfix 02.11.2026 (Inhaber : « corrige tous les écarts », ZEILE kaskade_journal) —
 *  EINE ID, EINE ABSICHT. Öffnet sich eine Absicht neu, deren id schon GESCHLOSSEN
 *  im Archiv steht (« baustelle_geloescht:alles », Prod : 7 Mal), trägt die
 *  geschlossene fortan `id@beendetAm` (sonst begonnenAm) : nichts geht verloren,
 *  die Zeile je id (KERN) trägt jede, und `kaskadeLesen(id)` findet die laufende,
 *  nicht die älteste. Deterministisch (aus den Zeitstempeln) : zwei Geräte
 *  benennen gleich. Offene werden nie umbenannt. */
export function archivEindeutig(liste, kid = null) {
  const zaehler = new Map();
  for (const e of liste) if (e && e.id) zaehler.set(e.id, (zaehler.get(e.id) || 0) + 1);
  const vergeben = new Set(liste.filter((e) => e && e.id).map((e) => e.id));
  return liste.map((e) => {
    if (!e || !e.id || e.offen || String(e.id).includes("@")) return e;
    if (!(e.id === kid || zaehler.get(e.id) > 1)) return e;
    const basis = `${e.id}@${e.beendetAm || e.begonnenAm || "ohne-zeit"}`;
    let neu = basis, n = 2;
    while (vergeben.has(neu)) neu = `${basis}#${n++}`;
    vergeben.add(neu);
    zaehler.set(e.id, zaehler.get(e.id) - 1);
    return { ...e, id: neu, archivVon: e.id };
  });
}

/** ② Une branche est là. */
export async function zweigErledigt(id, zweig, ergebnis = null) {
  const kid = clean(id), z = clean(zweig);
  if (!kid || !z) return null;
  const jetzt = new Date().toISOString();
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    if (!vorhanden) return [null, null];
    const fehler = { ...(vorhanden.fehler || {}) }; delete fehler[z];
    // 24.09.2026 — UNE BRANCHE QUI ARRIVE REND SON BUDGET À LA REPRISE, ET
    // SEULEMENT SI ELLE ARRIVE VRAIMENT. L'Abklingzeit compte les tours
    // STÉRILES : six branches rattrapées une par une ne doivent pas être
    // espacées de six heures chacune. Mais la cascade REFAIT toutes ses
    // branches à chaque tour et remarque celles qui étaient déjà là : mesuré
    // en production, cinq branches sur six sont remarquées à chaque rejeu.
    // Prendre cela pour un progrès remettrait le compteur à zéro à chaque
    // tour et l'Abklingzeit ne mordrait JAMAIS. Le progrès, c'est une branche
    // qui était OUVERTE avant cette marque-ci.
    const warOffen = !((vorhanden.erledigt || {})[z]);
    const eintrag = { ...vorhanden,
      zweige: vorhanden.zweige && vorhanden.zweige.includes(z)
        ? vorhanden.zweige : [...(vorhanden.zweige || []), z],
      erledigt: { ...(vorhanden.erledigt || {}), [z]: { am: jetzt, ergebnis } },
      wiederaufnahmen: warOffen ? 0 : (+vorhanden.wiederaufnahmen || 0),
      fehler };
    return [alt.map((e) => (e === vorhanden ? eintrag : e)), eintrag];
  });
}

/** ③ Une branche est tombée. Elle PERD sa marque d'achèvement — sinon un
 *  succès d'une tentative précédente couvrirait l'échec de celle-ci, et la
 *  reprise passerait devant sans rien faire. */
// HOTFIX 06.11.2026 (relecture, 1 bis) — `angaben` : un champ AJOUTÉ à la marque
//  de chute, rien de retiré. La branche `chat` y dit qu'elle a DÉJÀ déplacé ses
//  fils pour tel plan (`{ verschoben, planAbdruck }`) quand la cascade s'arrête
//  avant son lot : le geste suivant ne les déplace pas une seconde fois
//  (lib/baustelleCascade.js, `chatMarke`).
export async function zweigGescheitert(id, zweig, fehler = null, angaben = null) {
  const kid = clean(id), z = clean(zweig);
  if (!kid || !z) return null;
  const jetzt = new Date().toISOString();
  const grund = clean(fehler && fehler.message ? fehler.message : fehler) || "unbekannt";
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    if (!vorhanden) return [null, null];
    const erledigt = { ...(vorhanden.erledigt || {}) }; delete erledigt[z];
    const eintrag = { ...vorhanden,
      zweige: vorhanden.zweige && vorhanden.zweige.includes(z)
        ? vorhanden.zweige : [...(vorhanden.zweige || []), z],
      erledigt,
      fehler: { ...(vorhanden.fehler || {}), [z]: { am: jetzt, grund, ...(angaben ? { angaben } : {}) } } };
    return [alt.map((e) => (e === vorhanden ? eintrag : e)), eintrag];
  });
}

/** Les branches qu'il reste à faire, dans l'ordre déclaré. */
export function offeneZweige(eintrag) {
  const zw = (eintrag && eintrag.zweige) || [];
  const fertig = (eintrag && eintrag.erledigt) || {};
  return zw.filter((z) => !fertig[z]);
}

/** Toutes les branches déclarées sont-elles là ? Une intention SANS branche
 *  déclarée n'est jamais « entière » : on ne ferme pas ce qu'on n'a pas su
 *  décrire. */
export function alleZweigeDa(eintrag) {
  const zw = (eintrag && eintrag.zweige) || [];
  return zw.length > 0 && offeneZweige(eintrag).length === 0;
}

/** ④ L'intention se ferme — et seulement si toutes ses branches sont là.
 *  `erzwingen` n'existe pas : une cascade partielle qu'on fermerait de force
 *  serait exactement le mensonge que ce fichier répare. */
export async function absichtSchliessen(id) {
  const kid = clean(id);
  if (!kid) return null;
  const jetzt = new Date().toISOString();
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    if (!vorhanden) return [null, null];
    if (!alleZweigeDa(vorhanden)) return [null, { ...vorhanden, geschlossen: false }];
    const eintrag = { ...vorhanden, offen: false, beendetAm: jetzt };
    return [beschneiden(alt.map((e) => (e === vorhanden ? eintrag : e))), { ...eintrag, geschlossen: true }];
  });
}

/** Ce qui reste à faire. `art` filtre par famille de cascade. */
export async function offeneKaskaden(art = null) {
  const a = clean(art);
  return (await journalListe()).filter((e) => e && e.offen && (!a || e.art === a));
}

/** L'entrée d'un identifiant — ouverte ou fermée (lecture, pour les bancs et
 *  les écrans de diagnostic). */
export async function kaskadeLesen(id) {
  const kid = clean(id);
  return (await journalListe()).find((e) => e && e.id === kid) || null;
}

// ------------------------------------------------------------
//  ⑤ LA REPRISE.
//
//  Une reprise EN VOL est partagée, jamais doublée : deux appels simultanés
//  (l'écran qui remonte et le retour du réseau, dans la même seconde)
//  attendent la MÊME promesse. Séquentiellement, la garde est ailleurs et
//  elle est plus forte : la première reprise FERME l'intention, la seconde ne
//  trouve donc plus rien d'ouvert — « double reprise sans aucun effet double »
//  ne tient pas à un verrou, il tient au journal lui-même.
//
//  La carte est locale à l'onglet, et c'est assumé : elle n'est là que pour
//  la course d'une même page. Deux onglets qui reprendraient ensemble ne
//  peuvent produire que du travail refait — jamais du travail perdu — parce
//  que les branches d'une cascade sont rejouables.
// ------------------------------------------------------------
const inFlug = new Map();
// R3.4 · 27.10.2026 — LA BORNE TIENT AUSSI QUAND LE JOURNAL REFUSE SA MARQUE.
// Mesuré au rundgang lesend de Prod 3.3 (écritures bloquées) : master/chefin
// rejouaient la cascade ouverte à PRESQUE CHAQUE VUE (l'acteur se repose à
// chaque relecture des dispoprofiles/Stammdaten, `aufAkteur` relance), parce
// que `wiederaufnahmeVermerken` tombait et que l'Abklingzeit ne se lit QUE
// dans le journal — et un PATCH coupé ne lève même pas (la file le garde).
// La page se souvient donc de l'état du journal qu'elle a vu AVANT son tour :
// si le journal relu est le même (la marque n'a pas pris), l'intention dort
// ici jusqu'à l'Abklingzeit. Si le journal a bougé (marque posée, remise à
// zéro par un nouveau geste, autre poste), c'est lui qui décide, comme avant.
const zuletztHier = new Map();
// R3.4 · 27.10.2026 (Prod, Baustelle « ( FSG ) Karlsruhe ») — UNE CASCADE QUE
// LE GESTE EST EN TRAIN DE JOUER N'EST PAS UNE CASCADE INTERROMPUE. La cascade
// fermée à 20:15:05 était « reprise » à 20:15:06 : la reprise avait lu le
// journal pendant le geste (l'intention était encore ouverte), relancée par
// `aufAkteur` quand le geste réécrivait les dispoprofiles. Le geste se déclare
// donc ici (`kaskadeLaeuftHier`), et la reprise relit l'intention juste avant
// de rejouer : fermée, elle ne repart jamais.
const hierLaufend = new Map();
const HIER_LAUFEND_MAX_MS = 15 * 60 * 1000;   // un geste tombé sans se fermer ne bloque pas la page pour toujours
export function kaskadeLaeuftHier(id, an = true, jetzt = Date.now()) {
  const kid = clean(id);
  if (!kid) return;
  // Un geste neuf ouvre une intention neuve : le sommeil de la reprise d'avant ne la couvre pas.
  if (an) { hierLaufend.set(kid, jetzt); zuletztHier.delete(kid); } else hierLaufend.delete(kid);
}
const journalStand = (e) => [+e.wiederaufnahmen || 0, e.letzteWiederaufnahmeAm || "", e.versuche || 0,
  JSON.stringify([e.zweige || null, Object.keys(e.erledigt || {}).sort()])].join("|");

/** 24.09.2026 — LE TOUR SE COMPTE ICI, et il se compte AVANT le rejoueur.
 *  Ce que le rejoueur fait, ou ne fait pas, ne peut plus décider de la borne :
 *  les deux sorties les plus muettes de la cascade de suppression — le refus
 *  de droit, et l'intention dont la cible a disparu — rendent AVANT d'écrire
 *  quoi que ce soit au journal, et c'est justement dans ces deux cas que la
 *  reprise repartait à chaque chargement, pour toujours.
 *  Best-effort : un journal qui refuse cette marque ne doit pas empêcher la
 *  reprise, mais il le DIT — parce qu'alors la borne ne tient plus. */
export async function wiederaufnahmeVermerken(id) {
  const kid = clean(id);
  if (!kid) return null;
  const jetzt = new Date().toISOString();
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    if (!vorhanden) return [null, null];
    const eintrag = { ...vorhanden,
      wiederaufnahmen: (+vorhanden.wiederaufnahmen || 0) + 1,
      letzteWiederaufnahmeAm: jetzt };
    return [alt.map((e) => (e === vorhanden ? eintrag : e)), eintrag];
  });
}

/** Rejoue les cascades restées ouvertes.
 *  `laeufer(eintrag, offeneZweige)` porte la règle du module ; il DOIT
 *  refermer l'intention (par ses propres marques de branches) — ce fichier ne
 *  ferme jamais à sa place, pour qu'un rejoueur à moitié réussi laisse
 *  l'intention ouverte au tour suivant.
 *  `jetzt` / `abklingzeit` ne sont là que pour le banc et pour un appelant qui
 *  veut forcer sa main : l'appelant normal ne les passe pas. */
export async function kaskadenWiederaufnahme(art = null, laeufer = null,
  { jetzt = Date.now(), abklingzeit = KASKADE_ABKLINGZEIT_MS } = {}) {
  if (typeof laeufer !== "function") return [];
  const offen = await offeneKaskaden(art);
  const raus = [];
  for (const eintrag of offen) {
    // L'ORDRE DES DEUX GARDES COMPTE. Une reprise EN VOL a déjà passé la
    // borne et porte déjà sa marque : si l'Abklingzeit se lisait d'abord, le
    // second appel simultané (l'écran qui remonte et le réseau qui revient
    // dans la même seconde) se verrait refuser au lieu de partager la même
    // promesse, et « double reprise sans effet double » ne tiendrait plus.
    if (inFlug.has(eintrag.id)) { raus.push(await inFlug.get(eintrag.id)); continue; }
    // Un sommeil se DIT, avec son motif : l'appelant compte ce qui a rejoué,
    // jamais ce qui attend (voir `OfflineLeiste`). Un refus muet est un
    // mensonge, même quand il ne dure que six heures. L'intention, elle,
    // reste OUVERTE : rien n'est fermé de force, rien n'est abandonné.
    const geste = hierLaufend.get(eintrag.id);
    if (geste != null && geste <= jetzt && jetzt - geste < HIER_LAUFEND_MAX_MS) {
      raus.push({ id: eintrag.id, art: eintrag.art || null, ziele: eintrag.ziele || [],
        wiederaufgenommen: false, ergebnis: null, offen: true, fehler: null, laeuftHier: true });
      continue;
    }
    const hier = zuletztHier.get(eintrag.id);
    const hierSchlaeft = !!hier && hier.stand === journalStand(eintrag) && hier.am <= jetzt && (jetzt - hier.am) < abklingzeit;
    if (hierSchlaeft || !wiederaufnahmeFaellig(eintrag, jetzt, abklingzeit)) {
      raus.push({ id: eintrag.id, art: eintrag.art || null, ziele: eintrag.ziele || [],
        wiederaufgenommen: false, ergebnis: null, offen: true, fehler: null,
        abklingend: true, versuche: eintrag.versuche || 1,
        wiederaufnahmen: +eintrag.wiederaufnahmen || 0,
        letzteWiederaufnahmeAm: eintrag.letzteWiederaufnahmeAm || null });
      continue;
    }
    zuletztHier.set(eintrag.id, { am: jetzt, stand: journalStand(eintrag) });
    const lauf = (async () => {
      // La marque est prise DANS la promesse partagée, et avant la moindre
      // ligne du rejoueur : deux appels simultanés attendent cette promesse-là
      // (`inFlug`) au lieu de compter deux tours pour une seule reprise.
      // Fermée entre la lecture de la liste et maintenant (le geste a fini) : rien à reprendre.
      const frisch = await kaskadeLesen(eintrag.id).catch(() => eintrag);
      if (!frisch || !frisch.offen)
        return { id: eintrag.id, art: eintrag.art || null, ziele: eintrag.ziele || [],
          wiederaufgenommen: false, ergebnis: null, offen: false, fehler: null, geschlossen: true };
      try { await wiederaufnahmeVermerken(eintrag.id); }
      catch (e) { console.warn("[kaskade] Wiederaufnahme nicht vermerkt — die Abklingzeit greift nur in dieser Seite:", e); }
      try {
        const ergebnis = await laeufer(eintrag, offeneZweige(eintrag));
        const nachher = await kaskadeLesen(eintrag.id);
        return { id: eintrag.id, art: eintrag.art || null, ziele: eintrag.ziele || [],
          wiederaufgenommen: true, ergebnis,
          offen: !!(nachher && nachher.offen), fehler: null };
      } catch (e) {
        return { id: eintrag.id, art: eintrag.art || null, ziele: eintrag.ziele || [],
          wiederaufgenommen: true, ergebnis: null, offen: true,
          fehler: clean(e && e.message) || "unbekannt" };
      }
    })();
    inFlug.set(eintrag.id, lauf);
    try { raus.push(await lauf); } finally { inFlug.delete(eintrag.id); }
  }
  return raus;
}

// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201) — DOMÄNE
//  kaskade_journal AM KERN (K1-UMZUG-U1, lib/schreibZeile.js, #43 6542012254).
//  Bei read_from["schreib_zeile.kaskade_journal"] = "ein" (Standard AUS)
//  schreibt `journalSchreiben` (und jeder andere sSet dieses Schlüssels) nur
//  die geänderten Absichten an kv_zeilen_setzen (eine Zeile je id), nicht mehr
//  die ganze Liste ; der Server zieht die KV-Kopie nach. Zwei Kaskaden auf
//  zwei Geräten kollidieren nicht mehr ; dieselbe Absicht : Kollision, nichts
//  überschrieben. Doppelte id in der Liste : heutiger Weg (nicht je Zeile).
//  Migration 20261031163320. Ajouté EN FIN DE FICHIER.
// ============================================================
import { u3ZeilenAnmelden } from "./umzugU3Zeilen.js";
try { u3ZeilenAnmelden({ domaene: "kaskade_journal", re: /^state:kaskade_journal$/, teile: [{ teil: "", pfad: null, form: "liste" }] }); }
catch (e) { console.warn("[umzug-u3] kaskade_journal nicht an der Zeilen-Tür angemeldet — der heutige Weg gilt", e); }   // Bänke mit gestelltem storage.js : ohne Tür = heutiger Weg

// K1-UMZUG-U3 Delta 2 (Deploy-Urteil U3 @ 7a9136ea3, niedrig) — mit EIN ist
// die Reihenfolge der Liste die der Zeilen (KERN), nicht mehr die Ankunft auf
// einem Gerät : der Gleichstand im Archiv (`beschneiden`) entscheidet dann nach
// begonnenAm (Anlage), erst danach nach Position. AUS : Position, wie heute.
import { zeileSchreibenAn as kaskadeZeileAn } from "./schreibZeile.js";
function nachAnlage(a, b) {
  const an = (() => { try { return kaskadeZeileAn("kaskade_journal"); } catch { return false; } })();
  if (an) {
    const ta = Date.parse((a[0] && a[0].begonnenAm) || ""), tb = Date.parse((b[0] && b[0].begonnenAm) || "");
    if (Number.isFinite(ta) && Number.isFinite(tb) && ta !== tb) return ta - tb;
  }
  return a[1] - b[1];
}
export const _beschneidenFuerBank = (liste) => beschneiden(liste);

// ============================================================
//  23.12.2026 — UNE INTENTION SE BEILEGT PAR UN CONSTAT, JAMAIS PAR FORCE.
//  `absichtSchliessen` ne ferme que si toutes les branches sont faites : une
//  suppression interrompue dont il ne reste RIEN à faire (la Baustelle est
//  partie, ou elle est restée entière) gardait donc son avis pour toujours.
//  Ici elle se ferme en DISANT son issue : `ausgang` (l'un des trois),
//  `beendetWeil`, `beendetVon`. Les branches gardent leurs marques telles
//  quelles : rien n'est déclaré fait qui ne l'est pas, rien n'est effacé.
//  · `stand` : l'entrée telle qu'elle a été jugée. Si le journal a bougé
//    entre-temps (un geste vient de repartir), rien ne se ferme.
//  · `sperrt` : la Baustelle reste au plan alors que des Chats ou des
//    Positionen sont déjà décalés. L'entrée fermée continue de retenir une
//    seconde suppression (incident du 06.11.) et ne tombe pas de l'archive.
// ============================================================
export const KASKADE_AUSGAENGE = Object.freeze(["erledigt", "bleibt", "behalten"]);
/** L'empreinte d'une entrée jugée. */
export const kaskadeEintragStand = (e) => JSON.stringify([e && e.id, !!(e && e.offen), (e && e.versuche) || 0, (e && e.letzterVersuchAm) || null,
  +(e && e.wiederaufnahmen) || 0, (e && e.zweige) || [], (e && e.erledigt) || {}, (e && e.fehler) || {}]);
export async function absichtBeilegen(id, { ausgang = null, weil = null, wer = null, stand = null, sperrt = false } = {}) {
  const kid = clean(id);
  if (!kid || !KASKADE_AUSGAENGE.includes(ausgang) || !clean(weil) || !stand) return null;
  const jetzt = new Date().toISOString();
  return journalSchreiben((alt) => {
    const vorhanden = alt.find((e) => e && e.id === kid && e.offen) || null;
    if (!vorhanden || kaskadeEintragStand(vorhanden) !== stand) return [null, null];
    const eintrag = { ...vorhanden, offen: false, beendetAm: jetzt, ausgang, beendetWeil: clean(weil), beendetVon: clean(wer) || null, ...(sperrt ? { sperrt: true } : {}) };
    return [beschneiden(alt.map((e) => (e === vorhanden ? eintrag : e))), eintrag];
  });
}
/** Les fermées qui retiennent encore (`sperrt`), sous leur id d'origine. */
export async function sperrendeAbsichten(art = null) {
  const a = clean(art);
  return (await journalListe()).filter((e) => e && !e.offen && e.sperrt && (!a || e.art === a)).map((e) => ({ ...e, id: e.archivVon || e.id }));
}
/** Un geste de cette page joue-t-il cette cascade en ce moment ? */
export const kaskadeLaeuftGerade = (id, jetzt = Date.now()) => { const t = hierLaufend.get(clean(id)); return t != null && t <= jetzt && jetzt - t < HIER_LAUFEND_MAX_MS; };
