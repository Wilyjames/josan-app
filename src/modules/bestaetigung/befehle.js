// ============================================================
//  §14.1 — LES COMMANDES DE LA BESTÄTIGUNG (module pilote).
//
//  Avant : l'écran appelait le repository, et les morceaux de l'acte
//  étaient éparpillés — la règle « après la Schicht, le Mitarbeiter ne
//  répond plus lui-même » vivait dans le hook, le rafraîchissement dans
//  le hook aussi, la projection v1 dans DEUX composants (vue MA et board
//  Dispo, chacun sa version), et le droit d'inscrire à la place de
//  quelqu'un dans une liste écrite en dur au milieu d'un JSX.
//
//  ET UN DROIT MANQUAIT COMPLÈTEMENT : rien ne vérifiait que la Schicht
//  qu'on confirme appartient bien à celui qui confirme. Le chemin normal
//  passait le bon nom, donc ça ne se voyait pas — mais la règle n'était
//  écrite nulle part, et une règle non écrite n'est pas une règle.
// ============================================================
import { befehlDefinieren, OHNE } from "../../lib/befehle.js";
import { clean } from "../../lib/format.js";
import { bestaetigungRepository, rueckRepository } from "./repository.js";
import {
  sKey, wKey, schnappschuss, alleSchichtenVon, selbstAntwortErlaubt,
  wochenStatus, legacyProjektion, wochenBilanz,
  rueckwirkendeFaellige, RUECKWIRKEND_TEXT,
} from "./logic.js";
import { istRueckwirkend } from "./rueck.js";
import { ablehnungGrundFehler, rueckwirkendFehler } from "./versionierung.js";

const STATI = ["bestaetigt", "abgelehnt", "pendeln"];

/** ⑦ — les deux clés que TOUTE réponse fait bouger. Ciblées (§14.4) : la
 *  semaine concernée, jamais l'application entière. */
const clefs = (tag) => [["bestaetigung", tag || "?"], ["unbestaetigt", tag || "?"]];

/** ④ — l'impact d'une réponse : la semaine du Mitarbeiter est-elle
 *  entièrement verte (c'est elle qui ouvre la porte de la paie), et
 *  combien de minutes comptent maintenant. Calculé ICI, une fois, et
 *  rendu — un écran qui le recalculerait ferait un second chiffre. */
async function wochenWirkung(week, name) {
  if (!week || !name) return [];
  const d = await bestaetigungRepository.list(week.tag);
  const map = wochenStatus(week, d.conf, d.conf2);
  const gruen = legacyProjektion(week, name, map);
  const bilanz = wochenBilanz(week, map);
  return [
    { was: "wochenprojektion", name, alleGruen: gruen,
      text: gruen ? "Woche vollständig bestätigt" : "Woche noch nicht vollständig" },
    { was: "bestaetigte_minuten", minuten: bilanz.minuten,
      text: `${Math.round(bilanz.minuten / 6) / 10} h zählen bestätigt` },
  ];
}

