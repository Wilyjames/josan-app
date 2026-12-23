// ============================================================
//  LE BEIFAHRER DU MITARBEITER — une à trois phrases, sur SON onglet
//  (SMART, concept V2 §5 ligne 1 ; le dernier profil sans sa couche).
//
//  07.10.2026. Les quinze profils de bureau ont leur bande « Josan denkt mit ».
//  Le Mitarbeiter, qui est le plus nombreux et le plus pressé, n'avait rien :
//  il ouvrait son téléphone et devait chercher lui-même ce qui le concernait.
//
//  CE QUE CE FICHIER FAIT, ET SA LIMITE. Il assemble, pour l'onglet affiché,
//  une à trois phrases à partir de ce que la maison SAIT DÉJÀ : les points de
//  sa Mappe (`mappeKopf`, la file commune filtrée sur lui), ses pièces qui
//  expirent (la Vorschau restreinte, `vorschauMitarbeiter.js`) et ses demandes
//  en attente (`antragOffen`, le juge de la maison, jamais une liste refaite).
//  Il ne calcule aucun fait neuf : un fait neuf aurait sa propre règle, dans
//  la file, et c'est là qu'il devrait naître.
//
//  TROIS ÉTATS, ET UNE PHRASE POUR LE TROISIÈME. Une source non lue ne donne
//  pas « rien à signaler » : elle donne une phrase qui dit qu'elle n'a pas été
//  lue. C'est la seule façon de distinguer un calme d'un silence.
//
//  AUCUN NOMBRE DANS UN TEXTE. Les phrases sont des clés de traduction ; ce
//  qui varie (les noms, les pièces) voyage dans `namen`.
// ============================================================
import { clean } from "../format.js";
import { mappeKopf } from "../kompass.js";
import { ABLAUF_STAND } from "../vorschauAblauf.js";
import { antragOffen, antragWartetAufEntscheidung } from "../../modules/antraege/logic.js";

const txt = (v) => clean(v == null ? "" : String(v));
const nk = (v) => txt(v).toLowerCase();

/** Les onglets du Mitarbeiter, ceux de son écran et pas d'autres. */
export const MA_TABS = Object.freeze(["heute", "plan", "stunden", "material", "antr"]);

/** La règle de la file, et l'onglet où l'on peut y faire quelque chose. Une
 *  règle qui n'a pas d'onglet chez lui ne paraît que sur « heute », qui est sa
 *  page d'arrivée : elle n'est pas perdue, elle n'est pas rangée ailleurs. */
export const REGEL_TAB = Object.freeze({
  schicht_unbestaetigt: "plan",
  einweisung_fehlt: "heute",
  material_nicht_bereit: "material",
  ln_fehlt: "heute",
  pflicht_vor_einsatz: "heute",
  nachweis_laeuft_ab: "heute",
});

/** Les phrases de ce fichier, en allemand ; l'écran les traduit. Aucune ne
 *  porte de nombre ni de nom : ce qui varie est dans `namen`. */
export const BEIFAHRER_TEXT = Object.freeze({
  VORSCHAU_ABGELAUFEN: "Eine deiner Unterlagen ist abgelaufen.",
  VORSCHAU_BALD: "Eine deiner Unterlagen läuft bald ab.",
  VORSCHAU_UNBEKANNT: "Bei einer deiner Unterlagen ist die Gültigkeit unbekannt.",
  ANTRAG_OFFEN: "Ein Antrag von dir wartet noch auf eine Antwort.",
  FILE_NICHT_GELESEN: "Die gemeinsame Warteschlange wurde nicht gelesen.",
  VORSCHAU_NICHT_GELESEN: "Deine Unterlagen wurden nicht gelesen.",
  ANTRAEGE_NICHT_GELESEN: "Deine Anträge wurden nicht gelesen.",
});

/** Une phrase du Beifahrer : la dimension qui la produit, le texte, les noms
 *  qui varient, et l'onglet où l'on agit. */
const satz = (dimension, text, namen, tab) =>
  ({ dimension, text, namen: Array.isArray(namen) ? namen.filter(Boolean) : [], aktion: { tab } });

/** Les demandes de cette personne qui attendent encore une réponse. `null`
 *  quand la liste n'a pas été lue — et `null` n'est pas « aucune demande ».
 *
 *  BUGS-947/S081-8 — DEUX HOMONYMES NE SONT PAS LA MÊME PERSONNE. Le filtre ne
 *  comparait que le NOM, alors que l'Antrag porte `mitarbeiterId` et que la
 *  coque passe `{ name, maId }` (App.jsx l.19537) : deux Mitarbeiter qui
 *  s'appellent pareil lisaient chacun les demandes de l'autre dans leur bande.
 *  L'identifiant tranche dès que les DEUX côtés en ont un ; le nom ne sert plus
 *  que là où il manque (une demande ancienne sans `mitarbeiterId`, ou une
 *  personne donnée sous forme de simple chaîne, comme au banc). */
