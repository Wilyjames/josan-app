// ============================================================
//  T27 — LES STATUTS SE LISENT EN CLAIR (fini « in_pruefung »).
//
//  `tt()` est l'identité depuis le 26.10 (la maison ne parle plus
//  qu'allemand) : `tt(a.status)` rend donc le MOT-MACHINE tel quel, et
//  l'homme lit « in_pruefung », « zu_ergaenzen », « rueckgabe_faellig »
//  sur son écran. Le défaut n'est pas la traduction — c'est qu'aucune
//  table ne se tenait entre la base et l'écran.
//
//  UNE table, ici, pour toute la maison. Elle vit dans `gemeinsam/`
//  parce que les statuts traversent les modules (Anträge, Abwesenheit,
//  Verwaltung, Material, Dokumente) : deux tables auraient divergé au
//  premier mot changé — c'est très exactement ce qu'on répare.
//
//  Ce qu'elle N'EST PAS : une seconde liste de statuts. Le vocabulaire
//  reste celui des modules (`ANTRAG_TIMELINE_WORT`, `DIMENSION_LAGEN`…) ;
//  un banc énumère l'accord et rougit à la première divergence.
// ============================================================

/** Les neuf mots canoniques de l'Antrag — recopiés de
 *  `modules/antraege/timeline.js#ANTRAG_TIMELINE_WORT`, et tenus égaux à lui
 *  par un banc (import direct = tout l'écran traîne la logique des Anträge). */
const ANTRAG = {
  beantragt: "Eingereicht",
  kollege: "Wartet auf Kollegen",
  pruefung: "In Prüfung",
  rueckfrage: "Rückfrage",
  genehmigt: "Genehmigt",
  abgelehnt: "Abgelehnt",
  abgezogen: "Umgesetzt",
  umgesetzt: "Im Plan getauscht",
  entfallen: "Entfallen",
};

/** Les deux mots HÉRITÉS que la base porte encore à côté des neuf
 *  (voir `modules/chat/gesendetAnsicht.js`, qui les nomme déjà ainsi). */
const ANTRAG_ALT = {
  eingereicht: "Eingereicht",
  in_pruefung: "In Prüfung",
  storniert: "Storniert",
};

/** Les cinq dimensions du document — mots COURTS de pastille. La PHRASE
 *  complète reste `DIMENSION_SATZ` (lib/dokument/vertrauen.js) : une pastille
 *  n'a pas la place d'une phrase, et la phrase n'est pas un libellé. */
const DOKUMENT_LAGE = {
  entwurf: "Entwurf",
  zu_ergaenzen: "Zu ergänzen",
  freigegeben: "Freigegeben",
  ersetzt: "Ersetzt",
  zone_offen: "Unterschrift offen",
  digital_erfasst: "Digital unterschrieben",
  papier_zu_pruefen: "Papier zu prüfen",
  papier_geprueft: "Papier geprüft",
  zu_senden: "Zu senden",
  app_gesendet: "In der App versendet",
  app_geoeffnet: "In der App geöffnet",
  teilen_angefragt: "Teilen angefragt",
  heruntergeladen: "Heruntergeladen",
  erwartet: "Rückgabe erwartet",
  teilweise_erhalten: "Teilweise zurück",
  vollstaendig_erhalten: "Vollständig zurück",
  zu_pruefen: "Zu prüfen",
  korrektur_angefordert: "Korrektur angefordert",
  angenommen: "Angenommen",
  nicht_gemessen: "Nicht gemessen",
};

/** Les mots-machine des autres listes qui atteignent un écran. */
const WEITERE = {
  in_arbeit: "In Arbeit",
  in_bearbeitung: "In Bearbeitung",
  in_korrektur: "In Korrektur",
  zu_tun: "Zu tun",
  im_einsatz: "Im Einsatz",
  in_reparatur: "In Reparatur",
  rueckgabe_faellig: "Rückgabe fällig",
  laeuft_ab: "Läuft ab",
  nicht_durchgefuehrt: "Nicht durchgeführt",
  nicht_erschienen: "Nicht erschienen",
  nicht_bewertet: "Nicht bewertet",
  nicht_gelesen: "Nicht gelesen",
  nicht_zugeordnet: "Nicht zugeordnet",
  beleg_erhalten: "Beleg erhalten",
  beleg_fehlt: "Beleg fehlt",
  nachweis_erhalten: "Nachweis erhalten",
  unterschrift_ausstehend: "Unterschrift ausstehend",
  annahme_abgelehnt: "Annahme abgelehnt",
  annahme_teilweise: "Teilweise angenommen",
  annahme_voll: "Vollständig angenommen",
  deckung_offen: "Deckung offen",
  aufgabe_offen: "Aufgabe offen",
  kontrolle_offen: "Kontrolle offen",
  zu_genehmigen: "Zu genehmigen",
  pruefung_erwartet: "Prüfung erwartet",
  korrektur_gemeldet: "Korrektur gemeldet",
  datei_fehlt: "Datei fehlt",
  falsche_form: "Falsche Form",
};

/** Les mots-machine à UMLAUT REPLIÉ EN ASCII. Ils ne portent pas de « _ » et
 *  passent donc pour de l'allemand au premier coup d'œil — mais l'homme lit
 *  « geprueft », « verfuegbar », « ueberfaellig ». Même faute, autre forme. */
