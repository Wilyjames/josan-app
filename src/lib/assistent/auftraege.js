// ============================================================
//  LOT F · 02.10.2026 — LA LISTE « AUFTRÄGE » ET LES TROIS NIVEAUX
//  D'ENGAGEMENT (concept v4 §5.3, niveaux du concept v3 §4 ; clause 340).
//
//  CE QUE LA LISTE EST. « Il tient une liste de ses travaux. "Aufträge" montre
//  ce qu'il a reçu, ce qui est fait, ce qui attend la personne, ce qu'il n'a
//  pas pu faire et pourquoi. RIEN NE DISPARAÎT. » Un travail ne s'efface donc
//  jamais : il change d'état, et son dernier état porte son motif.
//
//  LES TROIS NIVEAUX, ET CE QU'ILS CHANGENT :
//   · `zeigen`     — montrer. Aucun effet, aucune porte, rien à confirmer.
//   · `vorbereiten`— préparer. Un brouillon existe, il est RETIRABLE, et il
//                    n'a encore touché à rien.
//   · `ausfuehren` — exécuter APRÈS CONFIRMATION. Écrit, tracé, et réversible
//                    quand la porte l'est.
//  « Aucune action qui engage de l'argent, clôt un mois, supprime ou sort de
//  la maison ne s'exécute sans un clic explicite » : `brauchtJa` le dit pour
//  chaque niveau, et le panneau n'a pas le droit de le deviner.
//
//  CE FICHIER N'ÉCRIT RIEN DANS LA MAISON. Il range une liste sur l'appareil,
//  comme `gedaechtnis.js` : le stockage est INJECTÉ, donc ces fonctions sont
//  pures et jouables sans navigateur. L'EXÉCUTION d'un travail accepté passe
//  par la porte de l'hôte (`geste.js`), jamais par ce fichier : ici on note ce
//  qui a été demandé, proposé, accepté, écarté ou manqué.
//
//  TROIS ÉTATS DE LECTURE : `null` = le stockage n'a pas répondu, `[]` = lu et
//  vide, liste = lu. Une liste illisible ne se dit jamais vide.
// ============================================================

/** La clef sur l'appareil. Même famille que l'historique et les favoris de
 *  l'assistant : elle appartient à la personne, elle ne voyage pas. */
export const AUFTRAEGE_KEY = "josan:assistent:auftraege";
/** Le plafond, comme le Verlauf. Au-delà, la plus ancienne LIGNE SOLDÉE part ;
 *  un travail qui attend encore quelqu'un ne se perd jamais par le nombre. */
export const AUFTRAEGE_MAX = 50;

/** Les trois niveaux d'engagement, du plus léger au plus engageant. */
export const STUFE = Object.freeze({
  ZEIGEN: "zeigen",
  VORBEREITEN: "vorbereiten",
  AUSFUEHREN: "ausfuehren",
});
export const STUFEN = Object.freeze([STUFE.ZEIGEN, STUFE.VORBEREITEN, STUFE.AUSFUEHREN]);

/** Un oui explicite est exigé dès qu'un travail touche quelque chose. */
export const brauchtJa = (stufe) => txt(stufe) === STUFE.VORBEREITEN || txt(stufe) === STUFE.AUSFUEHREN;

/** Les états d'un travail. `offen` attend la personne ; les trois autres sont
 *  SOLDÉS, et chacun garde son motif. */
export const STAND = Object.freeze({
  OFFEN: "offen",
  ERLEDIGT: "erledigt",
  VERWORFEN: "verworfen",
  GESCHEITERT: "gescheitert",
});
export const STAENDE = Object.freeze([STAND.OFFEN, STAND.ERLEDIGT, STAND.VERWORFEN, STAND.GESCHEITERT]);
const SOLDE = Object.freeze([STAND.ERLEDIGT, STAND.VERWORFEN, STAND.GESCHEITERT]);
export const istSolde = (stand) => SOLDE.includes(txt(stand));

/** Les deux états qui exigent un motif écrit : un travail écarté ou manqué
 *  sans raison est un refus muet, et la maison n'en veut pas. */
export const brauchtGrund = (stand) => txt(stand) === STAND.VERWORFEN || txt(stand) === STAND.GESCHEITERT;

/** Les refus de ce module, en allemand ; l'écran les traduit. */
export const AUFTRAG_REFUS = Object.freeze({
  ohne_titel: { code: "ohne_titel", text: "Ein Auftrag ohne Titel ist kein Auftrag." },
  ohne_person: { code: "ohne_person", text: "Wer handelt, braucht einen Namen: ein Profil allein ist keine Person." },
  unbekannte_stufe: { code: "unbekannte_stufe", text: "Unbekannte Stufe: es wird nichts eingetragen." },
  unbekannter_stand: { code: "unbekannter_stand", text: "Unbekannter Stand: es wird nichts geändert." },
  ohne_grund: { code: "ohne_grund", text: "Ohne Grund: ein verworfener oder gescheiterter Auftrag nennt seinen Grund." },
  nicht_gefunden: { code: "nicht_gefunden", text: "Dieser Auftrag steht nicht in der Liste." },
  schon_erledigt: { code: "schon_erledigt", text: "Dieser Auftrag ist bereits abgeschlossen; er wird nicht zweimal abgeschlossen." },
  ungelesen: { code: "ungelesen", text: "Die Liste wurde nicht gelesen: es wird nichts überschrieben." },
});

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();

