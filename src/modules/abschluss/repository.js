// ============================================================
//  Repository CLÔTURE DU MOIS — P8
//
//  Un mois clôturé porte sa PHOTO. Rouvrir n'efface pas la photo : elle
//  devient la trace de ce qu'on avait arrêté, et l'écart avec aujourd'hui
//  reste montrable. Effacer la photo à la réouverture rendrait la clôture
//  inutile — il suffirait de rouvrir pour faire disparaître le passé.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { queryClient } from "../../data/queryClient.js";
import { abschlussFehler } from "./logic.js";
import { darfSchreiben, schreibRollen, DROLE_LABEL } from "../../lib/roles.js";
import { logEreignis } from "../../lib/verlauf.js";
// 05.09.2026, S13 : le point de restauration posé AVANT la réouverture d'un
// mois clos. La règle de la photo (et son chemin de retour) vit dans
// lib/backup.js, où vivent les trois autres filets automatiques.
import { monatOeffnenSicherung } from "../../lib/backup.js";
// 03.09 (17 h 30) — LE MOTIF DU VERROU PARLE SIX LANGUES. R05/A8 avait nomme
// la derniere dette du territoire : le refus de droit ASSEMBLAIT la liste des
// profils entre deux fragments allemands, et une clef de dictionnaire ne se
// pose pas sur un fragment de concatenation. Ce commentaire ne recopie AUCUNE
// ancienne chaine : les bancs A8 lisent le TEXTE de ce fichier, une citation
// les ferait mentir.
// Les DEUX parties fixes sont desormais des clefs ; la liste de profils reste
// une DONNEE au milieu. `MonatsAbschluss.jsx` affiche le motif par
// `toast(e.message)` : la phrase est traduite AU MOMENT DU THROW.
import { tt } from "../../i18n.js";

// AUDIT G17 — L ECRAN CACHE LE BOUTON, LE DEPOT NE VERIFIAIT RIEN.
// Fermer un mois fige la photo de la paie : trois profils seulement en ont
// le droit (master, chefin, lohn), et l ecran masque correctement le bouton
// pour les autres. Mais schliessen() acceptait n importe quel akteur : la
// garde vivait dans le composant, pas dans le geste. Le module Kraftstoff
// avait deja tranche autrement pour un acte moins lourd (le Belegverlust
// prend une rolle et refuse). On aligne, sans casser personne : la rolle est
// FACULTATIVE, et seul un appelant qui la fournit se fait juger.
//
// 02.09.2026 — decision de Wilfrid, les 245 : LA PORTE DU MOIS LIT LE REGLAGE
// DE LA MATRICE. L ancienne regle posait la question SANS troisieme argument
// (`darfSchreiben("abschluss", rolle)`) et recitait dans son refus trois
// profils fixes — la Geschaeftsfuehrung, la Lohnbuchhaltung, l Administrator.
// Or `SCHREIB_BEREICHE` est REGLABLE (Wortlaut §14.2 : la regle « peut etre
// changee par l administrateur, le geschaeftsfuehrer ou le chef d equipe ») :
// une surcharge qui RETIRE la Lohnbuchhaltung etait annulee par l argument
// manquant — le mois se fermait quand meme — et une surcharge qui AJOUTE la
// Verwaltung n avait aucun effet. Le refus, lui, mentait sur les profils
// autorises des que la table en nommait d autres. Le depot juge desormais
// contre `schreibRechte` (stammdaten.schreibrechte) et NOMME la liste
// effective. La rolle reste FACULTATIVE : rendre la garde obligatoire est une
// autre decision (question 17), elle n est pas prise ici.
// 03.09.2026 — WILFRID TRANCHE (Q26, Q29). LA GARDE DEVIENT OBLIGATOIRE. Un
// appelant qui ne se nommait pas n etait jamais juge : monatSchliessen(mois,
// « Skript ») figeait le mois de paie, et rouvrait un mois fige, sans qu aucun
// des quatorze profils ait a repondre de rien. L ecran passe toujours son
// profil ; le seul appelant nu etait la porte de service, et une porte de
// service qui fige la paie est une porte tout court.
const rolleFehler = (rolle, schreibRechte) => (!rolle
  ? tt("Rolle fehlt — der Monatsabschluss wird immer unter einem Profil geführt")
  : !darfSchreiben("abschluss", rolle, schreibRechte)
  ? `${tt("Nur")} ${schreibRollen("abschluss", schreibRechte).map((r) => DROLE_LABEL[r] || r).join(", ")} ${tt("schliessen einen Monat")}`
  : null);

