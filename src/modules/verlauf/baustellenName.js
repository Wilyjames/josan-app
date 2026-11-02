// ============================================================
//  05.09.2026 (nuit) · S18 — KONF2 · LE NOM DE LA BAUSTELLE NAISSAIT SANS TRACE.
//
//  MESURE (confirmation KONF2 de S18, ROUGE `ecran_manquant:true`). Le
//  mesureur devait produire UNE ligne de Verlauf fraîche, encore corrigeable,
//  pour y jouer le double-clic sur « Korrektur eintragen ». Il a tenté quatre
//  constructions et s'est arrêté sur celle-ci, écrite mot pour mot dans son
//  rapport : « j'ai découvert que la seule création d'une Baustelle ne
//  journalise RIEN au Verlauf ». C'est exact, et ce n'est pas un défaut de
//  sonde — c'est un TROU DE PORTE.
//
//  CE QUI EXISTAIT, ET L'ASYMÉTRIE. Depuis S01 (ce matin), poser un Kasten
//  écrit `kasten_angelegt` — mais un Kasten naît VIDE : sa ligne de naissance
//  ne peut porter que la semaine et le rang, jamais le NOM, qui n'existe pas
//  encore. La SUPPRESSION d'une Baustelle écrit `baustelle_geloescht` avec son
//  nom ; DÉMÉNAGER son adresse écrit `baustellen_adresse_verschoben` avec
//  l'ancien et le nouveau nom. LA NOMMER — l'acte qui fait exister la
//  Baustelle sous le nom que toute la maison lira ensuite — n'écrivait RIEN,
//  et LA RENOMMER n'écrivait une ligne que dans le cas étroit où l'ancien nom
//  portait une adresse et le nouveau pas (`setTitle`, App.jsx : le
//  `logEreignis` y est dans le `if` du carnet d'adresses, pas dans le geste).
//  n158 « kein Akt ohne Spur » ne peut pas s'arrêter à cette porte-là : le nom
//  du chantier est la clé sous laquelle le carnet d'adresses, la Bestätigung,
//  l'Unterkunft, la Rentabilität et la paie retrouvent tout le reste.
//
//  CONSÉQUENCE MESURÉE, ET C'EST CELLE QUI A COÛTÉ LE ROUGE : `verlaufSuchen`
//  cherche dans grund, vorher/nachher, ref ET details. Un chantier nommé
//  « P-KETTE-… » n'apparaissait donc dans AUCUN de ces champs — la recherche
//  de l'écran ne pouvait pas le trouver, l'archive non plus, et la ligne
//  fraîche recherchée n'existait tout simplement pas. Le mesureur ne
//  cherchait pas mal : il n'y avait rien à trouver.
//
//  POURQUOI UN MODULE, ET PAS TROIS LIGNES DANS App.jsx. La leçon du passage
//  précédent sur ce même scénario : une promesse enfermée dans un composant de
//  10 000 lignes n'a pour preuve que « code lu » — et la confirmation KONF2 a
//  refusé, à juste titre, de compter « code lu » pour vert. La DÉCISION (quel
//  acte, quel avant, quel après) sort donc ici, où un banc la joue pour de
//  vrai ; l'écran ne garde que le branchement.
//
//  ET POURQUOI UN GARDIEN À DEUX TEMPS. Le champ du nom est un `StabilesFeld`
//  branché en `onChange` : il émet à CHAQUE FRAPPE. Journaliser dans
//  `setTitle` aurait écrit une ligne par caractère — vingt lignes pour un nom
//  de vingt lettres, et la fenêtre vive du journal (500) balayée par un seul
//  baptême. La trace se pose donc quand le nom SE POSE : mémoire au focus,
//  écriture au blur, une ligne par nom. Même famille que la garde des gestes
//  en vol de `repository.js` : la mémoire vit AVANT le geste, pas après.
// ============================================================

/** Bords mangés, jamais `null` — même contrat que `clean` (lib/format.js). */
const rein = (x) => String(x == null ? "" : x).trim();

/** Les trois codes que cette porte peut émettre. Tenus par le banc K-1676. */
export const BAUSTELLE_NAME_AKTIONEN = Object.freeze([
  "baustelle_benannt",
  "baustelle_umbenannt",
  "baustelle_name_entfernt",
]);