const ASCII = {
  geprueft: "Geprüft",
  ungeprueft: "Ungeprüft",
  bestaetigt: "Bestätigt",
  unbestaetigt: "Unbestätigt",
  verfuegbar: "Verfügbar",
  nichtverfuegbar: "Nicht verfügbar",
  ueberfaellig: "Überfällig",
  faellig: "Fällig",
  laeuft: "Läuft",
  abgewaehlt: "Abgewählt",
  ausgewaehlt: "Ausgewählt",
  zurueckgezogen: "Zurückgezogen",
  zurueckgegeben: "Zurückgegeben",
  zurueckgenommen: "Zurückgenommen",
  durchgefuehrt: "Durchgeführt",
  ausgefuehrt: "Ausgeführt",
  eingefuehrt: "Eingeführt",
  geloescht: "Gelöscht",
  ungueltig: "Ungültig",
  gueltig: "Gültig",
  vollstaendig: "Vollständig",
  unvollstaendig: "Unvollständig",
  erwuenscht: "Erwünscht",
  gekuendigt: "Gekündigt",
  verspaetet: "Verspätet",
  beschaedigt: "Beschädigt",
  ergaenzt: "Ergänzt",
};

/** LA table. Un mot-machine → le mot que l'homme lit. */
export const STATUS_WORT = Object.freeze({
  ...ANTRAG, ...ANTRAG_ALT, ...DOKUMENT_LAGE, ...WEITERE, ...ASCII,
});

/** Les trois morceaux, nommés, pour les bancs qui énumèrent l'accord. */
export const STATUS_WORT_ANTRAG = Object.freeze({ ...ANTRAG, ...ANTRAG_ALT });
export const STATUS_WORT_DOKUMENT = Object.freeze({ ...DOKUMENT_LAGE });
export const STATUS_WORT_ASCII = Object.freeze({ ...ASCII });

/**
 *  Le mot à AFFICHER pour un statut.
 *
 *  Une clé inconnue revient TELLE QUELLE : on ne déguise jamais un état
 *  qu'on ne connaît pas (règle du n°219 — un acte annonce SON nom), et le
 *  banc `istRohschluessel` la fait rougir là où elle s'affiche.
 *
 *  @param {string} schluessel le mot-machine rangé en base
 *  @param {string} [ersatz] ce qu'on montre quand il n'y a RIEN du tout
 */
export function statusWort(schluessel, ersatz = "—") {
  const k = String(schluessel == null ? "" : schluessel).trim();
  if (!k) return ersatz;
  return STATUS_WORT[k] || k;
}

/**
 *  Un texte affiché EST-IL un mot-machine ?
 *
 *  Deux formes, et elles seules :
 *    · LE SERPENT — `in_pruefung`, `papier_zu_pruefen` : minuscules et
 *      « _ ». Vrai même pour une clé que la table ne connaît pas encore :
 *      aucun mot d'écran allemand ne s'écrit ainsi.
 *    · L'UMLAUT REPLIÉ — `geprueft`, `verfuegbar`, `bestaetigt`. Là, pas de
 *      règle générale possible (`neue`, `Steuer`, `Gruppe` sont de l'allemand
 *      juste) : on s'en tient à la LISTE NOMMÉE de `ASCII` ci-dessus. Elle
 *      grandit avec la table, jamais par devinette.
 *
 *  Ce qui n'en est PAS : un mot allemand ordinaire (« Entwurf », « gesendet »,
 *  « genehmigt »), un nombre, une date, un chemin, une adresse.
 */
const SERPENT = /^[a-z0-9]+(_[a-z0-9]+)+$/;

/** Les clés que l'écran ne doit JAMAIS montrer telles quelles. */
export const ROH_SCHLUESSEL = Object.freeze(new Set([
  ...Object.keys(STATUS_WORT).filter((k) => SERPENT.test(k)),
  ...Object.keys(ASCII),
]));

export function istRohschluessel(text) {
  const t = String(text == null ? "" : text).trim();
  if (!t || t.length < 3) return false;
  return SERPENT.test(t) || ROH_SCHLUESSEL.has(t);
}

/**
 *  Les mots-machine VISIBLES dans un rendu — ce que l'œil LIT, pas ce que le
 *  code écrit.
 *
 *  L'entrée est soit le balisage rendu (`renderToStaticMarkup`), soit un nœud
 *  DOM. Dans les deux cas on ne garde que le TEXTE : les balises partent avec
 *  TOUS leurs attributs, car `class="st-chip in_pruefung"` et
 *  `data-anker="…"` ont le droit de porter la clé — un écran, non.
 *
 *  @param {string|Node} rendu le balisage rendu, ou un conteneur
 *  @returns {string[]} les mots-machine lus, sans doublon, dans l'ordre
 */
export function rohSchluesselImRendu(rendu) {
  let text = "";
  if (rendu && typeof rendu === "object" && typeof rendu.textContent === "string") {
    text = rendu.textContent;
  } else {
    text = String(rendu == null ? "" : rendu)
      .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]*>/g, " ");
  }
  const gefunden = [];
  for (const stueck of text.split(/[\s\u00a0·,;:()[\]{}"'|/\\→←<>]+/)) {
    const w = stueck.replace(/^[.,;:!?…]+|[.,;:!?…]+$/g, "");
    if (istRohschluessel(w) && !gefunden.includes(w)) gefunden.push(w);
  }
  return gefunden;
}