export const ABSCHLUSS_KEY = "state:monatsabschluss";

// Q15 — « Un mois qui n'a pas encore eu lieu se ferme » (02.09.2026, agents).
// `abschlussFehler` vérifiait la FORME du mois, jamais sa place dans le
// temps : « 2062-08 » (2062 frappé pour 2026) posait un verrou à trente-six
// ans d'ici. Toute correction de ce mois serait ensuite refusée par
// `korrekturKontext` (durchfuehrung/repository.js) et personne n'irait
// chercher le verrou là-bas. RÈGLE, tranchée par Wilfrid : on refuse TOUT
// mois futur, on autorise le mois COURANT (on ferme le mois où l'on est).
const laufenderMonat = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
const zukunftFehler = (monat) => (String(monat || "").trim() > laufenderMonat()
  ? "Ein Monat in der Zukunft wird nicht geschlossen" : null);

const uid = () =>
  (typeof crypto !== "undefined" && crypto.randomUUID)
    ? crypto.randomUUID()
    : "ab-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

const kv = {
  async list() { return sGet(ABSCHLUSS_KEY, {}); },

  async fuerMonat(monat) {
    const S = await sGet(ABSCHLUSS_KEY, {});
    return (S || {})[monat] || null;
  },

  /** FERMER le mois. `erzwungen` : on ferme malgré des points ouverts — c'est
   *  permis (la vie ne s'arrête pas), mais c'est ÉCRIT. */
  // 03.09.2026 — LA SIGNATURE DISAIT ENCORE « FACULTATIF ». Depuis Q29 la
  // garde est OBLIGATOIRE (`rolleFehler` refuse `!rolle`), mais le paramètre
  // gardait `rolle = null` : une valeur par défaut annonce à qui lit la
  // signature que l'argument peut être omis — exactement ce que la garde
  // interdit. Le paramètre RESTE (il est lu), il n'a plus de défaut : la
  // signature dit désormais la même chose que le corps.
  async schliessen({ monat, schnappschuss, akteur, erzwungen = false, notiz, rolle, schreibRechte = null }) {
    const rf = rolleFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const fehler = abschlussFehler({ monat }) || zukunftFehler(monat);
    if (fehler) throw new Error(fehler);
    const S = await sGet(ABSCHLUSS_KEY, {});
    const alt = (S || {})[monat];
    if (alt && alt.status === "geschlossen") throw new Error("Monat ist bereits geschlossen");
    const jetzt = new Date().toISOString();
    const neu = {
      // CORRECTION 08.08 (500 scénarios, famille 08) : l'enregistrement était
      // reconstruit À NEUF, seul le `verlauf` était repris. Un mois rouvert
      // puis refermé perdait donc EN SILENCE qui l'avait rouvert et pourquoi —
      // et l'écran, qui lit `wiedergeoeffnetGrund`, n'avait plus rien à
      // montrer. Ce qui a eu lieu ne cesse pas d'avoir eu lieu parce qu'on
      // referme : on part de l'ancien, et on n'écrase que ce que CETTE
      // clôture redéfinit vraiment.
      ...(alt || {}),
      monat, status: "geschlossen",
      // 02.09.2026 — decision de Wilfrid, les 245 : REFERMER SANS PHOTO NE
      // DETRUIT PLUS CELLE QU ON AVAIT ARRETEE. L ancienne regle — la ligne
      // `schnappschuss: schnappschuss || null` — remplace ici : elle partait
      // bien de l ancien enregistrement (correctif du 08.08 ci-dessus), puis
      // ecrasait la photo heritee par `null` des que l appelant n en
      // fournissait pas. L en-tete de ce fichier promet pourtant, depuis
      // toujours : « Rouvrir n efface pas la photo ». `oeffnen` tenait
      // parole ; la cloture SUIVANTE, non. Aout ferme a 709,29 EUR, rouvert
      // pour corriger un Abzug, referme par un appelant nu (script, porte
      // legacy, reprise apres panne) : la porte d export rendait
      // « geschlossen;;;; » et les 50,62 EUR d ecart partaient chez le
      // Steuerberater sans un mot. On n ecrase que si l on APPORTE.
      schnappschuss: schnappschuss || (alt && alt.schnappschuss) || null,
      erzwungen: !!erzwungen,
      notiz: notiz || null,
      geschlossenVon: akteur || null, geschlossenAm: jetzt,
      // Historique des ouvertures/fermetures : qui a touché à quoi, et quand.
      verlauf: [...((alt && alt.verlauf) || []),
        { id: uid(), aktion: "geschlossen", akteur: akteur || null, ts: jetzt, erzwungen: !!erzwungen }],
      ...herkunftFelder(akteur, jetzt),
    };
    await sSet(ABSCHLUSS_KEY, { ...(S || {}), [monat]: neu });
    // n°158 + « le journal PRIVÉ » (02.09.2026, agents). Le module tenait son
    // historique DANS l'enregistrement du mois : lisible par le seul écran de
    // clôture de ce mois-là, absent du Verlauf dont le titre annonce « Jede
    // Entscheidung der App steht hier », et absent de tout export de trace.
    // Le voisin le faisait déjà pour un geste identique (lohn/buero.js,
    // `buero_monat_geschlossen`) : on écrit dans le MÊME domaine, puisque
    // c'est le mois de PAIE qu'on fige — le journal universel le nomme et
    // l'icône du domaine existe déjà.
    await logEreignis({
      domaene: "lohn", aktion: "lohn_monat_geschlossen", akteur: akteur || null,
      ref: monat, vorher: alt ? alt.status || "offen" : "offen", nachher: "geschlossen",
      grund: neu.notiz || null,
      details: { erzwungen: !!erzwungen, offenBeimSchliessen: (schnappschuss && schnappschuss.offenBeimSchliessen) ?? null },
    });
    try { queryClient.invalidateQueries({ queryKey: ["abschluss"] }); } catch { /* hors React */ }
    return neu;
  },

  /** ROUVRIR — jamais en silence : un motif est exigé. Rouvrir un mois
   *  clôturé, c'est toucher à des chiffres sur lesquels quelqu'un s'est déjà
   *  appuyé (une paie versée, une facture partie). */
  // 03.09.2026 — même correction qu'à `schliessen` ci-dessus (Q29) : rouvrir
  // un mois de paie est le geste JUMEAU de le fermer, il passe par la même
  // `rolleFehler`, il perd donc le même défaut de paramètre.
  async oeffnen({ monat, grund, akteur, rolle, schreibRechte = null }) {
    const rf = rolleFehler(rolle, schreibRechte);
    if (rf) throw new Error(rf);
    const S = await sGet(ABSCHLUSS_KEY, {});
    const alt = (S || {})[monat];
    if (!alt || alt.status !== "geschlossen") throw new Error("Monat ist nicht geschlossen");
    if (!grund || !String(grund).trim()) throw new Error("Grund ist Pflicht");
    // ============================================================
    //  05.09.2026, S13 — LE FILET AVANT LA PORTE.
    //
    //  Mesuré à l'écran (S13, cellule « Backup » : « 1 sauvegarde avant
    //  reouverture · point de restauration daté »). Rouvrir un mois clos rend
    //  modifiables les heures, les taux et les suppléments de tout un mois,
    //  pour tous les hommes — sur des chiffres que quelqu'un a déjà employés.
    //  C'est le SEUL geste de cette famille qui n'avait aucun chemin de retour :
    //  la remise à zéro, le Werksreset et la restauration photographient tous
    //  avant d'agir (lib/backup.js). On aligne, et on aligne avant d'écrire :
    //  une photo prise après la réouverture ne serait plus le mois clos.
    //
    //  ELLE NE SE RATE PAS EN SILENCE — ET ELLE NE BLOQUE PAS LA CORRECTION.
    //  Deux réponses étaient possibles quand la photo ne se prend pas (quota
    //  plein, magasin qui refuse) : refuser de rouvrir, ou rouvrir sans filet.
    //  La première ferait d'un incident de stockage un mois de paie qu'on ne
    //  peut plus corriger — le contraire du service rendu. La maison choisit
    //  donc la seconde, à une condition : que le manque soit ÉCRIT. La ligne
    //  de Verlauf porte `sicherungVom: null` ET le motif de l'échec, et
    //  l'enregistrement du mois ne montrera aucune date de retour — jamais un
    //  filet qu'on croit là et qui n'y est pas.
    // ============================================================
    let sicherung = null, sicherungFehler = null;
    try {
      sicherung = await monatOeffnenSicherung({ monat, grund: String(grund).trim(), wer: akteur });
    } catch (e) {
      sicherungFehler = (e && e.message) || String(e);
      console.warn("[abschluss] Wiederherstellungspunkt", e);
    }
    const sicherungVom = (sicherung && sicherung.backup && sicherung.backup.erstelltAm) || null;
    const jetzt = new Date().toISOString();
    const neu = {
      ...alt, status: "offen",
      // « Un mois rouvert porte encore le nom de son fermeur » (02.09.2026,
      // agents). `...alt` laissait `geschlossenVon`, `geschlossenAm` et
      // `erzwungen` intacts : le statut disait « offen », les champs disaient
      // « fermé en force par la Geschäftsführung ». Tout lecteur qui teste un
      // CHAMP plutôt que le statut concluait « fermé ». Un mois ouvert n'a pas
      // de fermeur — et rien n'est perdu : `verlauf` ci-dessous garde qui
      // avait fermé, quand, et si c'était en force.
      geschlossenVon: null, geschlossenAm: null, erzwungen: false,
      // La photo RESTE : c'est elle qui permet de montrer l'écart ensuite.
      wiedergeoeffnetVon: akteur || null, wiedergeoeffnetAm: jetzt,
      wiedergeoeffnetGrund: String(grund).trim(),
      // S13 : la date du point de restauration entre dans l'enregistrement du
      // mois — l'écran du mois peut ainsi dire OÙ l'on revient sans aller
      // interroger la Diagnose, et un mois refermé la garde (`...alt`).
      sicherungVorOeffnenVom: sicherungVom,
      verlauf: [...(alt.verlauf || []),
        { id: uid(), aktion: "geoeffnet", akteur: akteur || null, ts: jetzt, grund: String(grund).trim(),
          sicherungVom, sicherungFehler }],
    };
    await sSet(ABSCHLUSS_KEY, { ...(S || {}), [monat]: neu });
    // n°158 — lever un verrou est une décision : elle sort du module.
    await logEreignis({
      domaene: "lohn", aktion: "lohn_monat_wieder_geoeffnet", akteur: akteur || null,
      ref: monat, vorher: "geschlossen", nachher: "offen", grund: String(grund).trim(),
      details: { geschlossenVon: alt.geschlossenVon || null, geschlossenAm: alt.geschlossenAm || null,
        // S13 : la trace NOMME le filet par sa date — sans quoi « il y a un
        // point de restauration » resterait une parole d'écran. Et quand il
        // n'y en a pas, elle le dit aussi : c'est la moitié qui manque le plus
        // souvent aux journaux.
        sicherungVom, sicherungFehler },
    });
    try { queryClient.invalidateQueries({ queryKey: ["abschluss"] }); } catch { /* hors React */ }
    return neu;
  },

  /** Le mois est-il verrouillé ? Une seule question, posée partout où l'on
   *  s'apprête à modifier quelque chose de daté. */
  async istGeschlossen(monat) {
    const a = await kv.fuerMonat(monat);
    return !!(a && a.status === "geschlossen");
  },
};

export const abschlussRepository = seriellesRepository(ABSCHLUSS_KEY, kv,
  { nurLesen: ["list", "fuerMonat", "istGeschlossen"] });