export function offeneAntraege(antraege, person) {
  if (!Array.isArray(antraege)) return null;
  const istObjekt = person && typeof person === "object";
  const id = txt(istObjekt ? (person.maId ?? person.id) : "");
  const name = nk(istObjekt ? person.name : person);
  if (!id && !name) return [];
  return antraege.filter((a) => {
    // 04.11.2026 · AUD-D06-G2-011 — `antragOffen` est le juge des demandes
    // « sonstige » (un Vorschuss genehmigt attend encore sa retenue). Une
    // ABSENCE (Urlaub, Krank) accordée est tranchée : « krank +2 » annonçait
    // comme en attente une Krankmeldung que la liste montrait GENEHMIGT.
    if (a && ABWESENHEIT_TYPEN.has(a.typ)) return ABWESENHEIT_OFFEN.has(txt(a.status)) && wer(a);
    if (!a || !antragOffen(a.status)) return false;
    return wer(a);
  });
  function wer(a) {
    const aId = txt(a.mitarbeiterId);
    if (id && aId) return aId === id;
    return !!name && nk(a.name) === name;
  }
}
const ABWESENHEIT_TYPEN = new Set(["urlaub", "krank", "abwesend"]);
const ABWESENHEIT_OFFEN = new Set(["eingereicht", "in_pruefung", "rueckfrage", "offen", "beantragt"]);
/** AUD-D06-G2-011 — le NOM d'un type d'Antrag, jamais le code (« krank »). */
const ANTRAG_TYP_NAME = { urlaub: "Urlaub", krank: "Krankmeldung", abwesend: "Abwesenheit",
  tausch: "Schicht-Tausch", vorschuss: "Vorschuss" };
export const antragTypName = (typ) => ANTRAG_TYP_NAME[txt(typ)] || txt(typ);

/**
 *  LES PHRASES DE L'ONGLET AFFICHÉ.
 *
 *  @param p.data      les données de l'hôte (`antraege` y est lu, s'il y est)
 *  @param p.person    la personne qui regarde
 *  @param p.welt      le monde de la file (pour `mappeKopf`)
 *  @param p.vorschau  la Vorschau RESTREINTE (`vorschauFuerPerson`), ou `null`
 *  @param p.tab       l'onglet affiché
 *  @param p.max       combien de phrases au plus (trois par défaut : une bande
 *                     qui en dit plus n'est plus lue)
 *  @returns `[{ dimension, text, namen, aktion }]` — jamais `null` : quand
 *           rien n'a été lu, la liste porte les phrases qui le disent.
 */
