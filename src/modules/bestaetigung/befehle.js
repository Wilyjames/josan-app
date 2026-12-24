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
import { befehlDefinieren, OHNE } from "../../lib/befehle.js"; import { monatSatz } from "../../lib/monatUngelesen1224.js";
import { clean } from "../../lib/format.js";
// S38 (05.09.2026) : la matrice des domaines, lue — jamais recopiée.
import { darfSchreiben } from "../../lib/roles.js";
import { bestaetigungRepository, rueckRepository } from "./repository.js";
import {
  sKey, wKey, schnappschuss, alleSchichtenVon, selbstAntwortErlaubt,
  wochenStatus, legacyProjektion, wochenBilanz,
  rueckwirkendeFaellige, RUECKWIRKEND_TEXT, wochenAuftraege,
} from "./logic.js";
import { istRueckwirkend } from "./rueck.js"; import { nachVersandNurLesen, NACH_VERSAND_TEXT } from "../einsatzsteuerung/nachVersandStreng.js";
import { ablehnungGrundFehler, rueckwirkendFehler } from "./versionierung.js";
// ============================================================
//  05.09.2026 — S99 · LE REFUS ÉTAIT TRADUIT, ET IL SORTAIT EN ALLEMAND.
//
//  SIGNATURE D'ÉCHEC NOMMÉE PAR S99, mot pour mot : « le refus affiché en
//  allemand à un profil turc ». Osman confirme hors ligne une Schicht du
//  14.09 ; au retour réseau la porte refuse — et la phrase qui arrive sur son
//  téléphone est allemande.
//
//  CE QUI RENDAIT LE DÉFAUT INVISIBLE. Le banc voisin
//  `agenten-axe-r09-a8-sechs-sprachen-der-logik.test.js` mesure que CHAQUE
//  phrase de refus de ce Revier est au dictionnaire dans les cinq langues, et
//  il est VERT : « la dette de R09 est a zero ». Il pèse le DICTIONNAIRE. Il
//  ne pèse pas le CÂBLE. Les phrases partaient d'ici en allemand brut,
//  traversaient `BefehlFehler`, et `App.jsx` les affichait par
//  `toast(err.message)` : la traduction existait, personne ne l'appelait.
//  Une traduction que rien n'appelle n'est pas une traduction.
//
//  LA MAISON A DÉJÀ SA RÈGLE, ÉCRITE AILLEURS : `abschluss/repository.js`
//  (l.17-23) — « la phrase est traduite AU MOMENT DU THROW ». C'est ce que
//  fait ce fichier désormais, aux trois portes. Les fabricants de phrases
//  (`ablehnungGrundFehler`, `rueckwirkendFehler`, `RUECKWIRKEND_TEXT`)
//  restent ALLEMANDS : ils sont les CLEFS, et le banc A8 les lit comme
//  telles. On traduit à la sortie, jamais à la source.
//
//  QUATRE PHRASES N'ONT PAS ENCORE LEURS CINQ LANGUES (« Schicht oder Woche
//  fehlt », « Woche oder Name fehlt », « nichts zu bestätigen », « Woche oder
//  Rückmeldung fehlt ») : `tt()` les rend alors telles quelles — le câble est
//  posé, le dictionnaire suivra (rendu i18n_manquant, S99).
// ============================================================
import { tt } from "../../i18n.js"; import { dayDate, monthKey } from "../../lib/dates.js";

const STATI = ["bestaetigt", "abgelehnt", "pendeln"];

