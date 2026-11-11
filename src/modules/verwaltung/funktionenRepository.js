// ============================================================
//  W7 · LA PORTE DE LA CLASSIFICATION — clause 259, clause 232.
//
//  LE WORTLAUT (259, Wilfrid, 30.09.2026) : « il va falloir une liste de
//  tout les mitarbeiter classée avec leur fonction..c est pas encore le
//  cas ». Classer, c'est ÉCRIRE — et tout ce qui s'écrit dans cette maison
//  passe par une porte qui a un droit, une trace, une cloche et un retour.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUI EXISTAIT, MESURÉ AVANT D'ÉCRIRE.
//
//  ① `verwaltungRepository.funktionenSetzen` (repository.js l.2554) écrit
//    la Zuordnung de la Verwaltung (`state:verwaltung.maFunktionen`) avec
//    sa trace « funktionen_gesetzt ». Elle est appelée par UN champ de
//    texte libre (VerwaltungBereich.jsx l.725, « 150 SA, 100 SI »), dans
//    la Personalakte d'UN homme à la fois.
//  ② La FICHE (`app:stammdaten`, `sd.mitarbeiter[].funktionen`) n'avait
//    AUCUN écrivain : aucun écran ne la touche, et `stammdatenTeilen` la
//    recopie vers `satz.maFunktionen` que PERSONNE n'écrit (voir `offen`).
//  ③ `funktionenVon` (verwaltung/logic.js l.436) lit la Zuordnung EN
//    PREMIER et la fiche ensuite. Une porte qui n'écrirait que la fiche
//    serait donc COUVERTE par une Zuordnung ancienne : l'écran dirait
//    « bestätigt » et la planification continuerait de lire l'autre. C'est
//    « le garde-fou qui cache le manque », retourné.
//
//  CE QUE CETTE PORTE FAIT DONC, ET DANS CET ORDRE : elle écrit la FICHE
//  (son magasin à elle, versionné, `sSet`), puis elle remet la Zuordnung
//  en phase par la porte de la Verwaltung — une CASCADE au sens de
//  `torWache` : le droit de l'homme a déjà été jugé ici, et les deux
//  portes gardent EXACTEMENT le même domaine (`verwaltung`), donc rien
//  n'est contourné et aucun garde n'est affaibli.
//
//  LE DOMAINE EST `verwaltung`, ET C'EST MESURÉ. `SCHREIB_BEREICHE` n'a
//  pas de domaine « stammdaten » (41 domaines, aucun de ce nom) ; en
//  inventer un poserait une seconde autorité à côté de celle qui garde
//  déjà la Personalakte. Classer un homme par fonction EST un acte de la
//  Personalakte : « Personalakte & Verwaltung », master · chefin ·
//  verwaltung — la même liste que `funktionenSetzen` qu'elle appelle.
//
//  LE VERROU DU MOIS NE S'APPLIQUE PAS, et c'est une décision, pas un
//  oubli : une qualification n'est ni une somme ni une écriture datée dans
//  un mois de paie, c'est une règle de lecture qui vaut pour l'avenir. Le
//  fermer derrière `monatsWache` reviendrait à demander DE QUEL MOIS il
//  s'agit — question sans réponse. Même raisonnement, mot pour mot, que
//  celui écrit pour la Sperrregel (S35).
//
//  Garde : src/modules/verwaltung/__tests__/w7-funktionen-tor.test.js
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { normCodes } from "../../lib/funktionsliste.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { notificationsRepository } from "../notifications/repository.js";
import { verwaltungRepository } from "./repository.js";

/** L'identifiant de la cloche : DÉTERMINISTE, donc un second clic ne sonne
 *  pas deux fois, et le retour sait quoi retirer (§11.1 de la maison). */
export const funktionenGlockeId = (maId) => `funktionen-bestaetigt:${clean(maId)}`;