// ------------------------------------------------------------
//  schichtBestaetigen — une Schicht, une réponse
// ------------------------------------------------------------
export const schichtBestaetigen = befehlDefinieren("schichtBestaetigen", {
  bereich: "bestaetigung",
  titel: "Schicht bestätigen / ablehnen / unsicher",

  // ① Deux chemins, deux règles. Le Mitarbeiter répond POUR LUI ; qui
  //    inscrit à la place d'un autre doit en avoir le droit.
  rechte: ({ einsatz, name, drole, stellvertretend }, rechte) => {
    if (stellvertretend) return rechte.fehler("bestaetigung", drole);
    if (!einsatz || clean(einsatz.name) !== clean(name))
      return "diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden";
    return null;
  },

  // ② Ce que le métier interdit, quel que soit le profil.
  pruefen: ({ einsatz, week, status, grund, quelle, stellvertretend, erfasstVon }) => {
    if (!week || !einsatz) return "Schicht oder Woche fehlt";
    if (!STATI.includes(status)) return "Unbekannte Antwort";
    // Un refus fait passer la relance au niveau `ersatz` : l'Einsatzleitung
    // doit remplacer quelqu'un, et sans motif elle ne sait pas quoi chercher.
    const gFehler = ablehnungGrundFehler({ status, grund });
    if (gFehler) return gFehler;
    // ------------------------------------------------------------
    //  03.09.2026 · R09/A13 · A1 — LA PROCURATION EST NOMMÉE, MOTIVÉE ET
    //  SOURCÉE, ICI COMME AUX DEUX AUTRES PORTES.
    //
    //  Ce que cela remplace : le commentaire de la porte de la SEMAINE
    //  (l.123) désigne déjà ce chemin — « l'Einsatzleitung inscrit, Schicht
    //  par Schicht, par `schichtBestaetigen` en stellvertretend (motif et
    //  source exigés) » — mais RIEN ne les exigeait ici. `erfassen` et
    //  `validieren` (repository.js l.376, l.460) appellent tous deux
    //  `rueckwirkendFehler` ; la troisième porte, elle, laissait passer une
    //  inscription rétroactive sans motif, sans canal, et sans le nom de qui
    //  écrit. L'entrée (135) du Wortlaut est pourtant sans réserve : « Motif
    //  obligatoire et canal enregistré, vérifiés là où le retour prend effet,
    //  pas seulement à l'écran. » Le même juge, donc, pour les trois portes.
    //
    //  `erfasstVon` : la l.167 dit « le einsatzplanner peut néanmoins
    //  confirmer à sa place » — à SA place, sous SON nom. Une procuration
    //  anonyme n'est pas une procuration : c'est un automate.
    // ------------------------------------------------------------
    if (stellvertretend) {
      if (!clean(erfasstVon))
        return "Wer trägt nach? Eine stellvertretende Bestätigung braucht den Namen der Einsatzleitung";
      const rFehler = rueckwirkendFehler({ istEinsatzleiter: true, grund, quelle });
      if (rFehler) return rFehler;
    }
    // §3.4 : après la fin de la Schicht, le Mitarbeiter ne répond plus
    // lui-même — seule l'Einsatzleitung inscrit, et elle passe par le
    // chemin « stellvertretend », qui exige motif et source.
    if (!stellvertretend && !selbstAntwortErlaubt(einsatz, week.monday))
      return "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.";
    return null;
  },

  schreiben: ({ week, einsatz, status, grund, quelle, stellvertretend, erfasstVon }) =>
    bestaetigungRepository.antwort({
      tag: week.tag, name: einsatz.name, monday: week.monday,
      schichtKey: sKey(einsatz), status, grund: grund || null,
      quelle: quelle || "app",
      // 03.09.2026 · R09/A13 — QUI signe, quand ce n'est pas le salarié.
      // Sans ces deux champs le repository n'avait qu'un nom à écrire, celui
      // du Mitarbeiter : la ligne de Verlauf d'une inscription par procuration
      // était indistinguable de celle d'une confirmation donnée en personne.
      stellvertretend: !!stellvertretend,
      erfasstVon: stellvertretend ? clean(erfasstVon) : null,
      snap: schnappschuss(einsatz, week.monday),
      alleSchichten: alleSchichtenVon(week, einsatz.name),
      zuweisungId: einsatz.zuweisungId || null,
      baustelle: einsatz.baustelle,
      ziel: { weekTag: week.tag, bi: einsatz.block, tag: einsatz.tag },
    }),

  auswirkungen: ({ week, einsatz }) => wochenWirkung(week, einsatz && einsatz.name),

  // Le repository est le POINT DE PASSAGE UNIQUE du magasin state:conf2 :
  // il trace et il sonne au moment exact où il écrit. Dupliquer ici ferait
  // deux lignes de Verlauf et deux cloches pour un seul fait.
  verlauf: OHNE("écrit par le repository, au point de passage unique du magasin"),
  meldungen: OHNE("émise par le repository, avec le ziel qui ouvre le Kasten concerné"),

  invalidieren: ({ week }) => clefs(week && week.tag),
});

// ------------------------------------------------------------
//  wocheBestaetigen — « Ganze Woche »
// ------------------------------------------------------------
export const wocheBestaetigen = befehlDefinieren("wocheBestaetigen", {
  bereich: "bestaetigung",
  titel: "Ganze Woche bestätigen",

  rechte: OHNE("le Mitarbeiter confirme sa propre semaine ; la sélection ne porte que ses Schichten"),

  pruefen: ({ week, name, faellige }) => {
    if (!week || !clean(name)) return "Woche oder Name fehlt";
    if (!(faellige || []).length) return "nichts zu bestätigen";
    // 02.09.2026 — décision de Wilfrid, les 245 : la porte de la SEMAINE dit
    // le §3.4 comme la porte unitaire (l.74-78). Ce que cela remplace : « ici
    // on ne vérifie que — la liste est-elle vide ? », la règle rétroactive
    // étant laissée au seul hook React. Le Mitarbeiter ne signe pas lui-même
    // une Schicht finie : l'Einsatzleitung inscrit, Schicht par Schicht, par
    // `schichtBestaetigen` en stellvertretend (motif et source exigés).
    if (rueckwirkendeFaellige(faellige).length) return RUECKWIRKEND_TEXT;
    return null;
  },

  schreiben: ({ week, name, faellige }) =>
    bestaetigungRepository.wocheBestaetigen({
      tag: week.tag, name, monday: week.monday, faellige,
      alleSchichten: alleSchichtenVon(week, name),
    }),

  auswirkungen: ({ week, name }) => wochenWirkung(week, name),
  verlauf: OHNE("écrit par le repository (aktion woche_bestaetigt, avec la liste des Schichten)"),
  meldungen: OHNE("émise par le repository vers l'Einsatzplanung"),
  invalidieren: ({ week }) => clefs(week && week.tag),
});