// ------------------------------------------------------------
//  LAUF 4 · ma-erreichbarkeit · D6 (06.11.2026) — LE MOTIF D'UN REFUS, EN CODE.
//  Le texte du refus est traduit (tt) et peut nommer des personnes ; la charge
//  utile ne garde que le code, reconnu sur la phrase-clé allemande ET sur sa
//  traduction courante. L'acteur de l'entrée reste celui du journal d'audit
//  (la personne qui fait le geste — décision de la coordination, tour 2).
// ------------------------------------------------------------
const MOTIVE = [
  ["schicht_vorbei", "Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung."],
  ["schicht_vorbei", RUECKWIRKEND_TEXT],
  ["andere_person", "diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden"],
  ["grund_fehlt", "Ablehnungsgrund ist Pflicht — ohne Grund kann die Einsatzleitung keinen passenden Ersatz suchen"],
  ["schicht_fehlt", "Schicht oder Woche fehlt"],
  ["unbekannte_antwort", "Unbekannte Antwort"],
  ["vertretung_ohne_name", "Wer trägt nach? Eine stellvertretende Bestätigung braucht den Namen der Einsatzleitung"],
];
export function ablehnungsMotiv(schritt, text) {
  const t = String(text || "");
  for (const [code, satz] of MOTIVE) if (t === satz || t === tt(satz)) return code;
  //  Tour 2 : les gardes du magasin (repository.js, antwortRechtFehler) écrivent
  //  une phrase qui NOMME les personnes — on la reconnaît à son début.
  if (t.startsWith("Nur die eigene Schicht")) return "andere_person";
  if (t.startsWith("Keine Berechtigung")) return "keine_berechtigung";
  if (schritt === "rechte") return "keine_berechtigung";
  if (schritt === "schreiben") return "schreiben_fehlgeschlagen";
  return "sonstiges";
}
const ablehnungsEintrag = ({ befehl, week, status, stellvertretend, drole }, schritt, text) => {
  const motiv = ablehnungsMotiv(schritt, text);
  return { aktion: "bestaetigung_verweigert", domaene: "bestaetigung",
    rolle: drole ? String(drole) : null, grund: motiv,
    ref: { tag: (week && week.tag) || null },
    details: { befehl, schritt, motiv, status: STATI.includes(status) ? status : null,
      stellvertretend: !!stellvertretend } };
};

/** ⑦ — les deux clés que TOUTE réponse fait bouger. Ciblées (§14.4) : la
 *  semaine concernée, jamais l'application entière. */
const clefs = (tag) => [["bestaetigung", tag || "?"], ["unbestaetigt", tag || "?"]];

/** ④ — l'impact d'une réponse : la semaine du Mitarbeiter est-elle
 *  entièrement verte (c'est elle qui ouvre la porte de la paie), et
 *  combien de minutes comptent maintenant. Calculé ICI, une fois, et
 *  rendu — un écran qui le recalculerait ferait un second chiffre. */