export function beifahrerMitarbeiter({
  data = null, person = null, welt = null, vorschau = null, tab = "heute", max = 3,
} = {}) {
  const name = txt(person && typeof person === "object" ? person.name : person);
  const derTab = MA_TABS.includes(txt(tab)) ? txt(tab) : "heute";
  const alle = [];

  // ① SA MAPPE : les points de la file qui le concernent, lui et ses vacations.
  const kopf = mappeKopf(welt, { person: name });
  if (!kopf.gelesen) {
    alle.push(satz("kompass", BEIFAHRER_TEXT.FILE_NICHT_GELESEN, [], "heute"));
  } else {
    for (const p of kopf.punkte) {
      //  LE TEXTE VIENT DE LA FILE, mot pour mot : c'est elle qui a écrit le
      //  fait, et le réécrire ici le ferait diverger au premier correctif.
      alle.push(satz("kompass", txt(p.text), [p.baustelle, p.person].filter(Boolean),
        REGEL_TAB[txt(p.regel)] || "heute"));
    }
  }

  // ② SES PIÈCES : la Vorschau restreinte. Non lue, on le dit.
  if (!vorschau || !Array.isArray(vorschau.dossiers)) {
    alle.push(satz("vorschau", BEIFAHRER_TEXT.VORSCHAU_NICHT_GELESEN, [], "heute"));
  } else {
    // MA-2 (23.12.2026) : ABGELAUFEN se juge au jour de la SCHICHT (30 jours) ; une pièce encore valable aujourd'hui « läuft bald ab ».
    // La même pièce lue deux fois (Nachweis et Akte) ne se dit qu'une fois.
    const heuteIso = txt(vorschau.horizont && vorschau.horizont.von), gesagt = new Set();
    const sage = (text, stueck) => { const k = `${text}|${stueck}`; if (stueck && gesagt.has(k)) return; gesagt.add(k); alle.push(satz("vorschau", text, [stueck], "heute")); };
    for (const d of vorschau.dossiers) {
      const stand = txt(d && d.stueck && d.stueck.stand);
      const stueck = txt(d && d.stueck && d.stueck.name);
      const bis = txt(d && d.stueck && d.stueck.gueltigBis);
      if (stand === ABLAUF_STAND.ABGELAUFEN) {
        sage(heuteIso && bis && bis >= heuteIso ? BEIFAHRER_TEXT.VORSCHAU_BALD : BEIFAHRER_TEXT.VORSCHAU_ABGELAUFEN, stueck);
      } else if (stand === ABLAUF_STAND.UNBEKANNT) {
        sage(BEIFAHRER_TEXT.VORSCHAU_UNBEKANNT, stueck);
      } else if (d && d.stueck && d.stueck.befristet) {
        //  Une pièce VALABLE qui entre dans l'horizon de la Vorschau est une
        //  pièce qui expire bientôt : l'horizon est déjà la borne, on ne
        //  recompte pas les jours ici.
        sage(BEIFAHRER_TEXT.VORSCHAU_BALD, stueck);
      }
    }
  }

  // ③ SES DEMANDES : le juge de la maison, et rien d'autre.
  const antraege = offeneAntraege(data && data.antraege, person);
  if (antraege === null) {
    alle.push(satz("assistent", BEIFAHRER_TEXT.ANTRAEGE_NICHT_GELESEN, [], "antr"));
  } else {
    // AUD-D20-G5-005 (04.11.2026) : la phrase dit « wartet noch auf eine Antwort » — une demande genehmigt a sa réponse.
    // AUD-D06-G2-011 : le type se dit par son nom (« Krankmeldung »), jamais par le code.
    for (const a of antraege) if (antragWartetAufEntscheidung(a.status)) alle.push(satz("assistent", BEIFAHRER_TEXT.ANTRAG_OFFEN, [antragTypName(a.typ)], "antr"));
  }

  //  L'ONGLET AFFICHÉ D'ABORD, puis ce qui presse ailleurs : une personne qui
  //  regarde ses heures doit voir d'abord ses heures, mais on ne lui cache pas
  //  qu'une pièce est périmée. Et jamais plus de `max` : au-delà, on ne lit
  //  plus une bande, on la saute.
  const hier = alle.filter((s) => s.aktion.tab === derTab);
  const anderswo = alle.filter((s) => s.aktion.tab !== derTab);
  return [...hier, ...anderswo].slice(0, Math.max(1, Number(max) || 3));
}

/**
 *  LA MÊME CHOSE, À LA FORME DE LA BANDE « JOSAN DENKT MIT » (JosanBand).
 *
 *  Le Mitarbeiter n'a pas de Kompass et ses gestes sont des ONGLETS, pas des
 *  vues : `aktion.view` porte donc l'onglet, et la coque le passe à `setTab`.
 *  Jamais `gelesen: false` : quand une source n'a pas été lue, la phrase qui le
 *  dit est déjà dans la liste (c'est la règle de `beifahrerMitarbeiter`), et une
 *  bande « nicht gelesen » par-dessus la dirait deux fois.
 */
// 09.11 MA-DESIGN-2c (A 00:11Z, recette APRÈS-A) : sur les écrans MA (palette), la pilule « Ein Antrag von dir wartet
// noch auf eine Antwort » flottait seule sous la 1re carte (« une carte puis un grand vide »), s'étirait au bureau et
// passait sur la liste de Team. Le suivi d'un Antrag vit dans Team > Für dich > Gesendet : `ohneAntrag` l'écarte de la
// bande. Les autres phrases (Unterlagen, lectures tombées) restent.
export function beifahrerMitarbeiterBand(p = {}) {
  const liste = beifahrerMitarbeiter(p && p.ohneAntrag ? { ...p, max: 999 } : p).filter((s) => !(p && p.ohneAntrag && s.text === BEIFAHRER_TEXT.ANTRAG_OFFEN)).slice(0, Math.max(1, Number(p && p.max) || 3));   // MOD-SMART 11.11 : écarter AVANT de couper
  const saetze = liste.map((s, i) => ({
    id: `ma|${txt(s.dimension)}|${txt(s.text)}|${s.namen.join("|")}|${i}`,
    regel: "",
    dimension: txt(s.dimension),
    dimensionBekannt: true,
    ic: "",
    schwere: "info",
    text: txt(s.text),
    ursache: null,
    namen: [...s.namen],
    wochentag: null,
    anzahl: null,
    aktion: { view: txt(s.aktion && s.aktion.tab) || null, anker: null },
    verantwortlichLabel: null, frist: null, abschluss: null,
  }));
  return { gelesen: true, grund: saetze.length ? null : "nichts", saetze,
    weitere: 0, anderswo: 0, dringend: 0, stumm: 0, kompassAnsicht: null };
}
