// ============================================================
//  05.09.2026 · S18 — LA RICHTIGSTELLUNG, PORTE DE MODULE.
//
//  MESURÉ À L'ÉCRAN (S18, lauf 2026-09-05) : le formulaire de Richtigstellung
//  s'ouvre bien sur une ligne réelle du Verlauf global, et AUCUN bouton de
//  suppression n'existe nulle part sur cet écran, pas même sous
//  master/Administrator. Cette moitié-là du scénario est verte, et elle est
//  verte parce qu'il n'y a rien à supprimer : **ce fichier n'ouvre aucune
//  porte d'effacement, et c'est délibéré.** Le journal est append-only ; une
//  correction est une entrée de PLUS.
//
//  CE QUI MANQUAIT, et que trois cellules du tableau d'impact réclamaient :
//
//   ① « ligne de correction AVANT / APRÈS ». L'écran n'avait qu'un champ,
//      « Was war falsch? » — le motif. Il n'existait AUCUN endroit où dire
//      ce qui est JUSTE, et `korrigieren` écrivait donc `nachher: null` :
//      la ligne de correction affichait « … → — » pour toujours. Le scénario
//      demande mot pour mot « avant: akteur=Kevin Braun / après: akteur=
//      Nadine Roth ». `korrekturEintrag` (konsequenzen.js) portait déjà le
//      paramètre `aenderung` — quatrième forme du défaut maison : la donnée
//      était prévue, personne ne la remplissait.
//
//   ② « deux cloches — einsatzleiter (la personne dont on corrige le nom)
//      et master ». Il n'y en avait ZÉRO. Corriger le nom de quelqu'un dans
//      le journal sans le lui dire, c'est la signature d'échec nommée par le
//      scénario : « Nadine non prévenue qu'on a corrigé son nom ».
//
//   ③ « double clic sur Richtigstellung speichern → UNE seule ligne ».
//      `korrigieren` était un `onClick` async sans garde : deux clics =
//      deux entrées. La garde vit ICI et pas seulement sur le bouton — un
//      bouton grisé n'est pas un refus, c'est une politesse.
//
//  CE QUE CETTE PORTE NE FAIT PAS, et c'est la preuve du scénario : elle
//  n'écrit QUE dans le journal. Pas un euro (Lohn-Monat inchangé au centime),
//  pas un Nachweis, pas une serrure de mois (« une Richtigstellung n'ouvre
//  pas un mois »), pas une statistique. Un mois clos ne bloque donc PAS une
//  correction de journal, et une correction de journal ne rouvre PAS un mois :
//  les deux serrures ne se touchent pas. Le banc
//  `agenten-szenario-s18-richtigstellung-porte.test.js` le tient par un
//  relevé de TOUTES les clés de stockage avant/après.
// ============================================================
import { logEreignis, verlaufListeGezielt, verlaufAkteur } from "../../lib/verlauf.js";
import { korrekturEintrag, istKorrektur } from "../../lib/konsequenzen.js";
import { notificationsRepository } from "../notifications/repository.js";
import { istAdmin, ansichtenVon, darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { GEHALT_AKTIONEN, betragVerdeckt, STUNDENSATZ_AKTIONEN, lohnsatzMaskeAn } from "./lohnMaske.js"; import { aktionLabel } from "./aktionen.js";

const clean = (s) => String(s == null ? "" : s).trim();

/** Le préfixe d'identité des cloches — une correction = une cloche par
 *  boîte, réémise à l'identique si le geste se répète. */
export const RICHTIGSTELLUNG_PRAEFIX = "verlauf-richtiggestellt:";

/** §12.3 — CORRIGER N'EST PAS SUPPRIMER. Le droit de correction suit le
 *  droit de LIRE LE JOURNAL GLOBAL (master / chefin / teamleiter, la vue
 *  `verlauf` de DISPO_ALLOW) : qui ne voit qu'un journal de domaine ne
 *  corrige pas. Le droit de SUPPRESSION, lui, n'existe pour personne — il
 *  n'y a aucune fonction à qui le demander dans ce fichier. */
export function darfRichtigstellen(drole) {
  const d = clean(drole);
  if (!d) return false;
  return istAdmin(d) || (ansichtenVon(d) || []).includes("verlauf");
}

/** LE « AVANT » D'UNE CORRECTION, lisible.
 *
 *  Ce qu'on corrige, c'est ce que la ligne AFFIRMAIT. Une entrée de journal
 *  affirme, dans cet ordre de force : son `nachher` (l'état qu'elle a posé),
 *  sinon son `vorher`, sinon la personne qu'elle nomme, sinon son action.
 *  Rendu en texte — un objet ne devient jamais « [object Object] » (n°128).
 */
export function korrigierterWert(original) {
  const o = original || {};
  const txt = (v) => {
    if (v == null) return "";
    if (typeof v === "object") return clean(v.name || v.email || v.akteur || v.id || "");
    return clean(v);
  };
  return txt(o.nachher) || txt(o.vorher) || txt(o.akteur) || clean(o.aktion) || "";
}

/** Les boîtes à prévenir : celle du RÔLE de la ligne corrigée (la personne
 *  dont on touche l'écriture) et celle de l'Administrator, toujours. Jamais
 *  deux fois la même boîte. */
export function glockenZiele(original) {
  const r = clean(original && original.rolle);
  const boxen = [];
  // La boîte doit EXISTER dans la matrice, sinon la cloche part « livrée à
  // personne » (pruefeEmpfaenger, audit 24.07) : `ansichtenVon` ne rend une
  // liste non vide que pour un vrai profil.
  if (r && r !== "master" && (ansichtenVon(r) || []).length) boxen.push(r);
  boxen.push("master");
  return [...new Set(boxen)];
}

/** L8 (nuit 30.11, C49/C53 — cohérence cloche ↔ panneau) : la cible de la cloche
 *  « Verlauf-Eintrag richtiggestellt » pour la boîte qui la reçoit. La boîte du
 *  rôle de la ligne corrigée (Lohn, Einsatzleitung, Verwaltung…) n'a en général
 *  PAS « verlauf » au menu (prod : ansicht.verlauf = Administrator, GF, QM,
 *  Teamleiter) ; `ziel: { view: "verlauf" }` y était replié par `sicheresZiel`
 *  sur un écran sans rapport (Monatsübersicht). Qui a le menu y va comme avant ;
 *  les autres reçoivent la cloche SANS cible : le texte dit tout (avant → après,
 *  motif, auteur), et « pas de cible » = pas de clic mort (zielErreichbar).
 *  Le menu est LU (`ansichtenVon`), jamais changé : aucun droit ne bouge. */
export function richtigstellungZiel(box) {
  let menue;
  try { menue = ansichtenVon(String(box || "")) || []; } catch { menue = []; }
  return menue.includes("verlauf") ? { view: "verlauf" } : null;
}

/** LE GESTE EN VOL — la moitié manquante de la garde du double clic.
 *
 *  05.09.2026 (KONF2) — MESURÉ, PAS SUPPOSÉ. La garde d'en dessous
 *  (`schonEingetragen`) relit le journal AVANT d'écrire : elle arrête le clic
 *  qui revient PLUS TARD, jamais le double clic. Un double clic réel, ce sont
 *  deux appels partis dans le MÊME battement — le premier n'a encore rien
 *  écrit quand le second relit, et les deux passent. Le banc du 05.09 ne
 *  pouvait pas le voir : il enchaînait `await` puis `await`, un geste
 *  qu'aucune main ne fait. Le banc
 *  `agenten-konf2-S18-doppelklick-und-csv.test.js` ① part de `Promise.all`
 *  et comptait **2 lignes de correction pour un double clic, 3 pour un
 *  triple** — le bord (4) de S18 était rouge et se croyait vert.
 *
 *  Le bouton ne peut pas rattraper cela : `korrLaeuft` est un état React, et
 *  deux clics du même tick lisent la même fermeture, donc `false` des deux
 *  côtés (l'écran pose en plus une `ref`, qui, elle, change tout de suite).
 *
 *  Pas de `sSeriell` ici : la file est prise sur la clé du journal par
 *  `logEreignis` lui-même, et l'enrôler autour de la relecture bloquerait la
 *  porte sur son propre verrou. La mémoire des gestes en vol tient la
 *  fenêtre que la relecture ne couvre pas ; les deux gardes se relaient,
 *  celle-ci PENDANT l'écriture, l'autre APRÈS. */
const inFlight = new Map();
const gesteSchluessel = (originalId, grund, richtig) =>
  [clean(originalId), clean(grund).toLowerCase(), clean(richtig).toLowerCase()].join("|");

/** La correction déjà écrite pour CE geste, s'il y en a une.
 *  Même ligne visée, même motif, même valeur juste = le même geste, donc la
 *  même entrée. C'est la garde du double clic, posée à la PORTE. */
function schonEingetragen(log, originalId, grund, richtig) {
  const g = clean(grund).toLowerCase();
  const r = clean(richtig).toLowerCase();
  return (Array.isArray(log) ? log : []).find((e) => {
    if (!e || e.aktion !== "eintrag_richtiggestellt") return false;
    if (istKorrektur(e).korrigiert !== originalId) return false;
    if (clean(e.grund).toLowerCase() !== g) return false;
    return clean(e.nachher).toLowerCase() === r;
  }) || null;
}

export const verlaufRepository = {
  /**
   * Entrer une Richtigstellung. Rend `{ ok, eintrag, doppelt, glocken, fehler }` —
   * jamais de levée pour un refus : l'écran doit pouvoir NOMMER le refus.
   */
  async richtigstellen({ original, grund, richtig = "", akteur = null, drole = null } = {}) {
    const sess = verlaufAkteur() || {};
    const wer = clean(akteur) || clean(sess.name);
    const rolle = clean(drole) || clean(sess.rolle);
    const o = original || {};

    // 23.09.2026 (Gate Sweep ③) — ET LE DROIT DU JOUR, PAS SEULEMENT CELUI DE LA
    // CARTE. `darfRichtigstellen` lit la carte des vues, figée dans le code ;
    // le domaine `verlauf` de la matrice d'écriture porte les mêmes rôles par
    // défaut, mais la Lohnbuchhaltung peut le retirer dans les Stammdaten — et
    // ce retrait doit valoir à l'appel suivant, pas au prochain déploiement.
    if (!darfRichtigstellen(rolle) || !darfSchreiben("verlauf", rolle, schreibRechteAktuell())) {
      return { ok: false, fehler: darfRichtigstellen(rolle) && lohnsatzMaskeAn() ? "Richtigstellung nicht erlaubt — dein Profil liest den Verlauf nur (kein Schreibrecht)." : "Richtigstellung nicht erlaubt — nur wer den ganzen Verlauf liest, darf ihn richtigstellen." };   // F-080-1 derrière verlauf:lohnsatz_maske : AUS = le refus de la prod, mot pour mot ; la règle de droit (ligne au-dessus) est celle de la prod
    }
    // Une correction ne se corrige pas en boucle : on corrige la ligne
    // d'ORIGINE, sinon le journal devient un fil de repentirs.
    if (istKorrektur(o).korrektur) {
      return { ok: false, fehler: "Eine Korrektur wird nicht korrigiert — die ursprüngliche Zeile richtigstellen." };
    }
    const k = korrekturEintrag({
      original: o, akteur: wer, grund,
      aenderung: clean(richtig) ? { nachher: clean(richtig) } : null,
    });
    if (k.fehler) return { ok: false, fehler: k.fehler };

    // ③ LE DOUBLE CLIC, PREMIÈRE GARDE — le même geste est-il EN VOL ?
    // Rien n'est encore écrit dans le journal : aucune relecture ne peut le
    // dire, seule la mémoire des gestes en cours le sait. Le second clic
    // attend le premier et rend SA ligne, en se sachant second.
    const schluessel = gesteSchluessel(o.id, grund, richtig);
    const laufend = inFlight.get(schluessel);
    if (laufend) {
      try {
        const erst = await laufend;
        if (erst && erst.ok && erst.eintrag) {
          return { ok: true, doppelt: true, eintrag: erst.eintrag, glocken: 0 };
        }
      } catch { /* le premier geste est tombé : le second reprend le travail */ }
    }

    const lauf = eintragen({ o, k, wer, grund, richtig });
    inFlight.set(schluessel, lauf);
    // On ne retire QUE son propre geste : si un troisième clic s'est déjà
    // réinscrit sous la même clé, l'effacer à l'aveugle rouvrirait la fenêtre.
    try { return await lauf; }
    finally { if (inFlight.get(schluessel) === lauf) inFlight.delete(schluessel); }
  },
};

/** L'écriture elle-même — appelée SOUS la garde des gestes en vol.
 *
 *  Hors de `verlaufRepository` À DESSEIN : la SURFACE de la porte reste
 *  `['richtigstellen']` et rien d'autre (§ S18 ②, la cellule « suppression
 *  impossible » se prouve par ce qui n'existe pas). Séparée aussi pour que
 *  la clé du geste soit posée AVANT le premier `await` — sinon les deux
 *  clics se croiseraient dans la fenêtre même que la garde doit fermer. */
async function eintragen({ o, k, wer, grund, richtig }) {
  // ③ SECONDE GARDE — le clic qui revient PLUS TARD relit le journal et y
  // retrouve sa propre ligne : elle est RENDUE, pas doublée.
  const log = await verlaufListeGezielt({ aktionen: ["eintrag_richtiggestellt"] });   // AUD-X-002 (04.11.2026) : la même fenêtre, sans date, ciblée sur la seule aktion que la garde cherche (une requête verlauf_gezielt)
  const doppelt = schonEingetragen(log, o.id, grund, richtig);
  if (doppelt) return { ok: true, doppelt: true, eintrag: doppelt, glocken: 0 };

  // ① avant → après. `vorher` est ce que la ligne affirmait ; `nachher`,
  // ce que la maison tient désormais pour juste.
  const heikel = heikleZeile(o), vorherWert = (heikel.gehalt || heikel.satz) && korrigierterWert(o) ? betragVerdeckt(korrigierterWert(o)) : korrigierterWert(o);   // mod-verlauf 11.11 : la correction d'une ligne de Fixgehalt ne RECOPIE pas le montant (il reste sur la ligne d'origine, masquée par profil)
  const eintrag = await logEreignis({
    domaene: o.domaene || "app",
    aktion: "eintrag_richtiggestellt",
    akteur: wer || null,
    grund: clean(grund),
    ref: { korrigiert: o.id },
    vorher: vorherWert || null,
    nachher: clean(richtig) || null,
    details: { art: "korrektur", korrigiert: o.id, vorher: k.eintrag.vorher,
      ...(clean(richtig) ? { richtig: clean(richtig) } : {}), ...heikel.erbe },
  });

  // ② les cloches — best effort : une cloche muette ne doit pas faire
  // échouer une correction déjà écrite dans un journal append-only.
  let glocken = 0;
  for (const box of glockenZiele(o)) {
    try {
      await notificationsRepository.sende({
        an: "dispo:" + box,
        typ: "verlauf_richtiggestellt",
        prioritaet: "info",
        id: RICHTIGSTELLUNG_PRAEFIX + o.id + ":" + box,
        titel: "Verlauf-Eintrag richtiggestellt",
        text: [aktionLabel(clean(o.aktion)), vorherWert && !heikel.still ? vorherWert + " → " + (clean(richtig) || "—") : "",
          clean(grund), wer ? "(" + wer + ")" : ""].filter(Boolean).join(" · "),
        ...(richtigstellungZiel(box) ? { ziel: richtigstellungZiel(box) } : {}),   // L8 (30.11) : la cible suit le menu de la boîte
      });
      glocken += 1;
    } catch (e) { console.warn("[verlauf] Glocke nicht zugestellt", e); }
  }
  return { ok: true, doppelt: false, eintrag, glocken };
}

// ============================================================
//  11.11.2026 · mod-verlauf — UNE RICHTIGSTELLUNG HÉRITE LA CONFIDENTIALITÉ
//  DE LA LIGNE QU'ELLE DÉMENT.
//
//  La correction recopie ce que la ligne affirmait (`vorher`) et le dit dans
//  une cloche à deux boîtes de profil. Pour deux familles de lignes, c'était
//  sortir la donnée de sa garde :
//   · le FIXGEHALT (`buero_kondition*`) : masqué par action, à l'écran
//     (lohnMaske.js) comme au serveur (verlauf_seite) — la correction porte
//     une AUTRE action, donc le montant recopié se lisait en clair ;
//   · une pièce MÉDICALE : le serveur cache la ligne d'origine à qui n'a pas
//     dokumente.medizinisch.select (verlauf_med_verdeckt, 20261106120500),
//     en lisant `details.kategorie`/`details.medizinisch` — que la correction
//     ne portait pas.
//  Rien n'est retiré à personne : le montant et la pièce restent sur leur
//  ligne d'origine, lisibles par qui en a le droit, et la correction la
//  désigne (`ref.korrigiert`).
//
//  `gehalt` — le « avant » passe par la règle du masque avant d'être écrit.
//  `erbe`   — les marques que le serveur lit déjà, recopiées telles quelles
//             quand la ligne d'origine se DIT médicale (sinon rien : nommer
//             la personne et le type sur une ligne que rien ne cache serait
//             la fuite inverse).
//  `still`  — la cloche dit l'acte et le motif, pas la valeur.
// ============================================================
export function heikleZeile(original) {
  const o = original || {};
  const a = clean(o.aktion);
  const d = o.details && typeof o.details === "object" && !Array.isArray(o.details) ? o.details : {};
  const r = o.ref && typeof o.ref === "object" && !Array.isArray(o.ref) ? o.ref : {};
  const gehalt = GEHALT_AKTIONEN.includes(a);
  const satz = STUNDENSATZ_AKTIONEN.includes(a) && lohnsatzMaskeAn();   // n° 26 : derrière l'interrupteur verlauf:lohnsatz_maske (AUS par défaut)
  const stueck = a.startsWith("dokument_") || a.startsWith("medizinisch");
  const medizin = a.startsWith("medizinisch") || d.medizinisch === true || d.medizinisch === "true"
    || clean(d.kategorie) === "medizinisch";
  const erbe = {};
  if (medizin) {
    erbe.kategorie = "medizinisch";
    const dok = clean(d.dokumentId) || clean(r.dokumentId) || (stueck && typeof o.ref === "string" ? clean(o.ref) : "");
    const typ = clean(d.typId) || clean(r.typId);
    const ma = clean(d.mitarbeiterId) || clean(d.maId) || clean(r.mitarbeiterId);
    if (dok) erbe.dokumentId = dok;
    if (typ) erbe.typId = typ;
    if (ma) erbe.mitarbeiterId = ma;
  }
  return { gehalt, satz, medizin, still: gehalt || satz || stueck || medizin, erbe };
}

/** F-080-1 (parcours 080) — la règle ENTIÈRE de la porte : lire le journal global ET avoir le droit
 *  d'écrire au Verlauf. L'écran n'offre « richtigstellen » qu'à qui la passe (le QM lit tout, n'écrit pas). */
export function richtigstellenErlaubt(drole) {
  return darfRichtigstellen(drole) && darfSchreiben("verlauf", clean(drole), schreibRechteAktuell());
}