async function wochenWirkung(week, name, { ohneProjektion = false } = {}) {
  if (!week || !name) return [];
  const d = await bestaetigungRepository.list(week.tag);
  // 12.10.2026 — après un RETOUR ARRIÈRE, la marque v1 « semaine verte » que
  // la décision avait fait poser est plus récente que les entrées remises en
  // place : le last-write-wins la ferait gagner, et l'homme resterait vert.
  // On juge donc la semaine sur le tri-état seul ; l'écran retire ou garde la
  // marque selon ce verdict (`projiziere`, son unique écrivain).
  const conf = ohneProjektion ? { ...d.conf } : d.conf;
  if (ohneProjektion) delete conf[wKey(week.tag, name)];
  const map = wochenStatus(week, conf, d.conf2);
  const gruen = legacyProjektion(week, name, map);
  const bilanz = wochenBilanz(week, map);
  return [
    { was: "wochenprojektion", name, alleGruen: gruen,
      text: gruen ? "Woche vollständig bestätigt" : "Woche noch nicht vollständig" },
    // 16.10.2026 · BUGS-947 S095-4 — LE NOMBRE PARLE ALLEMAND. Le texte se
    // bâtissait avec un nombre JS : 450 minutes donnaient « 7.5 h zählen
    // bestätigt », point décimal anglais, dans une interface allemande. La
    // maison écrit ses décimales en de-DE partout ailleurs.
    { was: "bestaetigte_minuten", minuten: bilanz.minuten,
      text: `${(bilanz.minuten / 60).toLocaleString("de-DE", { maximumFractionDigits: 1 })} h zählen bestätigt` },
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
  // ------------------------------------------------------------
  //  05.09.2026 · S38 — LE DOMAINE EST RÉGLABLE, ET LES TROIS PORTES DE CE
  //  FICHIER L'IGNORAIENT.
  //
  //  `rechte.fehler("bestaetigung", drole)` — sans le troisième argument. La
  //  Geschäftsführung ajoute `teamleiter` au domaine « Bestätigungen
  //  (stellvertretend) » dans Stammdaten → Schreibrechte : le réglage
  //  s'écrit, le Verlauf le note (`recht-geaendert:bestaetigung`)… et aucune
  //  porte ne le relit. Le Teamleiter restait refusé après le F5 — un droit
  //  accordé n'ouvrait rien, et le retrait du droit n'enlevait rien non plus.
  //  C'est EXACTEMENT le défaut que Proprietaire a tranché le 02.09 pour le
  //  domaine `abschluss` (MonatsAbschluss.jsx l.83-89 : « elle rendait la
  //  matrice réglable pour rien ») ; il vivait encore ici.
  //
  //  `schreibRechte` voyage désormais dans le contexte de la commande, comme
  //  `drole` : l'écran le passe, la porte le lit. Absent (banc, appelant
  //  ancien), `schreibRollen` retombe sur le standard — le comportement
  //  d'avant, mot pour mot.
  // ------------------------------------------------------------
  rechte: ({ einsatz, name, drole, stellvertretend, schreibRechte = null }, rechte) => {
    if (stellvertretend) return rechte.fehler("bestaetigung", drole, schreibRechte);
    if (!einsatz || clean(einsatz.name) !== clean(name))
      return tt("diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden");
    return null;
  },

  // ② Ce que le métier interdit, quel que soit le profil.
  pruefen: async ({ einsatz, week, status, grund, quelle, stellvertretend, erfasstVon }) => {
    if (!week || !einsatz) return tt("Schicht oder Woche fehlt");
    if (!STATI.includes(status)) return tt("Unbekannte Antwort");
    // Un refus fait passer la relance au niveau `ersatz` : l'Einsatzleitung
    // doit remplacer quelqu'un, et sans motif elle ne sait pas quoi chercher.
    const gFehler = ablehnungGrundFehler({ status, grund });
    if (gFehler) return tt(gFehler);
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
        return tt("Wer trägt nach? Eine stellvertretende Bestätigung braucht den Namen der Einsatzleitung");
      const rFehler = rueckwirkendFehler({ istEinsatzleiter: true, grund, quelle });
      if (rFehler) return tt(rFehler); const { abschlussRepository } = await import("../abschluss/repository.js"); const mon = monthKey(dayDate(week.monday, einsatz.tag)); if (mon && await abschlussRepository.istGeschlossen(mon)) return monatSatz(tt("Monat abgeschlossen: keine Änderung mehr möglich."));   // AUDIT2-1113 A2-gestes-03 : la procuration ne rouvre pas un mois clos
    }
    // §3.4 : après la fin de la Schicht, le Mitarbeiter ne répond plus
    // lui-même — seule l'Einsatzleitung inscrit, et elle passe par le
    // chemin « stellvertretend », qui exige motif et source.
    if (!stellvertretend && !selbstAntwortErlaubt(einsatz, week.monday))
      return tt("Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung.");
    return !stellvertretend && status === "bestaetigt" && nachVersandNurLesen(week, einsatz) ? tt(NACH_VERSAND_TEXT) : null;   // 12.11 : à "an", le refus du serveur (42501, 20261111430000) dit ici, avant l'appel
  },

  //  LAUF 4 · D6 — le refus, journalisé : la charge utile est un CODE de
  //  motif, l'étape, le statut demandé, la semaine (ni le nom de la Schicht, ni
  //  maId, ni le texte libre tapé) ; l'acteur est celui du journal d'audit.
  ablehnung: (ctx, schritt, text) => ablehnungsEintrag(ctx, schritt, text),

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
      // 477 : l'identifiant EFFECTIF de la personne (clause 436), pour que la
      // cloche « bitte bestätigen » de CETTE Schicht tombe avec la réponse.
      maId: einsatz.maId || null,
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
    if (!week || !clean(name)) return tt("Woche oder Name fehlt");
    if (!(faellige || []).length) return tt("nichts zu bestätigen");
    // 02.09.2026 — décision de Proprietaire, les 245 : la porte de la SEMAINE dit
    // le §3.4 comme la porte unitaire (l.74-78). Ce que cela remplace : « ici
    // on ne vérifie que — la liste est-elle vide ? », la règle rétroactive
    // étant laissée au seul hook React. Le Mitarbeiter ne signe pas lui-même
    // une Schicht finie : l'Einsatzleitung inscrit, Schicht par Schicht, par
    // `schichtBestaetigen` en stellvertretend (motif et source exigés).
    if (rueckwirkendeFaellige(faellige).length) return tt(RUECKWIRKEND_TEXT);
    return null;
  },

  ablehnung: (ctx, schritt, text) => ablehnungsEintrag(ctx, schritt, text),   // LAUF 4 · D6

  // LAUF 4 · M3 : `name` est le nom de la CELLULE (clé conf2) ; `maId`, celui
  // de la session — la porte du magasin s'en sert quand les deux noms divergent.
  schreiben: ({ week, name, faellige, maId = null }) =>
    bestaetigungRepository.wocheBestaetigen({
      tag: week.tag, name, monday: week.monday, faellige, maId: maId || null,
      alleSchichten: alleSchichtenVon(week, name, maId),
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

  // S38 (05.09.2026) : la surcharge réglée dans Schreibrechte — voir le
  // commentaire de `schichtBestaetigen` ci-dessus.
  rechte: ({ drole, schreibRechte = null }, rechte) => rechte.fehler("bestaetigung", drole, schreibRechte),

  // §3.4 : le motif n'est exigé que si le retour couvre une Schicht déjà
  // terminée — sur une Schicht à venir, le Mitarbeiter peut encore
  // répondre lui-même et personne n'écrit à sa place.
  pruefen: ({ week, rueckmeldung }) => {
    if (!week || !rueckmeldung) return tt("Woche oder Rückmeldung fehlt");
    if (istRueckwirkend(week, rueckmeldung) && !clean(rueckmeldung.grund))
      return tt("Grund ist Pflicht — eine nachträgliche Bestätigung ohne Grund ist nicht nachvollziehbar");
    // Un refus reste un refus, quelle que soit la porte : celui que
    // l'Einsatzleitung transcrit d'un appel doit porter le motif qu'elle
    // vient d'entendre. Sinon cette saisie serait le contournement de la
    // règle appliquée au Mitarbeiter lui-même.
    const gFehler = ablehnungGrundFehler({ status: rueckmeldung.antwort, grund: rueckmeldung.grund });
    if (gFehler) return tt(gFehler);
    return null;
  },

  // 05.09.2026 · S38 — LA TROISIÈME COPIE DU DOMAINE, ET LA PLUS SOURNOISE.
  // `["master","chefin","einsatzleiter"]` écrit ici en dur : c'est la liste
  // STANDARD de `SCHREIB_BEREICHE.bestaetigung`, recopiée. Un Teamleiter à qui
  // la Geschäftsführung venait d'accorder le domaine franchissait la porte des
  // droits (ci-dessus) et se faisait refuser DEUX LIGNES PLUS BAS par
  // `rueckwirkendFehler` — « nach Schichtende kann nur der Einsatzleiter
  // nachtragen » —, un refus qui ne parlait plus du droit qu'il avait. Une
  // règle recopiée est une règle qui se contredira : on lit la matrice.
  schreiben: ({ week, rueckmeldung, drole, schreibRechte = null, nachConf2 = false }) =>
    rueckRepository.erfassen(rueckmeldung, {
      week, istEinsatzleiter: darfSchreiben("bestaetigung", drole, schreibRechte), ...(nachConf2 ? { nachConf2: true } : {}) }),   // LOHN 18.11 ticket M3 (b) : `nachConf2` vient de la saisie de l'écran (UnbestaetigtBoard.erfasse)

  auswirkungen: OHNE("rien n'est appliqué à l'erfassen — c'est tout le sens de la file de validation"),
  // 03.09 (midi) : le repository ecrit desormais la ligne whatsapp_rueckmeldung_erfasst.
  verlauf: OHNE("écrit par le repository (aktion whatsapp_rueckmeldung_erfasst) — la validation, elle, écrit la décision"),
  meldungen: OHNE("aucune : le retour attend l'Einsatzleitung, il n'annonce rien encore"),
  invalidieren: ({ week }) => clefs(week && week.tag),
});