/** La ligne d'un homme dans la fiche, par IDENTIFIANT et jamais par nom :
 *  deux homonymes existent, et écrire sur le premier serait le défaut
 *  n°152 remis en place. */
/** r29b, 11.11.2026 — `sSet` rend `false` quand le serveur refuse la fiche
 *  (403, collision n°428) : la porte le dit, comme `mitarbeiterAnlegen`. */
const ABGELEHNT = "Funktionen nicht gespeichert — der Server hat die Änderung abgelehnt. Bitte neu laden und erneut versuchen.";

const zeileIndex = (liste, maId) =>
  (Array.isArray(liste) ? liste : []).findIndex((m) => m && clean(m.id) === clean(maId));

const gleicheListe = (a, b) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

function invalidate() {
  try { queryClient.invalidateQueries({ queryKey: ["stammdaten"] }); } catch { /* hors React */ }
  try { queryClient.invalidateQueries({ queryKey: ["verwaltung"] }); } catch { /* hors React */ }
}

const _funktionenRepositoryRoh = {
  /** CE QUE LA FICHE PORTE AUJOURD'HUI — lecture pure, jamais un refus :
   *  le droit de REGARDER vit dans les vues, pas dans la matrice d'écriture. */
  async fiche(maId) {
    const blob = await sGet(STAMMDATEN_KEY, null);
    const liste = (blob && blob.mitarbeiter) || [];
    const i = zeileIndex(liste, maId);
    // `null` n'est pas `[]` : « cet homme n'a pas de fiche ici » ne se dit
    // pas comme « sa fiche ne porte aucune fonction ».
    if (i < 0) return null;
    const f = liste[i] && liste[i].funktionen;
    return { maId: clean(maId), name: clean(liste[i] && liste[i].name),
      funktionen: Array.isArray(f) ? normCodes(f) : null };
  },

  /** CLASSER UN HOMME — la seule écriture de `funktionen` dans la fiche.
   *
   *  `von` est l'AUTEUR du geste (profil ou nom) ; il peut manquer, et
   *  `logEreignis` retombe alors sur l'acteur de session — la trace a
   *  toujours un nom, exactement comme le 3ᵉ argument facultatif de
   *  `funktionenSetzen` depuis le 03.09.
   *  `grund` n'est PAS obligatoire ici : confirmer une qualification
   *  documentée n'est pas défaire quelque chose. Il l'est au RETOUR.
   *
   *  @rueckweg funktionenZuruecknehmen
   */
  async funktionenBestaetigen({ maId, codes, von = "", grund = "", basis = null } = {}) {   // R29A-4 : `basis` = la liste que l'écran montrait
    const id = clean(maId);
    if (!id) throw new Error("Mitarbeiter wählen");
    if (!Array.isArray(codes)) throw new Error("Funktionen fehlen");
    // « pas de fonction sans code » (Wortlaut 04.08) : `normCodes` efface ce
    // qui ne désigne aucune fonction du catalogue, et refuser ici vaut mieux
    // que d'écrire une liste raccourcie en silence.
    const gegeben = normCodes(codes);
    if (codes.length && !gegeben.length)
      throw new Error("Keine dieser Funktionen steht im Katalog");

    const blob = await sGet(STAMMDATEN_KEY, null);
    const liste = (blob && blob.mitarbeiter) || [];
    const i = zeileIndex(liste, id);
    if (i < 0) throw new Error("Diese Personalakte gibt es nicht mehr");
    const altRoh = liste[i] && liste[i].funktionen;
    const alt = Array.isArray(altRoh) ? normCodes(altRoh) : []; const neu = Array.isArray(basis) ? normCodes([...alt, ...gegeben.filter((c) => !normCodes(basis).includes(c))]) : gegeben;   // R29A-4 : deux bureaux — seul l'ajout de l'écran s'ajoute à la fiche

    // ⑦ LE SECOND CLIC NE DÉCIDE RIEN. Reposer la MÊME liste n'est pas un
    // acte : ni écriture, ni trace, ni cloche. Sans cette sortie, un doigt
    // qui glisse laisserait deux lignes au Verlauf pour une seule décision.
    if (Array.isArray(altRoh) && gleicheListe(alt, neu))
      return { maId: id, funktionen: alt, geaendert: false, stammdaten: blob };

    const mitarbeiter = liste.map((m, k) => (k === i ? { ...m, funktionen: neu } : m));
    const sdNeu = { ...(blob || {}), mitarbeiter };
    if ((await sSet(STAMMDATEN_KEY, sdNeu)) === false) throw new Error(ABGELEHNT);   // r29b : fiche refusée par le serveur → ni Zuordnung, ni Verlauf, ni cloche

    // LA ZUORDNUNG REMISE EN PHASE — cascade, même domaine, droit déjà jugé.
    // Sans elle, `funktionenVon` continuerait de rendre l'ancienne liste et
    // la planification ne verrait jamais ce que l'écran vient d'écrire.
    // BUGS-947 · S203-4 — LA CASCADE POUVAIT ÉCHOUER EN SILENCE. Sans la
    // Zuordnung, `funktionenVon` continue de rendre l'ANCIENNE liste : la
    // planification ne voit pas ce que l'écran vient d'écrire, et pose (ou
    // refuse) un homme sur une classification périmée. L'échec n'était que
    // `console.warn` et le Verlauf le notait seul
    // (`zuordnungNachgezogen:false`) : la porte rendait un succès plein et
    // l'écran disait « Funktion übernommen ». On ne lÈVE PAS — les
    // Stammdaten sont déjà écrites, et faire échouer l'appel ferait croire
    // que rien n'a été posé : on RAPPORTE, et l'écran le montre.
    let zuordnung = null;
    let zuordnungFehler = null;
    try { zuordnung = await verwaltungRepository.funktionenSetzen(id, neu, von || null); }
    catch (e) {
      zuordnungFehler = (e && e.message) || "Zuordnung nicht nachgezogen";
      console.warn("[funktionen] Zuordnung nicht nachgezogen", zuordnungFehler);
    }

    await logEreignis({ domaene: "verwaltung", aktion: "funktionen_bestaetigt",
      akteur: von || null, ref: { mitarbeiterId: id },
      vorher: alt.join(", ") || "—", nachher: neu.join(", ") || "—",
      details: { mitarbeiterId: id, vorher: alt, nachher: neu,
        grund: clean(grund) || null, zuordnungNachgezogen: zuordnung != null } });

    // LA CLOCHE VA À CELUI QUE ÇA CONCERNE. Être classé « 300 SAS » ouvre
    // des Schichten et en ferme d'autres : l'homme l'apprend de la maison,
    // pas de la voie. Le titre reste allemand — l'écran du destinataire le
    // traduit dans SA langue, comme toutes les cloches d'ici.
    try {
      await notificationsRepository.sende({ an: "ma:" + id,
        typ: "funktionen_bestaetigt", prioritaet: "normal",
        id: funktionenGlockeId(id),
        titel: "Funktionen bestätigt",
        text: neu.join(", ") || "—",
        ziel: { tab: "profil" } });
    } catch (e) { console.warn("[funktionen] Glocke", e && e.message); }

    invalidate();
    return { maId: id, funktionen: neu, vorher: alt, geaendert: true, stammdaten: sdNeu,
      zuordnungFehler };
  },

  /** LE CHEMIN DE RETOUR — et il exige son motif. Retirer « 150 SA » à un
   *  homme le sort de ses Schichten et de la vue de l'Einsatzleitung : un
   *  retrait sans mot ne se relit pas six mois plus tard. */
  async funktionenZuruecknehmen({ maId, codes = null, von = "", grund = "" } = {}) {
    const id = clean(maId);
    if (!id) throw new Error("Mitarbeiter wählen");
    if (!clean(grund)) throw new Error("Grund ist Pflicht");

    const blob = await sGet(STAMMDATEN_KEY, null);
    const liste = (blob && blob.mitarbeiter) || [];
    const i = zeileIndex(liste, id);
    if (i < 0) throw new Error("Diese Personalakte gibt es nicht mehr");
    const altRoh = liste[i] && liste[i].funktionen;
    const alt = Array.isArray(altRoh) ? normCodes(altRoh) : [];

    // `codes: null` = TOUT reprendre ; une liste = ces codes-là seulement.
    // La nuance compte : corriger une seule ligne fausse ne doit pas effacer
    // les trois autres que la Verwaltung a confirmées.
    const weg = codes == null ? alt : normCodes(codes);
    const neu = alt.filter((c) => !weg.includes(c));
    if (!Array.isArray(altRoh) || gleicheListe(alt, neu))
      return { maId: id, funktionen: alt, geaendert: false, stammdaten: blob };

    const mitarbeiter = liste.map((m, k) => (k === i ? { ...m, funktionen: neu } : m));
    const sdNeu = { ...(blob || {}), mitarbeiter };
    if ((await sSet(STAMMDATEN_KEY, sdNeu)) === false) throw new Error(ABGELEHNT);   // r29b : fiche refusée par le serveur → ni Zuordnung, ni Verlauf, ni cloche

    // BUGS-947 · S203-4 — même rapport sur le chemin de RETOUR : une
    // classification retirée que la Zuordnung n'a pas suivie laisse l'homme
    // planifiable sur une fonction qu'on vient de lui ôter.
    let zuordnung = null;
    let zuordnungFehler = null;
    try { zuordnung = await verwaltungRepository.funktionenSetzen(id, neu, von || null); }
    catch (e) {
      zuordnungFehler = (e && e.message) || "Zuordnung nicht nachgezogen";
      console.warn("[funktionen] Zuordnung nicht nachgezogen", zuordnungFehler);
    }

    await logEreignis({ domaene: "verwaltung", aktion: "funktionen_zurueckgenommen",
      akteur: von || null, ref: { mitarbeiterId: id }, grund: clean(grund),
      vorher: alt.join(", ") || "—", nachher: neu.join(", ") || "—",
      details: { mitarbeiterId: id, vorher: alt, nachher: neu,
        entfernt: alt.filter((c) => weg.includes(c)), grund: clean(grund),
        zuordnungNachgezogen: zuordnung != null } });

    // §11.1 — L'ÉMETTEUR RETIRE, AVEC L'ID QU'IL AVAIT UTILISÉ. La cloche
    // « Funktionen bestätigt » n'a plus d'objet dès que la classification
    // tombe à rien ; personne d'autre ne viendra la reprendre.
    try {
      if (!neu.length) await notificationsRepository.zurueckziehen(funktionenGlockeId(id));
      else await notificationsRepository.sende({ an: "ma:" + id,
        typ: "funktionen_bestaetigt", prioritaet: "normal",
        id: funktionenGlockeId(id),
        titel: "Funktionen bestätigt", text: neu.join(", "),
        ziel: { tab: "profil" } });
    } catch (e) { console.warn("[funktionen] Glocke zurück", e && e.message); }

    invalidate();
    return { maId: id, funktionen: neu, vorher: alt, geaendert: true, stammdaten: sdNeu,
      zuordnungFehler };
  },
};

// Écritures SÉRIALISÉES sur `app:stammdaten` : deux confirmations lancées
// ensemble ne se chevauchent plus, la seconde relit ce que la première a
// écrit. C'est la même file que `mutiereStammdaten` emploie (App.jsx
// l.1715, `sSeriell("app:stammdaten", …)`) — donc une saisie de la
// Mitarbeiterliste et une confirmation de fonction ne s'écrasent pas.
export const funktionenRepository = seriellesRepository(STAMMDATEN_KEY, _funktionenRepositoryRoh, {
  nurLesen: ["fiche"],
  wache: torWache("verwaltung"),
});