/** Le nom de qui agit. Un rôle nu (`{ rolle }` sans nom) ne compte pas : la
 *  trace de la maison porte une PERSONNE, jamais un libellé de rôle. */
export const auftragPerson = (wer) => txt(wer && typeof wer === "object" ? wer.name : wer);

// ------------------------------------------------------------
//  LA LECTURE ET L'ÉCRITURE SUR L'APPAREIL
// ------------------------------------------------------------
function listeLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  let roh;
  try { roh = speicher.getItem(AUFTRAEGE_KEY); } catch { return null; }
  if (roh == null || roh === "") return [];
  try {
    const v = JSON.parse(roh);
    return Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : null;
  } catch { return null; }
}

function listeSchreiben(speicher, liste) {
  if (!speicher || typeof speicher.setItem !== "function") return false;
  try { speicher.setItem(AUFTRAEGE_KEY, JSON.stringify(liste)); return true; } catch { return false; }
}

/** La liste, la plus récente d'abord ; `null` quand le stockage n'a pas
 *  répondu. */
export const auftraegeLesen = (speicher) => listeLesen(speicher);

/** La coupe au plafond : on ne retire QUE des lignes soldées, et les plus
 *  anciennes d'abord. Un travail qui attend encore quelqu'un ne disparaît
 *  jamais parce que la liste est pleine — ce serait perdre une promesse. */
function beschneiden(liste) {
  if (liste.length <= AUFTRAEGE_MAX) return liste;
  const zuviel = liste.length - AUFTRAEGE_MAX;
  const weg = new Set();
  for (let i = liste.length - 1; i >= 0 && weg.size < zuviel; i -= 1) {
    if (istSolde(liste[i] && liste[i].stand)) weg.add(i);
  }
  return liste.filter((_, i) => !weg.has(i));
}

/**
 *  UN TRAVAIL NEUF, tel que l'assistant le reçoit.
 *
 *  @param p `{ titel, stufe, person, frage, geste, zeit }`
 *  @returns l'entrée, ou `{ refus }` — jamais une entrée à moitié vraie.
 */
export function auftragNeu({ titel, stufe = STUFE.ZEIGEN, person = null, frage = null,
  geste = null, zeit = null } = {}) {
  const t = txt(titel);
  if (!t) return { refus: AUFTRAG_REFUS.ohne_titel };
  const wer = auftragPerson(person);
  if (!wer) return { refus: AUFTRAG_REFUS.ohne_person };
  const s = txt(stufe);
  if (!STUFEN.includes(s)) return { refus: AUFTRAG_REFUS.unbekannte_stufe };
  return {
    id: "auf-" + (zeit || new Date().toISOString()) + "-" + Math.random().toString(36).slice(2, 8),
    titel: t,
    stufe: s,
    // CE QUI EST VRAI DÈS LA NAISSANCE : un travail qui ne touche à rien est
    // déjà soldé ; les deux autres attendent un oui.
    stand: s === STUFE.ZEIGEN ? STAND.ERLEDIGT : STAND.OFFEN,
    person: wer,
    frage: txt(frage) || null,
    geste: geste && typeof geste === "object" ? { ...geste } : null,
    grund: null,
    zeit: zeit || new Date().toISOString(),
    geaendert: null,
  };
}

/** Ajoute en tête. Rend la liste neuve, ou `null` si la liste n'a pas pu être
 *  lue : on n'écrase jamais ce qu'on n'a pas lu. */
export function auftragMerken(speicher, auftrag) {
  if (!auftrag || auftrag.refus) return null;
  const alt = auftraegeLesen(speicher);
  if (alt === null) return null;
  const neu = beschneiden([auftrag, ...alt]);
  return listeSchreiben(speicher, neu) ? neu : null;
}

/**
 *  LE CHANGEMENT D'ÉTAT, et c'est le seul chemin.
 *
 *  Un travail écarté ou manqué DOIT nommer son motif ; un travail déjà soldé
 *  ne se solde pas deux fois (le second clic d'un pouce pressé ne réécrit pas
 *  l'histoire). Rend `{ liste, auftrag }`, ou `{ refus }`.
 */