export const rueckmeldungValidieren = befehlDefinieren("rueckmeldungValidieren", {
  bereich: "bestaetigung",
  titel: "Rückmeldung validieren — sie zählt dann wie eine App-Bestätigung",

  // S38 (05.09.2026) : la surcharge réglée dans Schreibrechte — même raison.
  rechte: ({ drole, schreibRechte = null }, rechte) => rechte.fehler("bestaetigung", drole, schreibRechte),
  pruefen: ({ week, id }) => (!week || !id ? tt("Woche oder Rückmeldung fehlt") : null),

  // 12.10.2026 — `maId` : la cloche « Bitte bestätigen » du Mitarbeiter tombe
  // avec la décision (Wortlaut 477). L'écran le connaît (Stammdaten), pas le magasin.
  schreiben: ({ week, id, entschiedenVon, maId = null }) =>
    rueckRepository.validieren({ id, week, entschiedenVon, maId }),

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

// ------------------------------------------------------------
//  12.10.2026 — rueckmeldungZuruecknehmen : le chemin retour d'une décision
//  de l'Einsatzleitung (Proprietaire : « le chemin retour doit pouvoir se faire »).
//  Même domaine que valider : qui décide peut revenir sur sa décision.
// ------------------------------------------------------------
export const rueckmeldungZuruecknehmen = befehlDefinieren("rueckmeldungZuruecknehmen", {
  bereich: "bestaetigung",
  titel: "Entscheidung zurücknehmen",

  rechte: ({ drole, schreibRechte = null }, rechte) => rechte.fehler("bestaetigung", drole, schreibRechte),
  pruefen: ({ week, id }) => (!week || !id ? tt("Woche oder Rückmeldung fehlt") : null),

  schreiben: ({ week, id, entschiedenVon, grund }) =>
    rueckRepository.zuruecknehmen({ id, week, entschiedenVon, grund }),

  // ④ ce que le retour a VRAIMENT remis, ce qu'il a laissé (une réponse plus
  // récente existe), et la semaine après coup — le vert se recalcule ici.
  auswirkungen: async ({ week }, res) => {
    if (!res) return [];
    const w = await wochenWirkung(week, res.rueck && res.rueck.name, { ohneProjektion: true });
    return [
      { was: "wiederhergestellt", anzahl: (res.wiederhergestellt || []).length,
        text: `${(res.wiederhergestellt || []).length} Schicht(en) zurückgesetzt` },
      ...((res.uebersprungen || []).length
        ? [{ was: "uebersprungen", anzahl: res.uebersprungen.length,
          text: `${res.uebersprungen.length} übersprungen — eine neuere Entscheidung gilt` }]
        : []),
      ...w,
    ];
  },

  verlauf: OHNE("écrit par le repository (whatsapp_rueckmeldung_zurueckgenommen, avec les compteurs)"),
  meldungen: OHNE("la décision reprise se lit dans le tri-état ; aucune cloche neuve"),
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

// ------------------------------------------------------------
//  HOTFIX 10.11.2026 — ablehnungKorrigieren : UNE ABLEHNUNG SE CORRIGE.
//
//  Proprietaire, mot pour mot : « lorsque quelqu'un a abgelehnt une Schicht dans
//  son app et après est quand même allé travailler, ce n'est plus possible par
//  l'Einsatzleiter de corriger son Ablehnung, et quand on clique qu'il a
//  durchgeführt la Schicht ses heures ne sont pas comptées ».
//
//  LA CAUSE DES HEURES. La porte de la paie (`torBestaetigt`, lib/woche.js)
//  ne laisse compter qu'une Schicht « bestätigt » ; le constat
//  « durchgeführt » ne la remplace pas (décision W3 du 27.10 : le Konstat
//  reste permis, la paie suit la confirmation). Un refus restait donc un
//  refus, quel que soit le constat.
//
//  LA CAUSE DU GESTE MANQUANT. Le seul chemin vers « bestätigt » pour une
//  Schicht refusée passait par « Rückmeldung erfassen » (la transcription
//  d'une réponse WhatsApp), et seulement tant que le refus figurait dans
//  « Wer hat nicht bestätigt » : un refus déjà tenu « entschieden » (inscrit
//  en Vertretung, rueck.js `abgelehntEntschieden`) en sortait, et la seule
//  action de la liste « Entschieden » est « Rückgängig » — qui REMET l'état
//  d'avant, jamais « bestätigt ». L'écran de la Durchführung, où l'on clique
//  « Durchgeführt », disait « nicht bestätigt » sans offrir de geste.
//
//  LA CORRECTION : le chemin « stellvertretend » de la porte unitaire (motif,
//  source et nom de qui écrit, déjà exigés), réservé à une Schicht DONT LE
//  STATUT COURANT EST « abgelehnt ». Même domaine que les autres procurations
//  (« Bestätigungen (stellvertretend) ») — aucun droit ajouté. Le refus et son
//  motif restent : dans l'entrée (`ablehnung_korrigiert`, repository.js) et
//  au Verlauf (la ligne du refus d'origine + celle de la correction, qui et
//  quand). Le Mitarbeiter, lui, garde sa règle : après la Schicht, il ne
//  répond plus lui-même (`schichtBestaetigen.pruefen`).
// ------------------------------------------------------------
export const ablehnungKorrigieren = befehlDefinieren("ablehnungKorrigieren", {
  bereich: "bestaetigung",
  titel: "Ablehnung korrigieren — Schicht nachträglich bestätigen",

  rechte: ({ drole, schreibRechte = null }, rechte) => rechte.fehler("bestaetigung", drole, schreibRechte),

  pruefen: async ({ week, einsatz, grund, quelle, erfasstVon }) => {
    if (!week || !einsatz) return tt("Schicht oder Woche fehlt");
    if (!clean(grund))
      return tt("Grund ist Pflicht — eine nachträgliche Bestätigung ohne Grund ist nicht nachvollziehbar");
    const rFehler = rueckwirkendFehler({ istEinsatzleiter: true, grund, quelle });
    if (rFehler) return tt(rFehler);
    if (!clean(erfasstVon))
      return tt("Wer trägt nach? Eine stellvertretende Bestätigung braucht den Namen der Einsatzleitung");
    // Le statut se relit AU MAGASIN, pas à l'écran : une correction ne vise
    // qu'un refus qui est encore un refus.
    const d = await bestaetigungRepository.list(week.tag);
    const jetzt = wochenStatus(week, d.conf, d.conf2).get(einsatz.id);
    if (!jetzt || jetzt.st !== "abgelehnt")
      return tt("Diese Schicht ist nicht abgelehnt — es gibt nichts zu korrigieren");
    // Un mois clos ne bouge plus (même garde que le retrait d'un jour,
    // App.jsx `tagRuecknahme`) : la paie de ce mois est déjà partie.
    const { abschlussRepository } = await import("../abschluss/repository.js");
    const mon = monthKey(dayDate(week.monday, einsatz.tag));
    if (mon && await abschlussRepository.istGeschlossen(mon))
      return monatSatz(tt("Monat abgeschlossen: keine Änderung mehr möglich."));
    return null;
  },

  schreiben: ({ week, einsatz, grund, quelle, erfasstVon }) =>
    bestaetigungRepository.antwort({
      tag: week.tag, name: einsatz.name, monday: week.monday,
      schichtKey: sKey(einsatz), status: "bestaetigt", grund: clean(grund),
      quelle, stellvertretend: true, erfasstVon: clean(erfasstVon),
      snap: schnappschuss(einsatz, week.monday),
      alleSchichten: alleSchichtenVon(week, einsatz.name),
      zuweisungId: einsatz.zuweisungId || null,
      maId: einsatz.maId || null,
      baustelle: einsatz.baustelle,
      ziel: { weekTag: week.tag, bi: einsatz.block, tag: einsatz.tag },
    }),

  auswirkungen: ({ week, einsatz }) => wochenWirkung(week, einsatz && einsatz.name),

  verlauf: OHNE("écrit par le repository (schicht_bestaetigt, vorher abgelehnt, avec le motif du refus corrigé)"),
  meldungen: OHNE("émise par le repository, avec le ziel qui ouvre le Kasten concerné"),
  invalidieren: ({ week }) => [...clefs(week && week.tag), ["durchfuehrung"]],
});

//  LAUF 4 · ma-erreichbarkeit · M3 (décision de la coordination, 06.11) —
//  « Ganze Woche bestätigen » pour une personne trouvée par maId : une
//  écriture par nom de CELLULE, sous wKey(tag, nom de la cellule) — jamais le
//  nom de la session. Dispo, Lohn, rappels D4, projection droits-fuites et
//  le miroir des semaines confirmées (namens_schluessel du KV) relisent ainsi la
//  Bestätigung sous la clé qu'ils cherchent déjà. `eigene` : les Schichten
//  fällig de la personne, { name (cellule), schichtKey, snap, maId }. `beiProjektion(gruen, zelle)` :
//  la projection v1 de chaque clé, pour l'hôte legacy.
// ------------------------------------------------------------
//  Tour 3 (R6) — la réponse UNITAIRE : la projection v1 (state:conf) se pose
//  sous le nom de la CELLULE répondue (einsatz.name), jamais sous celui de la
//  session. Rend [gruen, nom de cellule] pour l'hôte, ou null.
export function antwortProjektion(auswirkungen, einsatz) {
  const gruen = projektionAus(auswirkungen);
  return gruen == null ? null : [gruen, einsatz && einsatz.name];
}

export async function wocheNachZellenBestaetigen({ week, eigene, maId = null, beiProjektion = null }) {
  let n = 0;
  for (const { name: zelle, faellige } of wochenAuftraege(eigene || [])) {
    const { auswirkungen } = await wocheBestaetigen({ week, name: zelle, faellige, maId: maId || null });
    const gruen = projektionAus(auswirkungen);
    if (beiProjektion && gruen != null) beiProjektion(gruen, zelle);
    n += faellige.length;
  }
  return n;
}