/** L'ACTE, ou rien.
 *
 *  Trois actes distincts, parce qu'un lecteur du journal ne doit pas avoir à
 *  déduire lequel a eu lieu en comparant deux colonnes :
 *   • `baustelle_benannt`        — le chantier reçoit son nom (avant : rien)
 *   • `baustelle_umbenannt`      — il change de nom (avant ET après)
 *   • `baustelle_name_entfernt`  — son nom est retiré (après : rien)
 *
 *  Rend `null` quand rien n'a bougé — un nom retapé à l'identique, ou une
 *  espace ajoutée puis reprise, N'EST PAS un acte et ne doit pas encombrer
 *  une fenêtre de journal bornée à 500 entrées.
 */
export function namensAkt(alt, neu) {
  const a = rein(alt);
  const n = rein(neu);
  if (a === n) return null;
  // Les trois codes sont écrits ici EN TOUTES LETTRES, et pas assemblés dans
  // un ternaire : le balayage du dépôt (K-1676, `__tests__/aktionen-balayage`)
  // récolte des LITTÉRAUX `aktion: "…"`. Un code fabriqué à l'exécution est un
  // code invisible au banc — donc un code sans libellé, rendu à l'écran par le
  // repli brut, hors tt(), pour les six langues. C'est le défaut K-1676 lui-même.
  if (!a) return { aktion: "baustelle_benannt", vorher: null, nachher: n };
  if (n) return { aktion: "baustelle_umbenannt", vorher: a, nachher: n };
  return { aktion: "baustelle_name_entfernt", vorher: a, nachher: null };
}

/** L'ENTRÉE COMPLÈTE, prête pour `logEreignis` — ou `null`.
 *
 *  `details.baustelle` porte le nom SOUS LEQUEL ON CHERCHERA : le nouveau
 *  quand il y en a un, l'ancien quand le nom vient d'être retiré. C'est ce
 *  champ que `verlaufSuchen` lit, et c'est lui qui rend la ligne trouvable
 *  par le nom du chantier — le trou exact du rapport de confirmation.
 *
 *  Le payload reste en allemand : le Verlauf est la mémoire de la maison
 *  (doctrine S02), pas un écran traduit. Le libellé, lui, passe par tt() à
 *  l'affichage (`aktionen.js`, K-1676).
 */
export function baustellenNamensEintrag({ alt, neu, woche, block } = {}) {
  const akt = namensAkt(alt, neu);
  if (!akt) return null;
  const w = rein(woche);
  const b = Number(block);
  return {
    domaene: "plan",
    aktion: akt.aktion,
    ref: w || null,
    vorher: akt.vorher,
    nachher: akt.nachher,
    details: {
      woche: w,
      block: Number.isFinite(b) ? b : null,
      baustelle: akt.nachher || akt.vorher,
    },
  };
}

/** LE GARDIEN À DEUX TEMPS — le geste réel, pas le geste rêvé.
 *
 *  `fokus(bi, wert)` retient le nom AVANT la frappe ; `blur(bi, wert, …)`
 *  rend l'entrée à écrire, ou `null`. Entre les deux, les frappes passent par
 *  `setTitle` et n'écrivent RIEN au journal.
 *
 *  Trois refus délibérés, et chacun a sa raison :
 *   ① un blur SANS focus mémorisé ne rend rien — un blur programmatique (ou
 *      un rendu qui repasse) n'est pas une main, et inventerait un baptême.
 *   ② un blur sur un AUTRE Kasten que celui du focus ne rend rien — la
 *      mémoire désigne une case, pas « la dernière ».
 *   ③ la mémoire est DÉPENSÉE au premier blur : un second blur d'affilée rend
 *      `null`. C'est la sœur exacte de la garde du double-clic (S18 ④) : la
 *      mémoire est posée AVANT, et le second passage se sait second.
 */
export function namensWaechter() {
  let merk = null;
  return {
    fokus(bi, wert) {
      merk = { bi, wert: rein(wert) };
    },
    blur(bi, wert, kontext) {
      const m = merk;
      merk = null;                       // ③ dépensée : un seul acte par focus
      if (!m || m.bi !== bi) return null; // ① et ②
      return baustellenNamensEintrag({ alt: m.wert, neu: wert, ...(kontext || {}) });
    },
    /** Pour le banc et pour un démontage d'écran : la mémoire se rend. */
    vergessen() { merk = null; },
  };
}