export function auftragSetzen(speicher, id, stand, grund = null, zeit = null) {
  const s = txt(stand);
  if (!STAENDE.includes(s)) return { refus: AUFTRAG_REFUS.unbekannter_stand };
  if (brauchtGrund(s) && !txt(grund)) return { refus: AUFTRAG_REFUS.ohne_grund };
  const alt = auftraegeLesen(speicher);
  if (alt === null) return { refus: AUFTRAG_REFUS.ungelesen };
  const i = alt.findIndex((a) => a && txt(a.id) === txt(id));
  if (i < 0) return { refus: AUFTRAG_REFUS.nicht_gefunden };
  if (istSolde(alt[i].stand)) return { refus: AUFTRAG_REFUS.schon_erledigt };
  const auftrag = {
    ...alt[i], stand: s, grund: txt(grund) || null,
    geaendert: zeit || new Date().toISOString(),
  };
  const neu = alt.map((a, k) => (k === i ? auftrag : a));
  return listeSchreiben(speicher, neu) ? { liste: neu, auftrag } : { refus: AUFTRAG_REFUS.ungelesen };
}

/** Le titre d'un brouillon commence ainsi (assistent/handeln.js l'écrit). */
export const ENTWURF_PRAEFIX = "Entwurf: ";
/** Un « Ja » laisse deux lignes au livre : le brouillon soldé, et l'ordre exécuté (même titre, même phrase, pas plus tôt). Une seule se montre et se compte : l'ordre, lui
 *  sait se défaire. Un brouillon sans son ordre reste : il est seul à le dire. */
export const schonAlsAuftrag = (l) => (a) => txt(a.titel).startsWith(ENTWURF_PRAEFIX.trim()) && [STAND.ERLEDIGT, STAND.GESCHEITERT].includes(txt(a.stand))
  && l.some((b) => b && b !== a && txt(b.person) === txt(a.person) && txt(b.titel) === txt(txt(a.titel).slice(ENTWURF_PRAEFIX.trim().length)) && txt(b.frage) === txt(a.frage) && txt(b.zeit) >= txt(a.zeit));

/** SMART-1 26.12 — LE MÊME LIVRE PARTOUT. La Lage et le nombre de Wily comptaient le livre entier de l'appareil (une autre personne au même poste, un ordre fait compté deux fois) ;
 *  l'onglet « Aufträge » et Team triaient déjà. Une seule règle : les ordres de cette personne, chacun une fois. Pas lu : `null`. Nom inconnu : on ne trie pas par personne. */
export function auftraegeMein(liste, person = null) {
  if (!Array.isArray(liste)) return null;
  const wer = auftragPerson(person), doppelt = schonAlsAuftrag(liste);
  return liste.filter((a) => a && (!wer || txt(a.person) === wer) && !doppelt(a));
}
/** Le titre comme la personne l'a vu sur la carte. */
export const auftragTitel = (a) => (txt(a && a.titel).startsWith(ENTWURF_PRAEFIX.trim()) ? txt(txt(a.titel).slice(ENTWURF_PRAEFIX.trim().length)) : txt(a && a.titel));

/** 24.12.2026 — UN ORDRE FAIT, PUIS RETIRÉ. Son état reste « erledigt » (il a eu lieu) ; la ligne porte en plus son retour et son heure. Avant, seule la fenêtre
 *  ouverte le savait : après une nouvelle connexion, « Aufträge » redisait « Ausgeführt ». Rend la liste, ou `null` si rien n'a été noté. */
export function auftragZurueck(speicher, id, zeit = null) {
  const alt = auftraegeLesen(speicher), da = (a) => a && txt(a.id) === txt(id) && txt(a.stand) === STAND.ERLEDIGT;
  if (alt === null || !alt.some(da)) return null;
  const neu = alt.map((a) => (da(a) ? { ...a, zurueck: true, zurueckAm: zeit || new Date().toISOString() } : a));
  return listeSchreiben(speicher, neu) ? neu : null;
}

/**
 *  CE QUE LA LISTE DIT, pour l'écran et pour le briefing.
 *
 *  `null` tant qu'elle n'a pas été lue — l'écran écrit alors « nicht
 *  gemessen » et JAMAIS « aucun travail ».
 */
export function auftraegeLage(liste, { jetzt = null } = {}) {
  if (!Array.isArray(liste)) return null;
  const offen = liste.filter((a) => a && txt(a.stand) === STAND.OFFEN);
  const jetztMs = Date.parse(jetzt || new Date().toISOString());
  // LA RELANCE (concept §5.5) : un travail préparé et pas confirmé depuis un
  // JOUR revient dans le briefing. Sans heure lisible, il n'est pas en retard
  // — on ne fabrique pas un retard à partir d'une date qu'on n'a pas lue.
  const wartetSeitGestern = offen.filter((a) => {
    const t = Date.parse(txt(a.zeit));
    return Number.isFinite(t) && Number.isFinite(jetztMs) && jetztMs - t >= 86400000;
  });
  const je = {};
  for (const s of STAENDE) je[s] = liste.filter((a) => a && txt(a.stand) === s).length;
  return {
    offen, wartetSeitGestern,
    jeStand: je,
    erledigt: liste.filter((a) => a && txt(a.stand) === STAND.ERLEDIGT),
    verworfen: liste.filter((a) => a && txt(a.stand) === STAND.VERWORFEN),
    gescheitert: liste.filter((a) => a && txt(a.stand) === STAND.GESCHEITERT),
    gesamt: liste.length,
  };
}