// ------------------------------------------------------------
//  rueckmeldungErfassen / rueckmeldungValidieren — le chemin « à la place »
// ------------------------------------------------------------
export const rueckmeldungErfassen = befehlDefinieren("rueckmeldungErfassen", {
  bereich: "bestaetigung",
  titel: "Antwort des Mitarbeiters erfassen (WhatsApp, Telefon, manuell)",

  rechte: ({ drole }, rechte) => rechte.fehler("bestaetigung", drole),

  // §3.4 : le motif n'est exigé que si le retour couvre une Schicht déjà
  // terminée — sur une Schicht à venir, le Mitarbeiter peut encore
  // répondre lui-même et personne n'écrit à sa place.
  pruefen: ({ week, rueckmeldung }) => {
    if (!week || !rueckmeldung) return "Woche oder Rückmeldung fehlt";
    if (istRueckwirkend(week, rueckmeldung) && !clean(rueckmeldung.grund))
      return "Grund ist Pflicht — eine nachträgliche Bestätigung ohne Grund ist nicht nachvollziehbar";
    // Un refus reste un refus, quelle que soit la porte : celui que
    // l'Einsatzleitung transcrit d'un appel doit porter le motif qu'elle
    // vient d'entendre. Sinon cette saisie serait le contournement de la
    // règle appliquée au Mitarbeiter lui-même.
    const gFehler = ablehnungGrundFehler({ status: rueckmeldung.antwort, grund: rueckmeldung.grund });
    if (gFehler) return gFehler;
    return null;
  },

  schreiben: ({ week, rueckmeldung, drole }) =>
    rueckRepository.erfassen(rueckmeldung, {
      week, istEinsatzleiter: ["master", "chefin", "einsatzleiter"].includes(drole) }),

  auswirkungen: OHNE("rien n'est appliqué à l'erfassen — c'est tout le sens de la file de validation"),
  // 03.09 (midi) : le repository ecrit desormais la ligne whatsapp_rueckmeldung_erfasst.
  verlauf: OHNE("écrit par le repository (aktion whatsapp_rueckmeldung_erfasst) — la validation, elle, écrit la décision"),
  meldungen: OHNE("aucune : le retour attend l'Einsatzleitung, il n'annonce rien encore"),
  invalidieren: ({ week }) => clefs(week && week.tag),
});

export const rueckmeldungValidieren = befehlDefinieren("rueckmeldungValidieren", {
  bereich: "bestaetigung",
  titel: "Rückmeldung validieren — sie zählt dann wie eine App-Bestätigung",

  rechte: ({ drole }, rechte) => rechte.fehler("bestaetigung", drole),
  pruefen: ({ week, id }) => (!week || !id ? "Woche oder Rückmeldung fehlt" : null),

  schreiben: ({ week, id, entschiedenVon }) =>
    rueckRepository.validieren({ id, week, entschiedenVon }),

  // ④ ce que la validation a VRAIMENT fait : ce qui a été appliqué, ce qui
  // a été sauté parce qu'une décision plus récente existait déjà, et l'état
  // de la semaine après coup.
  auswirkungen: async ({ week }, res) => {
    if (!res) return [];
    const w = await wochenWirkung(week, res.rueck && res.rueck.name);
    return [
      { was: "angewendet", anzahl: (res.angewendet || []).length,
        text: `${(res.angewendet || []).length} Schicht(en) übernommen` },
      ...((res.uebersprungen || []).length
        ? [{ was: "uebersprungen", anzahl: res.uebersprungen.length,
          text: `${res.uebersprungen.length} übersprungen — eine neuere Entscheidung gilt` }]
        : []),
      ...w,
    ];
  },

  verlauf: OHNE("écrit par le repository (whatsapp_rueckmeldung_validiert, avec les compteurs)"),
  meldungen: OHNE("la décision se lit dans le tri-état ; aucune cloche neuve à ce stade"),
  invalidieren: ({ week }) => clefs(week && week.tag),
});

/** La projection v1 (state:conf) reste écrite par l'hôte legacy — c'est son
 *  unique écrivain historique. Les commandes RENDENT le résultat dans leurs
 *  impacts (`wochenprojektion`) ; l'hôte n'a plus à le recalculer. */
export const projektionAus = (auswirkungen = []) => {
  const w = (auswirkungen || []).find((a) => a && a.was === "wochenprojektion");
  return w ? !!w.alleGruen : null;
};
export { wKey };
